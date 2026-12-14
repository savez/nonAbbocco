<p align="center">
  <a href="README.md">Italiano</a> · <b>English</b>
</p>

<p align="center">
  <img src="assets/banner.svg" alt="NonAbbocco — don't take the phishing bait. Chrome and Firefox extension with a 1-5 risk ranking." width="100%">
</p>

<p align="center">
  <a href="https://github.com/savez/nonAbbocco/actions/workflows/ci.yml"><img src="https://github.com/savez/nonAbbocco/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/Manifest-V3-4f46e5" alt="Manifest V3">
  <img src="https://img.shields.io/badge/browser-Chrome%20%7C%20Firefox-f43f5e" alt="Chrome and Firefox">
  <img src="https://img.shields.io/badge/telemetry-none-34d399" alt="No telemetry">
</p>

> The project is Italian-first: the extension's interface and messages, `docs/`, `CONTRIBUTING.md` and `SECURITY.md` are in Italian. This README is a translation of the [Italian one](README.md).

Phishing doesn't get you because you're careless: it gets you because the address *looks* right.
`paypal.com.verifica-account.xyz` starts with "paypal.com", and at a glance that's what you read.

NonAbbocco ("don't bite") looks at the address and the content of every page you open, assigns a
**risk ranking from 1 to 5** and steps in before you type your credentials. Everything runs
locally: no data leaves the browser.

## What it recognizes

| | Example |
|---|---|
| Brand in the subdomain of someone else's domain | `paypal.com.verifica-account.xyz` |
| Typosquatting on the registrable domain | `paypal-secure.xyz`, `inps-rimborso.top` |
| Deliberately misspelled brand | `paypall.com`, `amazn-ordini.it`, `googel-account.xyz` |
| Homographs from different scripts | `аррӏе.com` written in Cyrillic |
| Mixed scripts inside the same word | `pаypal.com` with a Cyrillic `а` |
| Decoy text before the at sign | `https://paypal.com@evil-collector.xyz` |
| Ephemeral hosting with valid TLS | `random-kit.pages.dev/signin` |
| Brand in the subdomain of a shared platform | `paypal.s3.amazonaws.com/login` |
| Credentials over plain HTTP | any login without encryption |
| Public IP addresses instead of a domain | `http://185.220.101.5/banca/accedi` |

It covers **50 brands** — Italian banks, Poste, couriers, INPS, the Revenue Agency, utilities,
telcos, major platforms and crypto — each with an explicit list of its legitimate domains.

## How it decides

The rank is **not** a sum of points. An additive model gave the same verdict to
`paypal-secure.xyz/login` and `www.posteitaliane.it`: 55 points each, i.e. a textbook attack and
the real Poste site treated alike.

Instead, every rule feeds one of four categories, each with an evidence level from 0 to 3, and
the rank comes from the combination:

| Category | The question it answers |
|---|---|
| `identity` | Who does this site claim to be? |
| `credentials` | What is it asking you for? |
| `transport` | How does it send it? |
| `reputation` | What do others know about it? |

```
rank 5  ⟸  veto — only a Safe Browsing match
rank 4  ⟸  identity ≥ 2  AND  credentials ≥ 1
rank 3  ⟸  identity ≥ 2  OR  (identity ≥ 1 AND credentials ≥ 1)  OR  (transport ≥ 2 AND credentials ≥ 1)
rank 2  ⟸  identity ≥ 1  OR  transport ≥ 1  OR  reputation ≥ 1
rank 1  ⟸  no evidence
```

### The path, from signals to number

```mermaid
flowchart TD
    A["1 · The page finishes loading<br/>content.js reads the DOM and stops there<br/>— it decides nothing —"]
    B["password fields · field names<br/>form destination · title · text"]
    C["2 · background.js<br/>the only context that can import the engine,<br/>so the only place where the heuristics exist"]
    D["from the address: punycode, registrable domain via PSL,<br/>tokenization, confusables skeleton"]
    E["3 · Rules fire in order<br/>exemptions, veto, strong (2 levels), weak (1 level)"]
    F["4 · Four categories, each saturated at 3<br/>identity · credentials · transport · reputation"]
    G["5 · Lookup table on the four-level tuple<br/>not a threshold on a sum"]
    H(["rank 1-5"])
    I["interstitial, or discreet pill"]
    J["storage.session, re-read by the toolbar popup"]

    A --> B --> C --> D --> E --> F --> G --> H
    H --> I
    H --> J
```

The popup **does not recompute**: it re-reads the same verdict that produced the pill. One number,
not two calculations that look alike.

Note that **credentials never show up alone**: a page asking for a password isn't suspicious for
that reason — it's the most normal thing on the web. They only count in conjunction. This choice
is what eliminated false positives on `posteitaliane.it` and `login.microsoftonline.com`, and what
keeps it from blocking your home router at `192.168.1.1`.

The full process, with worked cases, is in **[docs/RANKING.md](docs/RANKING.md)** (Italian).

> [!IMPORTANT]
> **Rank 1 means "no known signal", not "safe site".** The engine is heuristic: a phishing kit on
> a clean domain with a valid certificate may trigger no rule at all. No NonAbbocco screen will
> ever say a site is safe, because replacing your caution with false certainty would do more harm
> than staying silent.

## What you see

**On the page.** Above the threshold you chose in the options, a full-screen interstitial
interrupts navigation and tells you what was observed. Below the threshold, a discreet pill at the
top right with the rank and the anomalies.

**In the options.** Besides the blocking threshold, a list of **always-trusted sites**: on those,
NonAbbocco reports nothing. An entry also covers its subdomains — `esempio.it` applies to
`www.esempio.it` — but not domains that carry it around in their name, like
`esempio.it.truffa.xyz`, which is exactly the attack shape to recognize. The only thing the
allowlist doesn't silence is a Safe Browsing match: that's a verified fact, not a heuristic.

**In the toolbar.** Clicking the icon opens the popup with the verdict for the current page: the
rank with its label, the address split on the registrable domain — the only part that really says
whose site it is — the four categories with their evidence level, and the list of signals that
fired. When nothing fired because the site is recognized, the popup says that too.

The popup **does not recompute**: it reads the verdict the background has already produced for
that tab. That's why the number in the popup and the one on the page can't diverge — it's the same
number. No permissions are needed beyond `storage`.

## Try it without installing anything

The project page includes an **interactive simulator**: build a fake page and watch how the engine
reacts. The verdicts are produced by the same code that runs in the extension, because the page
imports `src/scoring.js`.

```bash
git clone https://github.com/savez/nonAbbocco.git && cd nonAbbocco
npx serve .        # then open http://localhost:3000/simulator.html
```

A server is required: the page imports an ES module, and modules don't load over `file://`.

## Installation

The extension isn't published on the stores yet.

<details>
<summary><b>Chrome, Edge, Brave</b></summary>

1. Clone the repository.
2. Open `chrome://extensions`.
3. Turn on **Developer mode** at the top right.
4. **Load unpacked** and select the folder.
5. Adjust the blocking threshold from the **Options**.

</details>

<details>
<summary><b>Firefox</b></summary>

1. Open `about:debugging#/runtime/this-firefox`.
2. **Load Temporary Add-on**.
3. Select `manifest.json`.

A temporary load resets when the browser closes.

**Firefox 121 or later** is required to load the repository as is: the development
`manifest.json` also declares Chrome's `service_worker`, and before 121 its presence kept the
background page from starting. Users aren't affected — the manifest that goes into the AMO archive
doesn't have that key.

</details>

## Privacy

The analysis is **entirely local**. No telemetry, no analytics, no network calls to reach a
verdict. The URLs you visit don't leave the browser and aren't logged anywhere.

The only exception is optional and off by default: **Google Safe Browsing**.

<details>
<summary><b>If you turn on Safe Browsing</b></summary>

You need **your own** API key, which you enter in the options: the repository contains no key and
never will. Without a key the extension works the same, with the heuristics only.

How the protocol works: the URL is canonicalized and reduced to **4-byte SHA-256 hash prefixes**,
and those are what travel — not the address. Google receives an ambiguous prefix that matches a
great many different URLs and can't reconstruct where you're browsing. The check only happens when
the heuristics have already produced a rank ≥ 3, so most pages generate no request at all.

Two caveats: the Safe Browsing API is **restricted to non-commercial use**, and the key is saved
in `storage.local` — not `storage.sync` — so it doesn't get synced to the cloud.

</details>

## Limits, stated rather than hidden

- **On a shared platform the domain doesn't vouch for the subdomain.** `s3.amazonaws.com`,
  `awsapps.com`, `storage.googleapis.com`: the domain belongs to Amazon or Google, but every
  subdomain belongs to a different, unverified customer. NonAbbocco keeps that in mind —
  `miaazienda.awsapps.com` passes, `paypal.awsapps.com` doesn't — but recognizing the platform
  depends on the same brand list that is the limit just below.
- **The brand list is the bottleneck and doesn't scale.** No hand-curated list will cover
  unforeseen brands. That's why a recognized brand alone doesn't produce a high rank, and why broad
  coverage is Safe Browsing's job — a list we don't maintain.
- **Manifest V3 has no blocking network hook**, so the page starts loading before the verdict
  exists. NonAbbocco doesn't prevent loading: it replaces it with an interstitial within a few
  hundred milliseconds. Phishing requires you to *read* and *type*, and that's the window this
  closes.
- **It doesn't intercept exfiltration via `fetch()`.** That would only be possible by injecting
  code into the page's context, i.e. an environment controlled by the attacker: unreliable as
  detection and a concrete attack surface in exchange. A deliberate choice.
- **No domain age or WHOIS data**: they would require a network call on the path of every
  navigation, with the latency and privacy leak that follow.

Use it as an extra safety net, never as your only defense.

## Development

No dependencies to install, no build step.

```bash
node --test                  # the full suite
npm run page                 # regenerate simulator.html
npm run icons                # regenerate the PNG icons
npm run banner               # regenerate the README banner
npm run update-psl           # re-download the Public Suffix List
npm run package              # Chrome and Firefox archives in dist/
```

```
src/scoring.js      the engine: categories, saturation, rank. Pure ESM, zero browser APIs
src/rules.js        the rules as DATA, not nested ifs
src/brands.js       brands → explicit legitimate domains
src/psl.js          registrable domain via Public Suffix List
src/idn.js          punycode, mixed-script, confusables skeleton
test/corpus/        the two corpora: legitimate sites and phishing pages
```

The **corpus is the contract**. `benign.json` fixes the maximum acceptable rank for legitimate
sites, `malicious.json` the minimum required for phishing pages. A change to the weights that
regresses either one breaks the build — that's how the engine is recalibrated without a
statistical model.

The most useful contribution isn't a new rule: it's **a well-documented case in the corpus**.
Details in [CONTRIBUTING.md](CONTRIBUTING.md) (Italian).

## Security

To report a vulnerability **don't open a public issue**: the instructions and the threat model are
in [SECURITY.md](SECURITY.md) (Italian).

## License

[MIT](LICENSE) — Saverio Menin.
