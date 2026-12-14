/**
 * English texts for the landing page (branch `landing`).
 *
 * They mirror `src/messages.it.js` — same keys, same parameters — but live
 * here, not in `src/`: at deploy time `src/` is taken from `main`, where the
 * extension itself stays Italian-only. `test/landing-i18n.test.js` checks that
 * every rule has an entry, that none is orphaned, and that each message renders
 * with the parameters its rule really produces.
 *
 * Same style rule as the Italian file: say WHAT was observed, not how serious
 * it is. Severity is the rank.
 */

/** @type {Record<string, (params: any) => string>} */
export const RULE_MESSAGES = {
  // Exemptions — they explain why NOTHING was flagged.
  'trusted-brand-domain': () =>
    'The domain really does belong to the brand it represents.',
  'private-network': () =>
    'Address on a local or private network: it is not reachable from the Internet.',
  'user-allowlisted': () =>
    'A site you marked as trusted in the settings.',

  // Veto
  'safebrowsing-hit': (p) =>
    `Google Safe Browsing flags this site as dangerous (${p.threat}).`,

  // Identity
  'brand-in-subdomain': (p) =>
    `The name "${p.name}" appears in the subdomain, but the real domain is a different one: a trick to make you read a brand where there is none.`,
  'brand-in-registrable-domain': (p) =>
    `The domain evokes the brand "${p.name}" without belonging to it.`,
  'brand-typosquatting': (p) =>
    `The site name looks like "${p.name}" but is not spelled the same: it is a typo registered on purpose, for people reading in a hurry.`,
  'homograph-brand-collision': (p) =>
    `The address uses characters from another alphabet to look like "${p.name}". Spelled out in full it is: ${p.shown}`,
  'mixed-script-label': (p) =>
    `The address mixes different alphabets inside the same word (${p.labels.join(', ')}), which no language requires.`,
  'userinfo-in-authority': (p) =>
    `The address shows "${p.shown}" before the at sign, but the site you are actually visiting is ${p.real}.`,
  'raw-ip-host': (p) =>
    `The site is reached through a numeric address (${p.ip}) instead of a domain name.`,
  'ephemeral-hosting': (p) =>
    `The page is hosted on a free service (${p.suffix}), where anyone can publish in a few minutes.`,
  'suspicious-tld': (p) =>
    `The domain extension (${p.tld}) is one of the cheap ones most used for scams.`,
  'deep-subdomain-nesting': (p) =>
    `The address has ${p.depth} levels of subdomain, often used to push the real domain out of sight.`,
  'brand-claimed-in-title': (p) =>
    `The page presents itself as "${p.name}", but the domain does not belong to that brand.`,

  // Credentials
  'credential-surface': () =>
    'The page asks for a password.',
  'sensitive-fields': (p) =>
    `The page asks for particularly sensitive data (${p.fields.join(', ')}).`,
  'access-words-in-url': (p) =>
    `The address contains words typical of login or reminder pages (${p.words.join(', ')}).`,
  'cross-origin-credential-form': (p) =>
    `The form sends the data to a different domain from the one you are visiting (${p.hosts.join(', ')}).`,
  'urgency-language': () =>
    'The text insists on urgency, a technique used to make you act without thinking.',

  // Transport
  'password-over-http': () =>
    'The password would travel in the clear: the connection is not encrypted.',
  'non-standard-port': (p) =>
    `The site answers on a non-standard port (${p.port}).`,
  'opaque-top-level-document': (p) =>
    `The page is loaded from a scheme with no verifiable origin (${p.scheme}).`
};

export const CATEGORY_LABELS = {
  identity: 'Site identity',
  credentials: 'Data requested',
  transport: 'Connection security',
  reputation: 'Reputation'
};

export const CATEGORY_QUESTIONS = {
  identity: 'Who does this site claim to be?',
  credentials: 'What is it asking you for?',
  transport: 'How does it send it?',
  reputation: 'What do others know about it?'
};

/** Rank 1 does NOT say "safe": see the note in `src/messages.it.js`. */
export const RANK_LABELS = {
  1: 'No known signal',
  2: 'Some anomalies',
  3: 'Moderately suspicious',
  4: 'High risk',
  5: 'Confirmed threat'
};

export const RANK_SUBTITLES = {
  1: "We found no signs of phishing. That does not guarantee the site is safe.",
  2: "Something is off, but it could be legitimate. Check the address.",
  3: "Several suspicious elements together. Don't enter data unless you are sure.",
  4: "The site imitates a known service and asks for data. Most likely a scam.",
  5: "Site flagged as dangerous. Do not enter any data."
};

/** The AI's site categories (`landing/ai/schema.js`), as shown to the visitor. */
export const AI_CATEGORIES = {
  'banca': 'bank',
  'pagamenti': 'payments',
  'e-commerce': 'e-commerce',
  'social': 'social network',
  'posta': 'email',
  'pubblica-amministrazione': 'public administration',
  'spedizioni': 'shipping',
  'altro': 'other'
};
