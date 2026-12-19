#![cfg(test)]
use super::*;
use soroban_sdk::{testutils::Address as _, token::{Client as Tok, StellarAssetClient}, vec, Env};

struct Ctx<'a> {
    env: Env,
    c: RenovaEscrowClient<'a>,
    tok: Tok<'a>,
    donor: Address,
    receiver: Address,
}

fn setup<'a>(mint: i128) -> Ctx<'a> {
    let env = Env::default();
    env.mock_all_auths();
    let admin = Address::generate(&env);
    let donor = Address::generate(&env);
    let receiver = Address::generate(&env);
    let sac = env.register_stellar_asset_contract_v2(admin.clone());
    StellarAssetClient::new(&env, &sac.address()).mint(&donor, &mint);
    let id = env.register(RenovaEscrow, (&admin, &sac.address()));
    let c = RenovaEscrowClient::new(&env, &id);
    let tok = Tok::new(&env, &sac.address());
    c.create_campaign(&1, &receiver, &vec![&env, 100, 50]);
    Ctx { env, c, tok, donor, receiver }
}

fn hash(env: &Env) -> BytesN<32> {
    BytesN::from_array(env, &[7; 32])
}

#[test]
fn happy_path() {
    let x = setup(1000);
    x.c.fund(&1, &x.donor, &150);
    x.c.submit_evidence(&1, &0, &hash(&x.env));
    x.c.approve(&1, &0);
    x.c.release(&1, &0);
    let camp = x.c.get_campaign(&1);
    assert_eq!((camp.funded, camp.released), (150, 100));
    assert_eq!(camp.milestones.get(0).unwrap().status, Status::Released);
    assert_eq!(camp.milestones.get(0).unwrap().evidence, Some(hash(&x.env)));
    assert_eq!(x.tok.balance(&x.receiver), 100);
}

#[test]
fn reject_then_resubmit() {
    let x = setup(1000);
    x.c.submit_evidence(&1, &0, &hash(&x.env));
    x.c.reject(&1, &0);
    x.c.submit_evidence(&1, &0, &hash(&x.env));
    assert_eq!(x.c.get_campaign(&1).milestones.get(0).unwrap().status, Status::Submitted);
}

#[test]
fn release_without_approval_fails() {
    let x = setup(1000);
    x.c.fund(&1, &x.donor, &150);
    x.c.submit_evidence(&1, &0, &hash(&x.env));
    assert_eq!(x.c.try_release(&1, &0), Err(Ok(Error::InvalidStatus)));
}

#[test]
fn release_without_funds_fails() {
    let x = setup(1000);
    x.c.fund(&1, &x.donor, &50);
    x.c.submit_evidence(&1, &0, &hash(&x.env));
    x.c.approve(&1, &0);
    assert_eq!(x.c.try_release(&1, &0), Err(Ok(Error::InsufficientFunds)));
}

#[test]
fn submit_by_non_receiver_fails() {
    let env = Env::default();
    let admin = Address::generate(&env);
    let receiver = Address::generate(&env);
    let sac = env.register_stellar_asset_contract_v2(admin.clone());
    let id = env.register(RenovaEscrow, (&admin, &sac.address()));
    let c = RenovaEscrowClient::new(&env, &id);
    env.mock_all_auths();
    c.create_campaign(&1, &receiver, &vec![&env, 100]);
    // sin auth del receiver: solo el admin autoriza
    env.set_auths(&[]);
    assert!(c.try_submit_evidence(&1, &0, &hash(&env)).is_err());
}

#[test]
fn duplicate_campaign_fails() {
    let x = setup(1);
    assert_eq!(
        x.c.try_create_campaign(&1, &x.receiver, &vec![&x.env, 1]),
        Err(Ok(Error::CampaignExists))
    );
}
