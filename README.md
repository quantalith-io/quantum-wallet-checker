# Quantum Wallet Checker methodology

**QUANTALITH Open Research — First Edition** · v1.0.0

[Policy checks](POLICY.md) · [Classification](classification.mjs) · [Fixtures](observations.json) · [Offline parser](address.mjs)

**Offline reference model**

[Try the free Quantum Wallet Checker](https://quantalith.io/en/scan/) · [QUANTALITH](https://quantalith.io)

Distinguish a syntactically valid address from a public key observation and from an enforced spending rule. Run the classifier without giving any address to a provider.

Study [twelve synthetic observations](observations.json) and [the decision rules](classification.mjs).

## Reproduce

Use Node.js 22.18.0 and pnpm 10.19.0. Installation uses the public npm registry. The tests themselves run offline. Start in the repository root in an isolated directory without credentials.

```sh
pnpm install --frozen-lockfile --ignore-scripts
node verify.mjs
```

The format checks, sharing restrictions and twelve classifications pass.

## Where the evidence ends

This subset has no live RPC, contract allowlist or positive protection badge. It cannot certify the safety of a wallet. This material has not received an independent security audit. Use synthetic data only. Do not send funds or enter a real recovery phrase.

## Review and reuse

[Technical notes](TECHNICAL.md) · [References](REFERENCES.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

Original work is offered under [Apache-2.0](LICENSE). See [NOTICE](NOTICE) for scope and exceptions. Cite the collective author QUANTALITH Research, this title, the exact revision and the experiment or figure you used.

## Edition guide

[Methods](TECHNICAL.md) · [References](REFERENCES.md) · [Release notes](RELEASE.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [License](LICENSE) · [Notices](NOTICE)

[governance](https://github.com/quantalith-io/governance) · [research](https://github.com/quantalith-io/research) · [quantum-vault](https://github.com/quantalith-io/quantum-vault) · [benchmarks](https://github.com/quantalith-io/benchmarks) · [recovery](https://github.com/quantalith-io/recovery)

[QUANTALITH](https://quantalith.io) · [Organization](https://github.com/quantalith-io)
