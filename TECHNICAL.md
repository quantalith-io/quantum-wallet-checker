# Interpreting public evidence

The address parser and the history classifier are separate pure functions. The latter accepts structured observations from a trusted analysis layer. Passing JSON directly to the classifier is useful for examples but cannot authenticate any fact. All supplied addresses are synthetic or well-known fixture outputs.

| Observation | Supported conclusion | Missing evidence |
|---|---|---|
| Bitcoin key hash, spend unseen | Key exposure was not observed within the query | Other chains, prior use and missing history |
| Taproot output key in address | A public output key is encoded | Full spending policy and ownership |
| EVM address with no code | This snapshot contains no code | Signature evidence and prior delegation |
| EOA with independently recovered signer | Conventional authorization observed | All other keys and current permissions |
| Contract bytecode | A program is present | Proxy, upgrade, recovery and indirect-call paths |
| Solana off-curve identifier | Ordinary curve membership is absent | PDA seeds, program and authority policy |

The sample cases exercise red for conventional authority or observed key exposure, amber for a bounded negative observation and neutral for insufficient evidence. Read the reason and basis alongside each state. These categories are not estimates of theft probability. A red result does not imply a practical quantum attack today.

A complete network study needs user consent, network identity, an anchored observation, history coverage and explicit provider failures. Reconstruct token approvals including revocations and NFT operators separately. Never convert unavailable data to zero approvals. Positive protection would require pinned versions and verification of every supported authorization path including replacement and recovery. No address syntax or sample report can supply it.

The share serializer accepts only immutable format reports minted by this module. It omits even shortened addresses. Do not share raw history reports, lookup inputs, transaction identifiers or user-supplied evidence arrays. The examples use no network client.
