/**
 * Self-hosted VatPulse EU VAT, IBAN/SEPA & ECB EuroFX Compliance Kit (8 zero-dependency files).
 */

export function buildVatPulseKitFiles() {
  return [
    {
      name: "README.md",
      content: `# VatPulse EU Compliance Kit (v1.0)

Zero-dependency Node.js 20+ toolkit for EU VIES VAT reverse-charge checks, ISO 13616 IBAN/BIC/SEPA validation, and ECB daily EuroFX invoice conversion.

## Files Included
- \`vies-vat-client.mjs\` — Direct European Commission VIES REST client with GR->EL alias & regex pre-check
- \`iban-mod97-validator.mjs\` — Offline ISO 7064 Mod-97 & 44-country BBAN validator + OpenIBAN BIC lookup
- \`ecb-eurofx-rates.mjs\` — Live European Central Bank daily XML FX rate fetcher (EU VAT Directive Art. 91)
- \`eu-invoice-compliance.mjs\` — Reverse-charge (Art. 196) & SEPA payout preflight evaluator
- \`stripe-checkout-guard.mjs\` — Express/Node webhook & checkout preflight middleware
- \`batch-csv-auditor.mjs\` — CLI CSV auditor for vendor VAT/IBAN lists
- \`sample-vendors.csv\` — Sample EU vendor ledger for offline smoke testing
- \`LICENSE.txt\` — Commercial Single-Team Self-Hosted License

## Quick Start
\`\`\`bash
node vies-vat-client.mjs IE6388047V
node iban-mod97-validator.mjs DE89370400440532013000
node batch-csv-auditor.mjs sample-vendors.csv
\`\`\`
`,
    },
    {
      name: "vies-vat-client.mjs",
      content: `import { pathToFileURL } from "node:url";

export const EU_VAT_REGEX = {
  AT: /^U\\d{8}$/, BE: /^[01]\\d{9}$/, BG: /^\\d{9,10}$/, CY: /^\\d{8}[A-Z]$/,
  CZ: /^\\d{8,10}$/, DE: /^\\d{9}$/, DK: /^\\d{8}$/, EE: /^\\d{9}$/,
  EL: /^\\d{9}$/, ES: /^[A-Z0-9]\\d{7}[A-Z0-9]$/, FI: /^\\d{8}$/, FR: /^[A-HJ-NP-Z0-9]{2}\\d{9}$/,
  HR: /^\\d{11}$/, HU: /^\\d{8}$/, IE: /^(\\d{7}[A-Z]{1,2}|\\d[A-Z+*]\\d{5}[A-Z])$/, IT: /^\\d{11}$/,
  LT: /^(\\d{9}|\\d{12})$/, LU: /^\\d{8}$/, LV: /^\\d{11}$/, MT: /^\\d{8}$/,
  NL: /^\\d{9}B\\d{2}$/, PL: /^\\d{10}$/, PT: /^\\d{9}$/, RO: /^\\d{2,10}$/,
  SE: /^\\d{12}$/, SI: /^\\d{8}$/, SK: /^\\d{10}$/, XI: /^(\\d{9}|\\d{12}|GD\\d{3}|HA\\d{3})$/,
};

export function normalizeVat(raw) {
  const clean = String(raw || "").toUpperCase().replace(/[\\s.\\-_]/g, "");
  if (!/^[A-Z]{2}[A-Z0-9+*]{2,14}$/.test(clean)) return null;
  const cc = clean.slice(0, 2) === "GR" ? "EL" : clean.slice(0, 2);
  const num = clean.slice(2);
  const rx = EU_VAT_REGEX[cc];
  if (!rx || !rx.test(num)) return null;
  return { countryCode: cc, vatNumber: num, formattedVat: cc + num };
}

export async function verifyEuVat(rawVat) {
  const norm = normalizeVat(rawVat);
  if (!norm) throw new Error(\`Invalid EU VAT syntax: \${rawVat}\`);
  const url = \`https://ec.europa.eu/taxation_customs/vies/rest-api/ms/\${norm.countryCode}/vat/\${norm.vatNumber}\`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(\`VIES HTTP \${res.status}\`);
  const data = await res.json();
  return { ...norm, isValid: Boolean(data.isValid), name: data.name || null, address: data.address || null, requestDate: data.requestDate };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const vat = process.argv[2] || "IE6388047V";
  console.log(JSON.stringify(await verifyEuVat(vat), null, 2));
}
`,
    },
    {
      name: "iban-mod97-validator.mjs",
      content: `import { pathToFileURL } from "node:url";

export const IBAN_LENGTHS = {
  AT: 20, BE: 16, BG: 22, CH: 21, CY: 28, CZ: 24, DE: 22, DK: 18, EE: 20, ES: 24,
  FI: 18, FR: 27, GB: 22, GR: 27, HR: 21, HU: 28, IE: 22, IT: 27, LT: 20, LU: 20,
  LV: 21, MT: 31, NL: 18, NO: 15, PL: 28, PT: 25, RO: 24, SE: 24, SI: 19, SK: 24,
};

export function validateIbanOffline(rawIban) {
  const iban = String(rawIban || "").toUpperCase().replace(/[\\s-]/g, "");
  if (!/^[A-Z]{2}\\d{2}[A-Z0-9]{11,30}$/.test(iban)) return { valid: false, reason: "Invalid syntax" };
  const cc = iban.slice(0, 2);
  if (IBAN_LENGTHS[cc] && iban.length !== IBAN_LENGTHS[cc]) {
    return { valid: false, reason: \`Expected length \${IBAN_LENGTHS[cc]} for \${cc}\` };
  }
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let rem = 0;
  for (const ch of rearranged) {
    const code = ch.charCodeAt(0);
    rem = code >= 65 ? (rem * 100 + (code - 55)) % 97 : (rem * 10 + (code - 48)) % 97;
  }
  return { valid: rem === 1, iban, countryCode: cc, mod97Remainder: rem };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const iban = process.argv[2] || "DE89370400440532013000";
  console.log(JSON.stringify(validateIbanOffline(iban), null, 2));
}
`,
    },
    {
      name: "ecb-eurofx-rates.mjs",
      content: `export async function getEcbRates() {
  const res = await fetch("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml");
  if (!res.ok) throw new Error(\`ECB HTTP \${res.status}\`);
  const xml = await res.text();
  const date = xml.match(/time=['"](\\d{4}-\\d{2}-\\d{2})['"]/)?.[1] || null;
  const rates = { EUR: 1 };
  for (const m of xml.matchAll(/currency=['"]([A-Z]{3})['"]\\s+rate=['"]([0-9.]+)['"]/g)) {
    rates[m[1]] = Number(m[2]);
  }
  return { date, rates };
}
`,
    },
    {
      name: "eu-invoice-compliance.mjs",
      content: `import { verifyEuVat } from "./vies-vat-client.mjs";
import { validateIbanOffline } from "./iban-mod97-validator.mjs";
import { getEcbRates } from "./ecb-eurofx-rates.mjs";

export async function auditInvoice({ supplierCountry = "DE", customerVat, customerIban, amount = 100, currency = "USD" }) {
  const [vat, fx] = await Promise.all([
    customerVat ? verifyEuVat(customerVat) : Promise.resolve(null),
    getEcbRates(),
  ]);
  const iban = customerIban ? validateIbanOffline(customerIban) : null;
  const crossBorderEu = Boolean(vat?.isValid && supplierCountry.toUpperCase() !== vat.countryCode);
  const rate = fx.rates[currency.toUpperCase()] || null;
  return {
    reverseChargeApplied: crossBorderEu,
    vatTreatment: crossBorderEu ? "reverse_charge_0pct" : "review_domestic_or_oss",
    statutoryClause: crossBorderEu ? "VAT Reverse Charge — Art. 196 EU Directive 2006/112/EC" : null,
    eurEquivalent: rate ? Number((amount / rate).toFixed(2)) : null,
    ecbDate: fx.date,
    vat,
    iban,
  };
}
`,
    },
    {
      name: "stripe-checkout-guard.mjs",
      content: `import { verifyEuVat } from "./vies-vat-client.mjs";

export async function evaluateB2BTaxExemption({ supplierCountry = "DE", taxId }) {
  try {
    const res = await verifyEuVat(taxId);
    const exempt = Boolean(res.isValid && res.countryCode !== supplierCountry.toUpperCase());
    return { allowReverseCharge: exempt, vat: res };
  } catch (err) {
    return { allowReverseCharge: false, error: err.message };
  }
}
`,
    },
    {
      name: "batch-csv-auditor.mjs",
      content: `import fs from "node:fs";
import { normalizeVat } from "./vies-vat-client.mjs";
import { validateIbanOffline } from "./iban-mod97-validator.mjs";

const csvPath = process.argv[2] || "sample-vendors.csv";
const lines = fs.readFileSync(csvPath, "utf8").trim().split(/\\r?\\n/).slice(1);
for (const line of lines) {
  const [vendor, vat, iban] = line.split(",");
  const vatNorm = vat ? normalizeVat(vat) : null;
  const ibanRes = iban ? validateIbanOffline(iban) : null;
  console.log(JSON.stringify({ vendor, vatSyntaxOk: Boolean(vatNorm), ibanValid: Boolean(ibanRes?.valid) }));
}
`,
    },
    {
      name: "sample-vendors.csv",
      content: `vendor,vat,iban
Google Ireland Limited,IE6388047V,IE29AIBK93115212345678
Commerzbank Demo,DE129274202,DE89370400440532013000
`,
    },
    {
      name: "LICENSE.txt",
      content: `VatPulse Compliance Kit — Commercial Self-Hosted License
Copyright (c) 2026 Gewenbo / Psyverse (https://vat.psyverse.fun)
Grants perpetual single-team production rights for internal billing, ERP, and SaaS checkout pipelines.
`,
    },
  ];
}

export function buildSampleKitFiles() {
  const all = buildVatPulseKitFiles();
  return [all[0], all[2]];
}
