// ─────────────────────────────────────────────────────────────────────────────
// PLUME CONFIG
// After deploying PlumeIdentityRegistry in Remix:
//   1. Copy the deployed contract address and paste it into CONTRACT_ADDRESS.
//   2. In Remix, go to the ABI panel (Compilation Details → ABI), copy the
//      JSON array, and paste it into CONTRACT_ABI below.
// ─────────────────────────────────────────────────────────────────────────────

export const CONTRACT_ADDRESS = "0xYourContractAddressHere";

export const CONTRACT_ABI = [
  // Paste your ABI array here, e.g.:
  // { "inputs": [], "name": "registerIdentity", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
  // ...

  // ── Default ABI matching PlumeIdentityRegistry.sol ──────────────────────
  {
    "inputs": [],
    "name": "registerIdentity",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "subject", "type": "address" },
      { "internalType": "bytes32", "name": "credentialHash", "type": "bytes32" }
    ],
    "name": "issueCredential",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "revokeCredential",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "subject", "type": "address" }
    ],
    "name": "hasValidCredential",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "subject", "type": "address" }
    ],
    "name": "getIdentity",
    "outputs": [
      { "internalType": "bool", "name": "registered", "type": "bool" },
      { "internalType": "bytes32", "name": "credentialHash", "type": "bytes32" },
      { "internalType": "bool", "name": "credentialValid", "type": "bool" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "trustedIssuer",
    "outputs": [{ "internalType": "address", "name": "", "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "subject", "type": "address" }
    ],
    "name": "IdentityRegistered",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "subject", "type": "address" },
      { "indexed": false, "internalType": "bytes32", "name": "credentialHash", "type": "bytes32" }
    ],
    "name": "CredentialIssued",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "subject", "type": "address" }
    ],
    "name": "CredentialRevoked",
    "type": "event"
  }
];
