// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title PlumeIdentityRegistry
/// @notice A minimal decentralized identity registry.
///         Deploy this in Remix, then paste the address + ABI into src/config.js.
contract PlumeIdentityRegistry {

    // ── Storage ───────────────────────────────────────────────────────────────

    struct Identity {
        bool registered;
        bytes32 credentialHash;  // zero if no credential has been issued
        bool credentialValid;
    }

    address public trustedIssuer;
    mapping(address => Identity) private identities;

    // ── Events ────────────────────────────────────────────────────────────────

    event IdentityRegistered(address indexed subject);
    event CredentialIssued(address indexed subject, bytes32 credentialHash);
    event CredentialRevoked(address indexed subject);

    // ── Constructor ───────────────────────────────────────────────────────────

    /// @dev The deploying address becomes the trusted issuer.
    constructor() {
        trustedIssuer = msg.sender;
    }

    // ── Modifiers ─────────────────────────────────────────────────────────────

    modifier onlyIssuer() {
        require(msg.sender == trustedIssuer, "Not the trusted issuer");
        _;
    }

    // ── Write functions ───────────────────────────────────────────────────────

    /// @notice Any address can register itself once.
    function registerIdentity() external {
        require(!identities[msg.sender].registered, "Already registered");
        identities[msg.sender].registered = true;
        emit IdentityRegistered(msg.sender);
    }

    /// @notice Trusted issuer assigns a credential hash to a registered address.
    /// @param subject  The address receiving the credential.
    /// @param credentialHash  An arbitrary bytes32 hash representing the credential.
    function issueCredential(address subject, bytes32 credentialHash) external onlyIssuer {
        require(identities[subject].registered, "Subject not registered");
        require(credentialHash != bytes32(0), "Invalid credential hash");
        identities[subject].credentialHash = credentialHash;
        identities[subject].credentialValid = true;
        emit CredentialIssued(subject, credentialHash);
    }

    /// @notice The caller revokes their own credential.
    function revokeCredential() external {
        require(identities[msg.sender].registered, "Not registered");
        require(identities[msg.sender].credentialValid, "No valid credential to revoke");
        identities[msg.sender].credentialValid = false;
        emit CredentialRevoked(msg.sender);
    }

    // ── Read functions ────────────────────────────────────────────────────────

    /// @notice Returns true if the subject currently holds a valid credential.
    function hasValidCredential(address subject) external view returns (bool) {
        return identities[subject].credentialValid;
    }

    /// @notice Returns the full identity record for a subject.
    function getIdentity(address subject)
        external
        view
        returns (bool registered, bytes32 credentialHash, bool credentialValid)
    {
        Identity storage id = identities[subject];
        return (id.registered, id.credentialHash, id.credentialValid);
    }
}
