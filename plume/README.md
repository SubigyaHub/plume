# Plume — Decentralized Identity Registry

A classroom demo frontend for a simple on-chain identity and credential system.

---

## Step 1 — Deploy the contract in Remix

1. Open [Remix IDE](https://remix.ethereum.org).
2. Create a new file under `contracts/` and paste in the contents of
   `contracts/PlumeIdentityRegistry.sol` from this repo.
3. Compile it (Solidity `^0.8.20`).
4. In the **Deploy & Run** panel:
   - Set **Environment** to *Injected Provider – MetaMask* (connects to whatever
     network MetaMask is on — use Sepolia for a public testnet, or Remix VM for
     local testing).
   - Click **Deploy**.
5. After deployment, copy the **contract address** shown in the Remix terminal.
6. In the **Compilation Details** panel, find the **ABI** section and copy the
   JSON array.

---

## Step 2 — Wire the contract into the app

Open `src/config.js` and replace the two placeholders:

```js
export const CONTRACT_ADDRESS = "0xYourContractAddressHere"; // ← paste address
export const CONTRACT_ABI = [ /* ← paste ABI array here */ ];
```

The file already contains a default ABI that matches the provided contract, so
if you haven't changed the Solidity file you only need to update the address.

---

## Step 3 — Run the app in Replit

1. Upload this folder to a new Replit project (Node.js template works fine).
2. Open the Replit shell and run:

```bash
npm install && npm run dev
```

3. Replit will show a preview URL — open it in a browser that has MetaMask
   installed.
4. Make sure MetaMask is set to the **same network** you deployed on (e.g.
   Sepolia). If you used Remix VM, switch MetaMask to Localhost 8545.
5. Click **Connect Wallet** in the top-right corner.

---

## How the three views work

| View | Who uses it | What it does |
|---|---|---|
| **My Identity** | Any user | Register a DID, see credential status, revoke own credential |
| **Issuer Panel** | The deployer address only | Issue a credential hash to a registered address |
| **Verify** | Anyone (no wallet needed for reads) | Look up whether any address has a valid credential |

> The deployer address becomes the `trustedIssuer` automatically. Only that
> address can call `issueCredential`. All other addresses will get a revert if
> they try.

---

## Contract function reference

| Function | Access | Description |
|---|---|---|
| `registerIdentity()` | Anyone | Register your address once |
| `issueCredential(address, bytes32)` | Trusted issuer only | Assign a credential hash |
| `revokeCredential()` | Credential holder | Invalidate your own credential |
| `hasValidCredential(address)` | Public read | Returns `true` / `false` |
| `getIdentity(address)` | Public read | Returns `(registered, credentialHash, credentialValid)` |

---

## Tech stack

- **React 18** + **Vite 5** — frontend
- **ethers.js v6** — wallet connection and contract calls
- **Solidity ^0.8.20** — smart contract (deploy via Remix)
- No backend, no database — everything is on-chain
