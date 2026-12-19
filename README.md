# Renova

Plataforma donde organizaciones comunitarias se capacitan con cursos, reciben un Sello Renova on-chain (asset Stellar), crean campañas con escrow por hitos (Trustless Work) y reciben donaciones. Todo en Stellar **testnet**.

## Requisitos

- Node.js 20.12 o superior
- Conexión a internet (friendbot y Horizon de testnet)

## Pasos

```bash
npm install
npm run setup:testnet   # crea y fondea cuentas, flags y trustlines; escribe .env.local
npm run db:migrate
npm run db:seed
npm run dev
```

El USDC de testnet se obtiene en https://faucet.circle.com.

Documentación del proceso (AI-DLC): [docs/README.md](docs/README.md).
