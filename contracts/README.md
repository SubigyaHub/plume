# IdentityRegistry — Smart Contract

A minimal Solidity contract for decentralized digital identity verification.  
No external libraries. Compiles directly in Remix IDE.

---

## 1 — Open & Compile in Remix

1. Go to [remix.ethereum.org](https://remix.ethereum.org)
2. In the **File Explorer**, create a new file: `IdentityRegistry.sol`
3. Paste in the full contract code
4. Click the **Solidity Compiler** tab (left sidebar)
5. Set compiler version to **0.8.20** (or any `^0.8.x`)
6. Click **Compile IdentityRegistry.sol** — you should see a green checkmark

---

## 2 — Deploy to Remix VM

1. Click the **Deploy & Run Transactions** tab
2. Set **Environment** → `Remix VM (Cancun)` — this is a local in-browser
   blockchain, no MetaMask needed
3. Click **Deploy**
4. The contract appears under **Deployed Contracts** — expand it to see all functions

> The address that deploys becomes the `issuer` automatically.
> Copy it from the **Account** dropdown — you'll need it for the issuer step.

---

## 3 — Step-by-step test walkthrough

### Step A — Register an identity (as a user)

1. In the **Account** dropdown, pick **Account 2** (simulates a regular user)
2. Find the `registerIdentity` function in the deployed contract panel
3. Enter a DID string, e.g.: `did:plume:alice`
4. Click **transact**
5. In the console below, expand the transaction — you should see the
   `IdentityRegistered` event with the user address and DID

### Step B — Issue a credential (as the issuer)

1. Switch **Account** back to **Account 1** (the deployer = issuer)
2. Find the `issueCredential` function
3. Fill in the two fields:
   - `user` → paste Account 2's address
   - `credentialHash` → paste any `bytes32` value, e.g.:
     `0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef`
4. Click **transact**
5. You should see the `CredentialIssued` event in the console

### Step C — Verify the credential (public read)

1. Find the `hasValidCredential` function
2. Enter Account 2's address
3. Click **call** (blue button — no gas, read-only)
4. The return value should be `true`

You can also call `getIdentity` with Account 2's address to see the full record.

### Step D — Revoke the credential (as the user)

1. Switch **Account** back to **Account 2**
2. Find `revokeCredential` — no inputs needed
3. Click **transact**
4. Call `hasValidCredential` again → now returns `false`
5. The `CredentialRevoked` event appears in the console

---

## 4 — How this connects to an off-chain AI service

In a production dApp, the `issueCredential` function would **not** be called
manually. Instead:

```
User submits data
      │
      ▼
Off-chain AI / KYC service
(e.g. fraud-detection model, liveness check, document OCR)
      │
      │  If the model approves the user:
      ▼
Backend wallet (the "issuer" address) calls
issueCredential(userAddress, keccak256(credentialDocument))
      │
      ▼
On-chain credential recorded — dApp frontend reads hasValidCredential()
```

Key points:
- The **AI model never touches the blockchain directly** — a backend service
  acts as the bridge
- The credential hash is a `keccak256` of the off-chain document (e.g. a JSON
  object containing `{ "type": "KYC", "result": "pass", "timestamp": … }`)
- The actual personal data **never goes on-chain** — only the hash does,
  preserving privacy while still being verifiable
- If the AI model later flags fraud, the issuer (or a DAO vote) can call
  `revokeCredential` on behalf of the system

This separation — AI decides, blockchain records — is the core architectural
pattern of AI + Web3 identity systems, as explored in *AI 2041*.

---

## Contract function reference

| Function | Who can call | Type |
|---|---|---|
| `registerIdentity(did)` | Anyone | write |
| `issueCredential(user, hash)` | Issuer only | write |
| `revokeCredential()` | Credential holder | write |
| `hasValidCredential(user)` | Anyone | read |
| `getIdentity(user)` | Anyone | read |
