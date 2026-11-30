<div align="center">

# CiviLedger

**Tamper-proof civic credentials on a consortium blockchain.**

Government authorities issue digital credentials. Citizens hold them and choose what to share.
Verifiers confirm authenticity and status in seconds, without calling the issuing office.

![Solidity](https://img.shields.io/badge/Solidity-0.8-363636?logo=solidity)
![Hardhat](https://img.shields.io/badge/Hardhat-2.22-FFF100?logo=ethereum&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Status](https://img.shields.io/badge/status-prototype%20v1-orange)

</div>

> **Status:** This is the first working prototype. It runs end to end, but it isn't production-ready yet. See [Security notes](#security-notes).

---

## The problem

Checking whether a degree, driving licence or national ID is real is slow and manual. Verifiers phone or email the issuing office, paper documents are easy to forge, and citizens have no say over who sees their personal data or when.

## How CiviLedger solves it

CiviLedger splits every credential into two parts:

- **On-chain:** a cryptographic fingerprint (hash) of the credential, who issued it, its type, its expiry and its current status (active, suspended or revoked). This record can't be altered and anyone can check it.
- **Off-chain:** the actual personal data, held in the citizen's wallet and the application database. It never touches the ledger.

When a citizen shares a credential, the verifier recomputes its hash and compares it with the on-chain anchor, then checks the issuer's standing and the credential's live status. If an authority revokes a credential, every later verification fails right away.

```
 Issuer ──signs & anchors hash──▶ Blockchain ◀──checks hash + status── Verifier
    │                                                                    ▲
    └──── full credential ────▶ Citizen wallet ──── consented share ─────┘
```

## Key features

- **Multi-authority issuance.** Identity, Education and Transport authorities each issue their own credential types. The API and the smart contracts both enforce which authority may issue which type.
- **Citizen-controlled sharing.** Citizens sign in with MetaMask, view the credentials they hold, and create share links or QR codes. Each share is consented and recorded on the audit trail.
- **Instant verification.** Verifiers scan a QR code or paste a link and get an immediate answer: valid, revoked, suspended, expired or tampered.
- **Full lifecycle control.** Issuers can suspend, reactivate, revoke or supersede credentials, and every change is written on-chain.
- **Governance and oversight.** An oversight role approves issuer organisations, manages roles and reviews a complete audit log of issuance, verification and status events.
- **Purpose-specific credentials.** A minimal credential such as "over 18" lets a citizen prove one fact without disclosing the full document.

## Architecture

| Layer | Stack | Responsibility |
|---|---|---|
| **Smart contracts** | Solidity, OpenZeppelin AccessControl, Hardhat | Trust anchors, credential status, consent audit, governance |
| **Backend API** | Node.js, Express, ethers.js v6, Sequelize | Business logic, hashing, chain bridge, JWT auth, rate limiting |
| **Database** | PostgreSQL 16 | Off-chain credential payloads, users, organisations, event history |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS | One app with role-based views for each actor |
| **Wallet** | MetaMask | Citizen identity via challenge/response signature |

### Smart contracts

| Contract | Purpose |
|---|---|
| `Governance.sol` | Consortium membership and role management (ADMIN, ISSUER, VERIFIER, OVERSIGHT) |
| `IssuerRegistry.sol` | Registers issuers, their status, keys and the credential types they're authorised to issue |
| `CredentialRegistry.sol` | Anchors credential hashes and handles verification and superseding |
| `CredentialStatus.sol` | Suspend, reactivate and revoke, with events emitted for each change |
| `ConsentAudit.sol` | Immutable record of citizen consent and presentation receipts |

### Roles

| Role | What they do |
|---|---|
| **Issuer** (Identity, Education, Transport) | Issue and manage credentials for citizens |
| **Citizen** | Hold credentials and decide what to share, with whom and when |
| **Verifier** (employers, banks, etc.) | Check a shared credential's authenticity and live status |
| **Oversight** | Govern the consortium and audit all activity |

## Project structure

```
civiledger/
├── contracts/      Solidity smart contracts, tests and deploy/seed scripts (Hardhat)
├── backend/        Express REST API, Sequelize models and migrations, blockchain bridge
├── frontend/       React + TypeScript client with role-based dashboards
├── deploy/         Production Docker Compose stack, Caddy reverse proxy, ops scripts
└── docker-compose.yml   Local PostgreSQL for development
```

## Getting started

### Prerequisites

- Node.js 18 or later
- PostgreSQL 16 (or run `docker compose up -d` to start one locally)
- The MetaMask browser extension

### 1. Install dependencies

```bash
cd contracts && npm install
cd ../backend && npm install
cd ../frontend && npm install
```

### 2. Start a local blockchain

```bash
cd contracts
npm run node
```

Leave this terminal running. It's a local Ethereum network with 20 pre-funded test accounts.

### 3. Deploy and seed the contracts

In a second terminal:

```bash
cd contracts
npm run deploy:local
npm run seed:local      # optional: registers the demo issuer organisations
```

Contract addresses are written to `contracts/deployments/localhost.json`, and the ABIs are copied into the backend.

### 4. Run the backend

```bash
cd backend
cp .env.example .env    # set your database credentials and JWT secret
npm run migrate
npm run dev             # API on http://localhost:4000
```

### 5. Run the frontend

```bash
cd frontend
cp .env.example .env
npm run dev             # app on http://localhost:5173
```

### 6. Connect MetaMask

Add the local network to MetaMask:

| Field | Value |
|---|---|
| Network name | Hardhat Local |
| RPC URL | `http://127.0.0.1:8545` |
| Chain ID | `31337` |
| Currency symbol | ETH |

Then import one of the test private keys printed by the Hardhat node to get test ETH.

## Running tests

```bash
cd contracts
npm test
```

## Deployment

The `deploy/` folder holds a production setup on a single server: Docker Compose runs the backend, PostgreSQL and the chain behind a Caddy reverse proxy with automatic HTTPS. The frontend is built as a static site and can be hosted on any static host, such as Cloudflare Pages. Copy `deploy/.env.production.example` to `deploy/.env.production` on the server and fill in real values. That file is never committed.

The contracts can also be deployed to the Polygon Amoy testnet with `npm run deploy:amoy` once `contracts/.env` is configured.

## Security notes

This is a **prototype**. Some choices were made for convenience and should change before any real pilot:

- Governance currently uses a single admin key. Production would need an M-of-N multisig or an on-chain quorum.
- The backend signs transactions on behalf of the issuing authorities. In production, each issuer should sign with its own key on the client side.
- Citizen consent is relayed on-chain by the backend. Wallet login does use a real signature challenge.
- The Hardhat test keys are public. **Never** use them on a public network.

The design targets a permissioned consortium network (for example, Hyperledger Besu with IBFT 2.0) in production. The prototype runs on Hardhat or a public testnet so the contract logic and role separation are the same, with less infrastructure to run.

## License

Copyright © 2026. All rights reserved. This code is published for review and evaluation only. No permission is granted to copy, modify or redistribute it. See [LICENSE](LICENSE).
