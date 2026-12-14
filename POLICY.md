# Evidence required for a positive policy decision

This public subset validates formats and classifies supplied observations offline. No network request or positive attestation is implemented.

1. Establish the chain identity and an anchored block or slot. Record sampling bounds, failed pages and reorganization status. Never treat a missing answer as absence.
2. On Bitcoin distinguish encoded keys, observed spends and script commitments. On EVM distinguish verified signatures, delegated accounts, runtime and approvals. On Solana distinguish system ownership, executable state, programs and off-curve addresses.
3. For an account policy, independently authenticate the implementation, verifier, recovery paths, migration rules, permissions and every upgrade path. Match code and all active authorities in the same snapshot. No address prefix or unverified declaration qualifies.
4. Report exposure and authorization independently. A positive conclusion requires a separately reviewed version-specific verifier. Incomplete history or unavailable policy checks must stay explicit. Do not extrapolate to a whole wallet or chain.

[Decision fixtures](observations.json) · [Offline rules](classification.mjs) · [Technical notes](TECHNICAL.md)
