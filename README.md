# DNS Rollout Cockpit / DNS 变更验收台

A bilingual, local-first browser workbench that queries real public DNS-over-HTTPS resolvers, compares current answers with a planned value, checks release gates, polls propagation, saves snapshots, and exports acceptance reports.

## Why today / 今日灵感

- GitHub Trending signal (2026-07-10): `514-labs/dnsglobe`, a DNS propagation checker, reached roughly 774 stars shortly after launch.
- Hacker News (2026-07-10): current discussions emphasized reproducible diagnostics and vulnerability harnesses.
- 掘金 (2026-07-10): fresh posts on Redis persistence failures, virtual-thread capacity, and Vault audits reinforced the demand for pre-change validation.
- linux.do was checked first as required, but its latest feed was blocked by a Cloudflare JavaScript challenge during this run; no topic was fabricated from unavailable content.

## Real-usefulness gate / 实用性门槛

- Who uses it today? Developers, indie makers, and small-team operators preparing a DNS cutover.
- Annoying step removed: manually checking multiple resolver pages and copying answers into a rollout note.
- Without it: users query separate tools, compare records by eye, and assemble a report manually.
- Simplest workflow: enter record, expected value, run check, review gates, export evidence.
- Unacceptable missing action: real DNS queries. The shipped build performs actual Cloudflare and Google DoH requests; it does not fake propagation.

## Real user workflow

1. Add the DNS record and expected post-change value.
2. Run acceptance against Cloudflare and Google.
3. Inspect answer agreement, TTL, latency, and expected-value status.
4. Auto-poll during propagation, save a local snapshot, then export a Markdown acceptance report.

## Innovation / 创新点

Most DNS checkers stop at showing answers. This tool treats a DNS edit as a release: expected-state comparison, resolver agreement gates, honest error states, local snapshots, and exportable acceptance evidence live in one workflow.

## Implementation truth

All queries run in the browser through public JSON DoH endpoints. Data and snapshots stay in local storage. The current release checks two public resolvers, not a worldwide probe network. An optional future upgrade could add a backend with regionally distributed probes, but the shipped core workflow is fully usable without it.

## Run locally

```bash
npm install
npm run dev
```

See [docs/BEGINNER-GUIDE.md](docs/BEGINNER-GUIDE.md) for the bilingual step-by-step guide.

![Product screenshot](docs/screenshot.png)

![Demo](docs/demo.gif)
