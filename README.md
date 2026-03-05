## GM GN Counter – Soroban dApp on Stellar Testnet

GM GN Counter is a workshop-friendly dApp built on **Stellar Testnet** using a **Soroban** smart contract.
Developers connect their wallet via **Freighter**, press **GM** or **GN**, and each greeting is recorded on-chain.
The UI shows global and per-wallet counters plus a small activity log of recent actions.

---

## Features

- **Freighter wallet integration**
  - Connect / disconnect Freighter.
  - Shows the connected public key in `GABC...XYZ` format.
  - Verifies that Freighter is configured to **Testnet**.

- **Soroban smart contract**
  - Contract: `gm_gn_counter` (`contracts/gm_gn_counter`).
  - Tracks:
    - Total GM count (all users).
    - Total GN count (all users).
    - GM and GN counts per user address.

- **Modern neon UI**
  - Next.js 14 (App Router) + TypeScript + Tailwind CSS.
  - Dark / light theme toggle with neon accents.
  - GM / GN action cards, stats grid, and activity log.

---

## Tech Stack

- **Frontend**
  - Next.js 14 (App Router)
  - TypeScript (strict)
  - Tailwind CSS
  - Freighter wallet (`@stellar/freighter-api`)
  - Stellar SDK with Soroban RPC (`@stellar/stellar-sdk`)

- **Smart Contract**
  - Rust + `soroban-sdk`
  - Located in [`contracts/gm_gn_counter`](contracts/gm_gn_counter)

---

## Prerequisites

Before you start, make sure you have:

- **Node.js** (LTS) and **npm**
- **Rust** toolchain (via `rustup`)
- **Soroban CLI** installed and configured
  - Follow the official Soroban CLI installation guide from Stellar docs.
- **Freighter** browser extension
  - Install from the official Freighter website / store.
  - Configure Freighter to use **Testnet**.

---

## Installation

Clone the repository and install dependencies:

```bash
npm install
```

> All commands below are assumed to be run from the project root directory.

---

## Step 1 – Build the Soroban Contract

The Soroban contract lives under `contracts/gm_gn_counter`.

```bash
cd contracts/gm_gn_counter
soroban contract build
```

This should produce a WASM file similar to:

```text
target/wasm32-unknown-unknown/release/gm_gn_counter.wasm
```

---

## Step 2 – Create and Fund an Admin Identity (Testnet)

1. **Generate an identity** with Soroban CLI:

```bash
soroban config identity generate gm-gn-admin
```

2. **Get the public key** for this identity:

```bash
soroban config identity address gm-gn-admin
```

Copy the address that looks like `G...`.

3. **Fund the identity** on **Testnet** using Friendbot:

```bash
curl "https://friendbot.stellar.org?addr=<GM_GN_ADMIN_PUBLIC_KEY>"
```

Replace `<GM_GN_ADMIN_PUBLIC_KEY>` with the address from step 2.

---

## Step 3 – Deploy the Contract to Stellar Testnet

From the `contracts/gm_gn_counter` directory, deploy the built WASM:

```bash
cd contracts/gm_gn_counter

soroban contract deploy \
  --wasm target/wasm32-unknown-unknown/release/gm_gn_counter.wasm \
  --source gm-gn-admin \
  --network testnet
```

The CLI output will include a line with the **Contract ID**.  
Copy that ID (it will look like `CC...`).

---

## Step 4 – Initialize the Contract

Initialization sets the admin and resets counters to zero.
Run this **once** using the admin identity:

```bash
soroban contract invoke \
  --id <CONTRACT_ID> \
  --source gm-gn-admin \
  --network testnet \
  -- \
  initialize \
  --admin "$(soroban config identity address gm-gn-admin)"
```

Replace `<CONTRACT_ID>` with the value from the deploy step.

---

## Step 5 – Configure Frontend Environment (.env.local)

In the project root, create a `.env.local` file based on `.env.example`:

```bash
cp .env.example .env.local
```

Then edit `.env.local` and set:

```text
NEXT_PUBLIC_CONTRACT_ID=<YOUR_DEPLOYED_CONTRACT_ID>
NEXT_PUBLIC_NETWORK_PASSPHRASE="Test SDF Network ; September 2015"
NEXT_PUBLIC_SOROBAN_RPC_URL="https://soroban-testnet.stellar.org"
```

These values are used by [`src/lib/contract.ts`](src/lib/contract.ts) to build,
sign, and submit Soroban transactions to Testnet.

---

## Step 6 – Run the dApp Locally

From the project root:

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

Make sure Freighter is installed, unlocked, and set to **Testnet**.

---

## Using the GM GN Counter dApp

1. **Connect your wallet**
   - Click `CONNECT WALLET` in the top bar.
   - Freighter will ask for permission to share your public key.
   - Once connected, you will see your address in the header (shortened like `GABC...XYZ`)
     and a `TESTNET` label.

2. **Send a GM or GN greeting**
   - The left card is **GM** (sun icon, yellow accent).
   - The right card is **GN** (moon icon, blue accent).
   - When your wallet is connected, buttons become active with a subtle activation pulse.
   - Click **GM** or **GN**:
     - Freighter pops up and shows a transaction to your deployed `gm_gn_counter` contract.
     - After signing, the transaction is submitted to Soroban Testnet.

3. **View live stats**
   - The **Stats** panel shows:
     - Total GM (global)
     - Total GN (global)
     - My GM (per connected wallet)
     - My GN (per connected wallet)
   - After each successful GM/GN transaction, the stats are refreshed from the contract
     using `get_total_gm`, `get_total_gn`, and `get_user_stats`.

4. **Check the activity log**
   - The bottom **Activity Log** lists recent greetings as lines like:

     ```text
     [08:21 TESTNET] GABC...XYZ     GM
     ```

   - Each entry is built from the transaction hash, your wallet, and the action type (GM / GN).
   - Only a small recent window (e.g. last 10 events) is kept for clarity.

---

## Repository Structure (High Level)

- Frontend (Next.js)
  - [`src/app`](src/app)
    - `layout.tsx` – root layout, theme and wallet providers.
    - `page.tsx` – main page wiring GM/GN buttons, stats, and activity feed.
  - [`src/components`](src/components)
    - `WalletConnect.tsx` – header with Freighter status, network, and theme toggle.
    - `GmGnButtons.tsx` – GM/GN action cards wired to on-chain calls.
    - `StatsDisplay.tsx` – stats grid displaying total and per-wallet GM/GN counts.
    - `ActivityFeed.tsx` – recent transaction-style activity list.
  - [`src/context`](src/context)
    - `WalletContext.tsx` – Freighter-based wallet state and Testnet detection.
    - `ThemeContext.tsx` – dark/light theme toggle state.
  - [`src/lib/contract.ts`](src/lib/contract.ts)
    - Client functions for Soroban contract calls:
      - `gm`, `gn` for sending transactions.
      - `getTotalGm`, `getTotalGn`, `getUserStats` for reading counters.

- Smart contract (Soroban, Rust)
  - [`contracts/gm_gn_counter`](contracts/gm_gn_counter)
    - `Cargo.toml` – Soroban SDK dependency and crate configuration.
    - `src/lib.rs` – implementation of:
      - `initialize(env, admin)`
      - `gm(env, user)`
      - `gn(env, user)`
      - `get_total_gm(env)`
      - `get_total_gn(env)`
      - `get_user_stats(env, user)`

---

## Notes and Limitations

- This project is designed for **Stellar Testnet only**.
  - Do not use mainnet endpoints or passphrases.
- The contract must be **initialized once** by the admin before users can send GM/GN.
- Error messages in the UI are intentionally simple for workshop clarity.
  - For production use, you would typically add more robust error reporting,
    retry logic, and validation.

---

## Credits

This dApp was built as part of a beginner workshop to teach:

- How to connect Freighter and work with Stellar accounts.
- How to write and deploy a Soroban smart contract.
- How to connect a modern React/Next.js frontend to on-chain logic on Stellar Testnet.

