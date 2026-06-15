# Plume v2 — Decentralized Identity Frontend

A full React + ethers.js v6 frontend for the `PlumeIdentityRegistry` smart
contract. Runs with `npm install && npm run dev`.

---

## Step 1 — Deploy the contract in Remix

1. Open [remix.ethereum.org](https://remix.ethereum.org)
2. Create `contracts/PlumeIdentityRegistry.sol` and paste in the contract code
   (from the `/contracts/` folder in this repo, or from the previous build)
3. Compile with Solidity `^0.8.20`
4. **Deploy & Run** → Environment: *Injected Provider – MetaMask*
   (set MetaMask to **Sepolia** for a public testnet)
5. Click **Deploy** → copy the contract address from the Remix terminal
6. In **Compilation Details → ABI**, copy the full JSON array

---

## Step 2 — Paste into config.js

Open `src/config.js` and replace the two placeholders:

```js
export const CONTRACT_ADDRESS = "0xYourAddressHere";
export const CONTRACT_ABI     = [ /* paste ABI array */ ];
```

The file already ships with a default ABI that matches the contract — if you
haven't modified the Solidity file, you only need to update the address.

---

## Step 3 — Run in Replit

```bash
npm install && npm run dev
```

Replit will show a preview URL. Open it in a browser with MetaMask installed.
Make sure MetaMask is on the **same network** you deployed to (e.g. Sepolia).

Click **Connect Wallet** in the top-right header.

---

## App walkthrough

### Dashboard (`/`)
Shows your registration status and a credential summary table.
Quick-action buttons jump to the relevant view.

### My Identity (`/identity`)
- **Register** — calls `registerIdentity(did)` on-chain. Enter any DID string
  (e.g. `did:plume:yourname`).
- **Generate Proof** — builds a shareable JSON proof and renders a QR code.
  The credential hash is **not** included — only a signed assertion that a
  valid credential exists. Download the JSON to share offline.
- **Revoke** — calls `revokeCredential()`. Only the credential holder can do
  this.
- **Consent Log** — a mock table of services that have verified this address.

### Issuer Panel (`/issuer`)
Only the deployer address can successfully call `issueCredential`.

1. Enter a recipient address
2. Choose a credential type from the dropdown
3. Optionally set an expiry date
4. Click **Run check** — the AI Risk Check runs (see below)
5. If the score is ≤ 65: click **Issue credential**
6. If the score is > 65: check the manual override box, then issue

The issuance history table is searchable and includes a per-row Revoke action.

### Verify (`/verify`)
Public read — no wallet needed. Enter any address and click **Check
credential**. Recent searches are saved in a dropdown. The QR scan note
explains how it would work in a production HTTPS build.

### Activity Log (`/activity`)
Chronological list of all transactions made during this session. Each row
links to the block explorer (configurable in Settings → Network).

### Settings (`/settings`)
- Toggle light/dark mode
- Switch between Sepolia and Localhost network configs
- Copy the contract address or ABI with one click
- Reset the onboarding modal

---

## How the mock AI Risk Check works

```
IssuerPanel → "Run check" button
      │
      ▼
mockRiskScore()  ←  Math.floor(Math.random() * 101)
      │
      ├── score ≤ 65  →  "Low risk" — issue button enabled
      └── score > 65  →  "High risk" — manual override required
```

**To replace with a real ML model or API:**

1. Remove `mockRiskScore()` in `src/views/IssuerPanel.jsx`
2. Replace the `runRiskCheck` function body with a `fetch` call to your
   fraud-detection endpoint:

```js
async function runRiskCheck() {
  const res = await fetch('https://your-ai-api.com/risk', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address: recipient, credentialType: credType }),
  })
  const { score } = await res.json()
  setRiskScore(score)
  setRiskChecked(true)
}
```

3. The rest of the UI (pass/fail display, override checkbox, issue button
   gating) works without any other changes.

In a production system the AI service would be a KYC provider (e.g. Onfido,
Jumio) or an in-house fraud model. The blockchain records the *decision* — the
personal data never goes on-chain.

---

## File structure

```
src/
├── config.js                  ← CONTRACT_ADDRESS, ABI, network configs
├── main.jsx                   ← providers + router mount
├── App.jsx                    ← route definitions
├── context/
│   ├── WalletContext.jsx      ← ethers provider, signer, auto-reconnect
│   ├── ThemeContext.jsx       ← light/dark toggle, persisted to localStorage
│   ├── ToastContext.jsx       ← global toast notifications
│   └── ActivityContext.jsx   ← in-session tx log
├── components/
│   ├── Header.jsx             ← sticky header with wallet info
│   ├── Sidebar.jsx            ← nav links
│   ├── Modal.jsx              ← reusable modal wrapper
│   ├── TxStatus.jsx           ← pending/success/error strip
│   ├── CredentialTag.jsx      ← valid/revoked/expired/none labels
│   └── Onboarding.jsx        ← first-visit explainer modal
└── views/
    ├── Dashboard.jsx
    ├── MyIdentity.jsx
    ├── IssuerPanel.jsx
    ├── Verify.jsx
    ├── ActivityLog.jsx
    └── Settings.jsx
```
