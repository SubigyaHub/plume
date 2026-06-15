// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title  IdentityRegistry
 * @author Plume dApp — classroom demo
 * @notice A minimal on-chain registry for decentralized digital identities (DIDs)
 *         and verifiable credentials. No external libraries required — compiles
 *         directly in Remix IDE.
 *
 * Actors
 * ──────
 *  • User    — any wallet that registers its own DID.
 *  • Issuer  — the address that deployed the contract; the only address allowed
 *              to attach or confirm credential hashes (simulates an AI/KYC service).
 */
contract IdentityRegistry {

    // ─── Data structures ───────────────────────────────────────────────────

    /// @dev Full record stored for every registered user.
    struct Identity {
        string  did;              // e.g. "did:plume:0xAbc…"
        bytes32 credentialHash;   // hash of the off-chain credential document
        bool    credentialValid;  // false if never issued OR if revoked
        bool    registered;       // guards against double-registration
    }

    // ─── State ─────────────────────────────────────────────────────────────

    /// @notice The trusted issuer — set to the deployer at construction time.
    address public issuer;

    /// @dev Maps each wallet address to its Identity record.
    mapping(address => Identity) private identities;

    // ─── Events ────────────────────────────────────────────────────────────

    /// @notice Emitted when a user registers their DID for the first time.
    event IdentityRegistered(address indexed user, string did);

    /// @notice Emitted when the issuer attaches a verified-credential hash.
    event CredentialIssued(address indexed user, bytes32 credentialHash);

    /// @notice Emitted when a user revokes their own credential.
    event CredentialRevoked(address indexed user);

    // ─── Constructor ───────────────────────────────────────────────────────

    /**
     * @notice Deploys the registry and sets the caller as the trusted issuer.
     * @dev    In a real system the issuer would be a multi-sig or a DAO address,
     *         not a single EOA.
     */
    constructor() {
        issuer = msg.sender;
    }

    // ─── Modifiers ─────────────────────────────────────────────────────────

    /// @dev Restricts a function to the trusted issuer only.
    modifier onlyIssuer() {
        require(msg.sender == issuer, "IdentityRegistry: caller is not the issuer");
        _;
    }

    // ─── Write functions ───────────────────────────────────────────────────

    /**
     * @notice Register your wallet as a DID on-chain.
     * @dev    Each address may only register once. The DID string is stored
     *         as-is — in production it would follow the W3C DID spec format.
     * @param  did  A unique identifier string, e.g. "did:plume:alice".
     */
    function registerIdentity(string calldata did) external {
        require(!identities[msg.sender].registered, "IdentityRegistry: already registered");
        require(bytes(did).length > 0,              "IdentityRegistry: DID cannot be empty");

        identities[msg.sender] = Identity({
            did:             did,
            credentialHash:  bytes32(0),
            credentialValid: false,
            registered:      true
        });

        emit IdentityRegistered(msg.sender, did);
    }

    /**
     * @notice Issue a verifiable credential to a registered user.
     * @dev    Only the trusted issuer can call this. In a real system an
     *         off-chain AI/KYC service would compute the credential hash and
     *         then call this function via a backend wallet.
     * @param  user            The wallet address receiving the credential.
     * @param  credentialHash  A bytes32 hash representing the credential
     *                         (e.g. keccak256 of a JSON credential document).
     */
    function issueCredential(address user, bytes32 credentialHash) external onlyIssuer {
        require(identities[user].registered,      "IdentityRegistry: user not registered");
        require(credentialHash != bytes32(0),     "IdentityRegistry: invalid credential hash");

        identities[user].credentialHash  = credentialHash;
        identities[user].credentialValid = true;

        emit CredentialIssued(user, credentialHash);
    }

    /**
     * @notice Revoke your own credential (e.g. if your data changes or you
     *         withdraw consent).
     * @dev    Only the credential holder can revoke — the issuer cannot
     *         revoke on behalf of a user in this minimal design.
     */
    function revokeCredential() external {
        require(identities[msg.sender].registered,      "IdentityRegistry: not registered");
        require(identities[msg.sender].credentialValid, "IdentityRegistry: no active credential");

        identities[msg.sender].credentialValid = false;

        emit CredentialRevoked(msg.sender);
    }

    // ─── Read functions ────────────────────────────────────────────────────

    /**
     * @notice Check whether an address currently holds a valid credential.
     * @param  user  The wallet address to look up.
     * @return True if a credential has been issued and not yet revoked.
     */
    function hasValidCredential(address user) external view returns (bool) {
        return identities[user].credentialValid;
    }

    /**
     * @notice Retrieve the full identity record for an address.
     * @param  user  The wallet address to look up.
     * @return did              The registered DID string.
     * @return credentialHash   The attached credential hash (zero if none).
     * @return credentialValid  Whether the credential is currently active.
     * @return registered       Whether the address has registered at all.
     */
    function getIdentity(address user)
        external
        view
        returns (
            string  memory did,
            bytes32        credentialHash,
            bool           credentialValid,
            bool           registered
        )
    {
        Identity storage id = identities[user];
        return (id.did, id.credentialHash, id.credentialValid, id.registered);
    }
}
