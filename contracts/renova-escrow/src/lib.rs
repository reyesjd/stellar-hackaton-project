#![no_std]
//! Escrow multi-campaña de Renova: fondos USDC por campaña, liberados por hito
//! tras evidencia (solo hash sha256) y aprobación de la fundación.
use soroban_sdk::{
    contract, contracterror, contractimpl, contracttype, symbol_short, token, Address, BytesN, Env,
    Vec,
};

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
#[repr(u32)]
pub enum Error {
    CampaignExists = 1,
    CampaignNotFound = 2,
    MilestoneNotFound = 3,
    InvalidAmount = 4,
    InvalidStatus = 5,
    InsufficientFunds = 6,
}

#[contracttype]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum Status {
    Pending,
    Submitted,
    Approved,
    Rejected,
    Released,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Milestone {
    pub amount: i128,
    pub status: Status,
    pub evidence: Option<BytesN<32>>,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Campaign {
    pub receiver: Address,
    pub milestones: Vec<Milestone>,
    pub funded: i128,
    pub released: i128,
}

#[contracttype]
enum Key {
    Admin,
    Token,
    Campaign(u64),
}

#[contract]
pub struct RenovaEscrow;

fn load(env: &Env, id: u64) -> Result<Campaign, Error> {
    env.storage().persistent().get(&Key::Campaign(id)).ok_or(Error::CampaignNotFound)
}

fn save(env: &Env, id: u64, c: &Campaign) {
    env.storage().persistent().set(&Key::Campaign(id), c);
}

fn admin(env: &Env) -> Address {
    let a: Address = env.storage().instance().get(&Key::Admin).unwrap();
    a.require_auth();
    a
}

fn milestone(c: &Campaign, index: u32) -> Result<Milestone, Error> {
    c.milestones.get(index).ok_or(Error::MilestoneNotFound)
}

#[contractimpl]
impl RenovaEscrow {
    pub fn __constructor(env: Env, admin: Address, token: Address) {
        env.storage().instance().set(&Key::Admin, &admin);
        env.storage().instance().set(&Key::Token, &token);
    }

    pub fn create_campaign(env: Env, id: u64, receiver: Address, milestones: Vec<i128>) -> Result<(), Error> {
        admin(&env);
        if env.storage().persistent().has(&Key::Campaign(id)) {
            return Err(Error::CampaignExists);
        }
        let mut ms = Vec::new(&env);
        for amount in milestones.iter() {
            if amount <= 0 {
                return Err(Error::InvalidAmount);
            }
            ms.push_back(Milestone { amount, status: Status::Pending, evidence: None });
        }
        if ms.is_empty() {
            return Err(Error::InvalidAmount);
        }
        save(&env, id, &Campaign { receiver, milestones: ms, funded: 0, released: 0 });
        Ok(())
    }

    pub fn fund(env: Env, id: u64, from: Address, amount: i128) -> Result<(), Error> {
        from.require_auth();
        if amount <= 0 {
            return Err(Error::InvalidAmount);
        }
        let mut c = load(&env, id)?;
        let token: Address = env.storage().instance().get(&Key::Token).unwrap();
        token::Client::new(&env, &token).transfer(&from, &env.current_contract_address(), &amount);
        c.funded += amount;
        save(&env, id, &c);
        env.events().publish((symbol_short!("fund"), id), (from, amount));
        Ok(())
    }

    pub fn submit_evidence(env: Env, id: u64, index: u32, hash: BytesN<32>) -> Result<(), Error> {
        let mut c = load(&env, id)?;
        c.receiver.require_auth();
        let mut m = milestone(&c, index)?;
        if m.status != Status::Pending && m.status != Status::Rejected {
            return Err(Error::InvalidStatus);
        }
        m.status = Status::Submitted;
        m.evidence = Some(hash.clone());
        c.milestones.set(index, m);
        save(&env, id, &c);
        env.events().publish((symbol_short!("submit"), id), (index, hash));
        Ok(())
    }

    pub fn approve(env: Env, id: u64, index: u32) -> Result<(), Error> {
        review(env, id, index, Status::Approved, symbol_short!("approve"))
    }

    pub fn reject(env: Env, id: u64, index: u32) -> Result<(), Error> {
        review(env, id, index, Status::Rejected, symbol_short!("reject"))
    }

    pub fn release(env: Env, id: u64, index: u32) -> Result<(), Error> {
        admin(&env);
        let mut c = load(&env, id)?;
        let mut m = milestone(&c, index)?;
        if m.status != Status::Approved {
            return Err(Error::InvalidStatus);
        }
        if c.funded - c.released < m.amount {
            return Err(Error::InsufficientFunds);
        }
        let token: Address = env.storage().instance().get(&Key::Token).unwrap();
        token::Client::new(&env, &token).transfer(&env.current_contract_address(), &c.receiver, &m.amount);
        c.released += m.amount;
        m.status = Status::Released;
        let amount = m.amount;
        c.milestones.set(index, m);
        save(&env, id, &c);
        env.events().publish((symbol_short!("release"), id), (index, amount));
        Ok(())
    }

    pub fn get_campaign(env: Env, id: u64) -> Result<Campaign, Error> {
        load(&env, id)
    }
}

fn review(env: Env, id: u64, index: u32, to: Status, topic: soroban_sdk::Symbol) -> Result<(), Error> {
    admin(&env);
    let mut c = load(&env, id)?;
    let mut m = milestone(&c, index)?;
    if m.status != Status::Submitted {
        return Err(Error::InvalidStatus);
    }
    m.status = to;
    c.milestones.set(index, m);
    save(&env, id, &c);
    env.events().publish((topic, id), index);
    Ok(())
}

#[cfg(test)]
mod test;
