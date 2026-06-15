// ─────────────────────────────────────────────────────────────────────────────
// PLUME CONFIG
//
// After deploying PlumeIdentityRegistry in Remix:
//   1. Copy the deployed contract address → paste into CONTRACT_ADDRESS below.
//   2. In Remix → Compilation Details → ABI → copy the JSON array
//      → paste into CONTRACT_ABI below.
//   3. Set EXPLORER_BASE_URL to the block explorer for your chosen network.
// ─────────────────────────────────────────────────────────────────────────────

export const CONTRACT_ADDRESS = "0xYourContractAddressHere";

export const NETWORKS = {
  sepolia: {
    name: "Sepolia Testnet",
    chainId: 11155111,
    explorerBase: "https://sepolia.etherscan.io",
  },
  localhost: {
    name: "Localhost / Remix VM",
    chainId: 1337,
    explorerBase: "https://sepolia.etherscan.io", // fallback for local
  },
};

// Default explorer — override in Settings view
export const EXPLORER_BASE_URL = NETWORKS.sepolia.explorerBase;

export const CONTRACT_ABI = [
  // ── Paste your compiled ABI here, or leave this default which matches
  //    the PlumeIdentityRegistry contract shipped in /contracts/ ────────────
  {
    "inputs": [{ "internalType": "string", "name": "did", "type": "string" }],
    "name": "registerIdentity",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "user", "type": "address" },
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
    "inputs": [{ "internalType": "address", "name": "user", "type": "address" }],
    "name": "hasValidCredential",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "user", "type": "address" }],
    "name": "getIdentity",
    "outputs": [
      { "internalType": "string",  "name": "did",             "type": "string"  },
      { "internalType": "bytes32", "name": "credentialHash",  "type": "bytes32" },
      { "internalType": "bool",    "name": "credentialValid", "type": "bool"    },
      { "internalType": "bool",    "name": "registered",      "type": "bool"    }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "issuer",
    "outputs": [{ "internalType": "address", "name": "", "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  },
  { "inputs": [], "stateMutability": "nonpayable", "type": "constructor" },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true,  "internalType": "address", "name": "user", "type": "address" },
      { "indexed": false, "internalType": "string",  "name": "did",  "type": "string"  }
    ],
    "name": "IdentityRegistered",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true,  "internalType": "address", "name": "user",           "type": "address" },
      { "indexed": false, "internalType": "bytes32", "name": "credentialHash", "type": "bytes32" }
    ],
    "name": "CredentialIssued",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "user", "type": "address" }
    ],
    "name": "CredentialRevoked",
    "type": "event"
  }
];

// Credential type labels (used in IssuerPanel dropdown + display)
export const CREDENTIAL_TYPES = [
  { value: "kyc",        label: "KYC Verified"        },
  { value: "age18",      label: "Age 18+"              },
  { value: "student",    label: "Student ID"           },
  { value: "employment", label: "Employment Verified"  },
];

// AI risk check threshold (0–100). Scores above this trigger a warning.
export const RISK_THRESHOLD = 65;
