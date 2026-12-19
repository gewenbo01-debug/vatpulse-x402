/**
 * Zero-API-Key EU VIES VAT, ISO 13616 IBAN/BIC/SEPA & ECB EuroFX Compliance Engine.
 */

import crypto from "node:crypto";
import {
  DEFAULT_IBAN,
  DEFAULT_SUPPLIER_COUNTRY,
  DEFAULT_VAT,
  ECB_DAILY_XML_URL,
  OPENIBAN_BASE,
  USER_AGENT,
  VIES_REST_BASE,
} from "./config.js";

export const EU_VAT_RULES = {
  AT: { name: "Austria", regex: /^U\d{8}$/, eurozone: true, sepa: true },
  BE: { name: "Belgium", regex: /^[01]\d{9}$/, eurozone: true, sepa: true },
  BG: { name: "Bulgaria", regex: /^\d{9,10}$/, eurozone: false, sepa: true },
  CY: { name: "Cyprus", regex: /^\d{8}[A-Z]$/, eurozone: true, sepa: true },
  CZ: { name: "Czechia", regex: /^\d{8,10}$/, eurozone: false, sepa: true },
  DE: { name: "Germany", regex: /^\d{9}$/, eurozone: true, sepa: true },
  DK: { name: "Denmark", regex: /^\d{8}$/, eurozone: false, sepa: true },
  EE: { name: "Estonia", regex: /^\d{9}$/, eurozone: true, sepa: true },
  EL: { name: "Greece", regex: /^\d{9}$/, eurozone: true, sepa: true },
  ES: { name: "Spain", regex: /^[A-Z0-9]\d{7}[A-Z0-9]$/, eurozone: true, sepa: true },
  FI: { name: "Finland", regex: /^\d{8}$/, eurozone: true, sepa: true },
  FR: { name: "France", regex: /^[A-HJ-NP-Z0-9]{2}\d{9}$/, eurozone: true, sepa: true },
  HR: { name: "Croatia", regex: /^\d{11}$/, eurozone: true, sepa: true },
  HU: { name: "Hungary", regex: /^\d{8}$/, eurozone: false, sepa: true },
  IE: { name: "Ireland", regex: /^(\d{7}[A-Z]{1,2}|\d[A-Z+*]\d{5}[A-Z])$/, eurozone: true, sepa: true },
  IT: { name: "Italy", regex: /^\d{11}$/, eurozone: true, sepa: true },
  LT: { name: "Lithuania", regex: /^(\d{9}|\d{12})$/, eurozone: true, sepa: true },
  LU: { name: "Luxembourg", regex: /^\d{8}$/, eurozone: true, sepa: true },
  LV: { name: "Latvia", regex: /^\d{11}$/, eurozone: true, sepa: true },
  MT: { name: "Malta", regex: /^\d{8}$/, eurozone: true, sepa: true },
  NL: { name: "Netherlands", regex: /^\d{9}B\d{2}$/, eurozone: true, sepa: true },
  PL: { name: "Poland", regex: /^\d{10}$/, eurozone: false, sepa: true },
  PT: { name: "Portugal", regex: /^\d{9}$/, eurozone: true, sepa: true },
  RO: { name: "Romania", regex: /^\d{2,10}$/, eurozone: false, sepa: true },
  SE: { name: "Sweden", regex: /^\d{12}$/, eurozone: false, sepa: true },
  SI: { name: "Slovenia", regex: /^\d{8}$/, eurozone: true, sepa: true },
  SK: { name: "Slovakia", regex: /^\d{10}$/, eurozone: true, sepa: true },
  XI: { name: "Northern Ireland (EU Goods Protocol)", regex: /^(\d{9}|\d{12}|GD\d{3}|HA\d{3})$/, eurozone: false, sepa: true },
};

export const IBAN_SPECS = {
  AD: { country: "Andorra", len: 24, sepa: true, bankSlice: [4, 8] },
  AE: { country: "United Arab Emirates", len: 23, sepa: false, bankSlice: [4, 7] },
  AL: { country: "Albania", len: 28, sepa: false, bankSlice: [4, 7] },
  AT: { country: "Austria", len: 20, sepa: true, bankSlice: [4, 9] },
  BA: { country: "Bosnia and Herzegovina", len: 20, sepa: false, bankSlice: [4, 7] },
  BE: { country: "Belgium", len: 16, sepa: true, bankSlice: [4, 7] },
  BG: { country: "Bulgaria", len: 22, sepa: true, bankSlice: [4, 8] },
  CH: { country: "Switzerland", len: 21, sepa: true, bankSlice: [4, 9] },
  CY: { country: "Cyprus", len: 28, sepa: true, bankSlice: [4, 7] },
  CZ: { country: "Czechia", len: 24, sepa: true, bankSlice: [4, 8] },
  DE: { country: "Germany", len: 22, sepa: true, bankSlice: [4, 12] },
  DK: { country: "Denmark", len: 18, sepa: true, bankSlice: [4, 8] },
  EE: { country: "Estonia", len: 20, sepa: true, bankSlice: [4, 6] },
  ES: { country: "Spain", len: 24, sepa: true, bankSlice: [4, 8] },
  FI: { country: "Finland", len: 18, sepa: true, bankSlice: [4, 10] },
  FR: { country: "France", len: 27, sepa: true, bankSlice: [4, 9] },
  GB: { country: "United Kingdom", len: 22, sepa: true, bankSlice: [4, 8] },
  GI: { country: "Gibraltar", len: 23, sepa: true, bankSlice: [4, 8] },
  GR: { country: "Greece", len: 27, sepa: true, bankSlice: [4, 7] },
  HR: { country: "Croatia", len: 21, sepa: true, bankSlice: [4, 11] },
  HU: { country: "Hungary", len: 28, sepa: true, bankSlice: [4, 7] },
  IE: { country: "Ireland", len: 22, sepa: true, bankSlice: [4, 8] },
  IL: { country: "Israel", len: 23, sepa: false, bankSlice: [4, 7] },
  IS: { country: "Iceland", len: 26, sepa: true, bankSlice: [4, 8] },
  IT: { country: "Italy", len: 27, sepa: true, bankSlice: [5, 10] },
  LI: { country: "Liechtenstein", len: 21, sepa: true, bankSlice: [4, 9] },
  LT: { country: "Lithuania", len: 20, sepa: true, bankSlice: [4, 9] },
  LU: { country: "Luxembourg", len: 20, sepa: true, bankSlice: [4, 7] },
  LV: { country: "Latvia", len: 21, sepa: true, bankSlice: [4, 8] },
  MC: { country: "Monaco", len: 27, sepa: true, bankSlice: [4, 9] },
  MT: { country: "Malta", len: 31, sepa: true, bankSlice: [4, 8] },
  NL: { country: "Netherlands", len: 18, sepa: true, bankSlice: [4, 8] },
  NO: { country: "Norway", len: 15, sepa: true, bankSlice: [4, 8] },
  PL: { country: "Poland", len: 28, sepa: true, bankSlice: [4, 12] },
  PT: { country: "Portugal", len: 25, sepa: true, bankSlice: [4, 8] },
  RO: { country: "Romania", len: 24, sepa: true, bankSlice: [4, 8] },
  SA: { country: "Saudi Arabia", len: 24, sepa: false, bankSlice: [4, 6] },
  SE: { country: "Sweden", len: 24, sepa: true, bankSlice: [4, 7] },
  SI: { country: "Slovenia", len: 19, sepa: true, bankSlice: [4, 9] },
  SK: { country: "Slovakia", len: 24, sepa: true, bankSlice: [4, 8] },
  SM: { country: "San Marino", len: 27, sepa: true, bankSlice: [5, 10] },
  TR: { country: "Turkey", len: 26, sepa: false, bankSlice: [4, 9] },
  UA: { country: "Ukraine", len: 29, sepa: false, bankSlice: [4, 10] },
  VA: { country: "Vatican City", len: 22, sepa: true, bankSlice: [4, 7] },
};

const FALLBACK_ECB_RATES = {
  EUR: 1,
  USD: 1.052,
  GBP: 0.831,
  CHF: 0.934,
  JPY: 162.4,
  SEK: 11.48,
  DKK: 7.458,
  PLN: 4.265,
  CZK: 25.12,
  HUF: 411.5,
  RON: 4.974,
  BGN: 1.9558,
  CAD: 1.508,
  AUD: 1.678,
  CNY: 7.66,
  SGD: 1.425,
};

function makeReceipt(obj) {
  return crypto.createHash("sha256").update(JSON.stringify(obj)).digest("hex");
}

export function normalizeVatId(rawVat) {
  const clean = String(rawVat || "")
    .toUpperCase()
    .replace(/[\s.\-_]/g, "");
  if (!/^[A-Z]{2}[A-Z0-9+*]{2,14}$/.test(clean)) return null;
  let countryCode = clean.slice(0, 2);
  const vatNumber = clean.slice(2);
  if (countryCode === "GR") countryCode = "EL"; // VIES uses EL for Greece
  return { countryCode, vatNumber, formattedVat: `${countryCode}${vatNumber}` };
}

export function validateVatParams(params = {}) {
  const raw = params.vat || (params.countryCode && params.vatNumber ? `${params.countryCode}${params.vatNumber}` : "");
  if (!raw || typeof raw !== "string") {
    return { ok: false, error: "vat parameter is required (e.g. IE6388047V or DE129274202)" };
  }
  const norm = normalizeVatId(raw);
  if (!norm) {
    return { ok: false, error: "Invalid VAT ID format: expected 2-letter EU prefix + number (e.g. IE6388047V)" };
  }
  const rule = EU_VAT_RULES[norm.countryCode];
  if (!rule) {
    return {
      ok: false,
      error: `Unsupported EU VAT country prefix '${norm.countryCode}'. Supported: EU27 (EL for Greece) + XI.`,
    };
  }
  if (!rule.regex.test(norm.vatNumber)) {
    return {
      ok: false,
      error: `VAT number '${norm.vatNumber}' fails ${rule.name} (${norm.countryCode}) structural regex`,
    };
  }
  return { ok: true, normalized: norm, rule };
}

export function normalizeIban(rawIban) {
  const clean = String(rawIban || "")
    .toUpperCase()
    .replace(/[\s\-]/g, "");
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(clean)) return null;
  return clean;
}

export function computeIbanMod97(iban) {
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let remainder = 0;
  for (let i = 0; i < rearranged.length; i++) {
    const ch = rearranged.charCodeAt(i);
    if (ch >= 48 && ch <= 57) {
      remainder = (remainder * 10 + (ch - 48)) % 97;
    } else if (ch >= 65 && ch <= 90) {
      const val = ch - 55; // A=10 .. Z=35
      remainder = (remainder * 100 + val) % 97;
    } else {
      return -1;
    }
  }
  return remainder;
}

export function validateIbanParams(params = {}) {
  const raw = params.iban || "";
  if (!raw || typeof raw !== "string") {
    return { ok: false, error: "iban parameter is required (e.g. DE89370400440532013000)" };
  }
  const clean = normalizeIban(raw);
  if (!clean) {
    return {
      ok: false,
      error: "Invalid IBAN syntax: must start with 2-letter ISO country + 2 check digits + 11-30 alphanumeric BBAN",
    };
  }
  const countryCode = clean.slice(0, 2);
  const spec = IBAN_SPECS[countryCode];
  if (!spec) {
    return { ok: false, error: `Unsupported IBAN country code '${countryCode}'` };
  }
  if (clean.length !== spec.len) {
    return {
      ok: false,
      error: `Invalid ${spec.country} (${countryCode}) IBAN length: expected ${spec.len} chars, got ${clean.length}`,
    };
  }
  return { ok: true, iban: clean, countryCode, spec };
}

export function validateComplianceParams(params = {}) {
  const supplierCountry = String(params.supplierCountry || DEFAULT_SUPPLIER_COUNTRY).toUpperCase().trim();
  const normalizedSupplier = supplierCountry === "GR" ? "EL" : supplierCountry;
  if (!/^[A-Z]{2}$/.test(normalizedSupplier)) {
    return { ok: false, error: "supplierCountry must be a 2-letter ISO country code (e.g. DE, US, IE)" };
  }
  const amount = Number(params.amount ?? 100);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000_000) {
    return { ok: false, error: "amount must be a positive number <= 1,000,000,000" };
  }
  const currency = String(params.currency || "USD").toUpperCase().trim();
  if (!/^[A-Z]{3}$/.test(currency)) {
    return { ok: false, error: "currency must be a 3-letter ISO currency code (e.g. EUR, USD, GBP)" };
  }
  if (params.customerVat) {
    const vatChk = validateVatParams({ vat: params.customerVat });
    if (!vatChk.ok) return vatChk;
  }
  if (params.customerIban) {
    const ibanChk = validateIbanParams({ iban: params.customerIban });
    if (!ibanChk.ok) return ibanChk;
  }
  return {
    ok: true,
    supplierCountry: normalizedSupplier,
    amount,
    currency,
    supplyType: String(params.supplyType || "b2b_services").toLowerCase(),
  };
}

async function fetchJsonWithTimeout(url, timeoutMs = 6500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchTextWithTimeout(url, timeoutMs = 6500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/xml,text/xml,*/*" },
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

export async function runVatCheck(params = {}) {
  const chk = validateVatParams({ vat: params.vat || DEFAULT_VAT, ...params });
  if (!chk.ok) throw new Error(chk.error);
  const { normalized, rule } = chk;
  const supplierCountry = String(params.supplierCountry || DEFAULT_SUPPLIER_COUNTRY).toUpperCase();
  const supplierEu = supplierCountry === "GR" ? "EL" : supplierCountry;

  const url = `${VIES_REST_BASE}/${encodeURIComponent(normalized.countryCode)}/vat/${encodeURIComponent(normalized.vatNumber)}`;
  let liveData = null;
  let upstreamError = null;
  try {
    liveData = await fetchJsonWithTimeout(url, 7000);
  } catch (err) {
    upstreamError = err?.message || "VIES upstream timeout";
  }

  const viesAvailable = Boolean(liveData && typeof liveData.isValid === "boolean");
  const isValid = viesAvailable ? Boolean(liveData.isValid) : false;
  const isCrossBorderEu =
    Boolean(EU_VAT_RULES[supplierEu]) && supplierEu !== normalized.countryCode;

  const payload = {
    service: "VatPulse x402",
    endpoint: "/api/vat/check",
    source: viesAvailable ? "live-ec-vies" : "syntax-validated-vies-unavailable",
    checkedAt: new Date().toISOString(),
    vat: {
      formattedVat: normalized.formattedVat,
      countryCode: normalized.countryCode,
      countryName: rule.name,
      vatNumber: normalized.vatNumber,
      syntaxValid: true,
      viesValid: isValid,
      viesStatus: liveData?.userError || (upstreamError ? "MS_UNAVAILABLE" : "UNKNOWN"),
      requestDate: liveData?.requestDate || new Date().toISOString(),
      traderName: liveData?.name && liveData.name !== "---" ? String(liveData.name).trim() : null,
      traderAddress:
        liveData?.address && liveData.address !== "---"
          ? String(liveData.address).replace(/\s+/g, " ").trim()
          : null,
      eurozoneMember: rule.eurozone,
      sepaMember: rule.sepa,
    },
    billingGuidance: {
      supplierCountry: supplierEu,
      crossBorderEuB2B: isCrossBorderEu,
      reverseChargeEligible: Boolean(isValid && isCrossBorderEu),
      statutoryReference: "EU VAT Directive 2006/112/EC Article 196",
      recommendedTaxRatePct: isValid && isCrossBorderEu ? 0 : null,
    },
    ...(upstreamError ? { upstreamNote: upstreamError } : {}),
  };
  payload.auditReceipt = makeReceipt(payload);
  return payload;
}

export async function runIbanValidation(params = {}) {
  const chk = validateIbanParams({ iban: params.iban || DEFAULT_IBAN });
  if (!chk.ok) throw new Error(chk.error);
  const { iban, countryCode, spec } = chk;

  const mod97Remainder = computeIbanMod97(iban);
  const mod97Valid = mod97Remainder === 1;
  const bankCode = iban.slice(spec.bankSlice[0], spec.bankSlice[1]);
  const checkDigits = iban.slice(2, 4);
  const bban = iban.slice(4);
  const formattedIban = iban.replace(/(.{4})/g, "$1 ").trim();

  let openIbanData = null;
  if (mod97Valid) {
    try {
      openIbanData = await fetchJsonWithTimeout(
        `${OPENIBAN_BASE}/${encodeURIComponent(iban)}?getBIC=true&validateBankCode=true`,
        5500
      );
    } catch {
      openIbanData = null;
    }
  }

  const bankData = openIbanData?.bankData || {};
  const payload = {
    service: "VatPulse x402",
    endpoint: "/api/iban/validate",
    source: openIbanData ? "iso13616-mod97+openiban-live" : "iso13616-mod97-deterministic",
    checkedAt: new Date().toISOString(),
    iban: {
      compact: iban,
      formatted: formattedIban,
      countryCode,
      countryName: spec.country,
      length: iban.length,
      expectedLength: spec.len,
      checkDigits,
      bban,
      bankCode,
      mod97Remainder,
      valid: mod97Valid,
      sepaReachable: spec.sepa && mod97Valid,
      bic: bankData.bic || null,
      bankName: bankData.name || null,
      bankCity: bankData.city || null,
      bankZip: bankData.zip || null,
      messages: openIbanData?.messages || (mod97Valid ? ["ISO 7064 Mod-97 checksum valid"] : ["Mod-97 checksum failed"]),
    },
  };
  payload.auditReceipt = makeReceipt(payload);
  return payload;
}

export async function fetchEcbReferenceRates() {
  try {
    const xml = await fetchTextWithTimeout(ECB_DAILY_XML_URL, 6000);
    const timeMatch = xml.match(/time=['"](\d{4}-\d{2}-\d{2})['"]/);
    const rateMatches = [...xml.matchAll(/currency=['"]([A-Z]{3})['"]\s+rate=['"]([0-9.]+)['"]/g)];
    const rates = { EUR: 1 };
    for (const m of rateMatches) {
      rates[m[1]] = Number(m[2]);
    }
    if (Object.keys(rates).length > 5) {
      return {
        source: "live-ecb-eurofxref",
        asOfDate: timeMatch ? timeMatch[1] : new Date().toISOString().slice(0, 10),
        rates,
      };
    }
  } catch {
    // Fallback to calibrated ECB snapshot rates
  }
  return {
    source: "calibrated-ecb-fallback",
    asOfDate: new Date().toISOString().slice(0, 10),
    rates: FALLBACK_ECB_RATES,
  };
}

export async function runEuInvoiceCompliance(params = {}) {
  const chk = validateComplianceParams(params);
  if (!chk.ok) throw new Error(chk.error);

  const [vatResult, ibanResult, fx] = await Promise.all([
    params.customerVat ? runVatCheck({ vat: params.customerVat, supplierCountry: chk.supplierCountry }) : Promise.resolve(null),
    params.customerIban ? runIbanValidation({ iban: params.customerIban }) : Promise.resolve(null),
    fetchEcbReferenceRates(),
  ]);

  const ratePerEur = fx.rates[chk.currency] || null;
  const eurEquivalent = ratePerEur ? Number((chk.amount / ratePerEur).toFixed(2)) : null;

  const supplierInEu = Boolean(EU_VAT_RULES[chk.supplierCountry]);
  const customerCountry = vatResult?.vat?.countryCode || ibanResult?.iban?.countryCode || null;
  const customerInEu = Boolean(customerCountry && EU_VAT_RULES[customerCountry]);
  const vatVerified = Boolean(vatResult?.vat?.viesValid);
  const crossBorderEu = Boolean(supplierInEu && customerInEu && chk.supplierCountry !== customerCountry);

  let vatTreatment = "manual_tax_review";
  let statutoryClause = "Verify customer VAT registration and place-of-supply rules before finalizing invoice.";
  const flags = [];

  if (supplierInEu && customerInEu && !crossBorderEu) {
    vatTreatment = "domestic_vat_required";
    statutoryClause = `Apply domestic ${chk.supplierCountry} standard VAT rate (supplier and customer share member state).`;
  } else if (crossBorderEu && vatVerified) {
    vatTreatment = "reverse_charge_0pct";
    statutoryClause = "VAT Reverse Charge (0%) — Article 196 of Council Directive 2006/112/EC; customer accounts for VAT.";
  } else if (supplierInEu && customerInEu && !vatVerified) {
    vatTreatment = "b2c_or_unverified_vat_charge";
    statutoryClause = "Customer EU VAT ID not VIES-verified; charge destination VAT / OSS or obtain valid VIES ID before applying 0% reverse charge.";
    flags.push("MISSING_OR_INVALID_VIES_VAT");
  } else if (supplierInEu && customerCountry && !customerInEu) {
    vatTreatment = "non_eu_export_out_of_scope";
    statutoryClause = "Place of supply outside the EU (B2B export of services under Article 44 EU VAT Directive).";
  }

  if (ibanResult && !ibanResult.iban.valid) {
    flags.push("INVALID_IBAN_MOD97");
  }
  if (ibanResult && ibanResult.iban.valid && !ibanResult.iban.sepaReachable) {
    flags.push("NON_SEPA_IBAN_SWIFT_REQUIRED");
  }
  if (chk.currency !== "EUR" && eurEquivalent !== null) {
    flags.push("NON_EUR_INVOICE_ECB_RATE_ATTACHED");
  }

  const payload = {
    service: "VatPulse x402",
    endpoint: "/api/invoice/eu-compliance",
    checkedAt: new Date().toISOString(),
    invoice: {
      supplierCountry: chk.supplierCountry,
      supplyType: chk.supplyType,
      amount: chk.amount,
      currency: chk.currency,
      ecbRatePerEur: ratePerEur,
      eurEquivalent,
      ecbDate: fx.asOfDate,
      fxSource: fx.source,
    },
    compliance: {
      vatTreatment,
      reverseChargeApplied: vatTreatment === "reverse_charge_0pct",
      statutoryClause,
      sepaPayoutReady: ibanResult ? Boolean(ibanResult.iban.sepaReachable) : null,
      flags,
      auditReady: flags.every((f) => f === "NON_EUR_INVOICE_ECB_RATE_ATTACHED") && (!vatResult || vatVerified),
    },
    vatCheck: vatResult ? vatResult.vat : null,
    ibanCheck: ibanResult ? ibanResult.iban : null,
  };
  payload.auditReceipt = makeReceipt(payload);
  return payload;
}

export function getSampleVat() {
  const payload = {
    service: "VatPulse x402",
    endpoint: "/api/vat/check",
    source: "calibrated-sample",
    checkedAt: "2026-12-19T13:00:00.000Z",
    vat: {
      formattedVat: "IE6388047V",
      countryCode: "IE",
      countryName: "Ireland",
      vatNumber: "6388047V",
      syntaxValid: true,
      viesValid: true,
      viesStatus: "VALID",
      requestDate: "2026-12-19T13:00:00.000Z",
      traderName: "GOOGLE IRELAND LIMITED",
      traderAddress: "3RD FLOOR, GORDON HOUSE, BARROW STREET, DUBLIN 4",
      eurozoneMember: true,
      sepaMember: true,
    },
    billingGuidance: {
      supplierCountry: "DE",
      crossBorderEuB2B: true,
      reverseChargeEligible: true,
      statutoryReference: "EU VAT Directive 2006/112/EC Article 196",
      recommendedTaxRatePct: 0,
    },
  };
  payload.auditReceipt = makeReceipt(payload);
  return payload;
}

export function getSampleIban() {
  const payload = {
    service: "VatPulse x402",
    endpoint: "/api/iban/validate",
    source: "calibrated-sample",
    checkedAt: "2026-12-19T13:00:00.000Z",
    iban: {
      compact: "DE89370400440532013000",
      formatted: "DE89 3704 0044 0532 0130 00",
      countryCode: "DE",
      countryName: "Germany",
      length: 22,
      expectedLength: 22,
      checkDigits: "89",
      bban: "370400440532013000",
      bankCode: "37040044",
      mod97Remainder: 1,
      valid: true,
      sepaReachable: true,
      bic: "COBADEFFXXX",
      bankName: "Commerzbank",
      bankCity: "Berlin",
      bankZip: "10891",
      messages: ["Bank code valid: 37040044"],
    },
  };
  payload.auditReceipt = makeReceipt(payload);
  return payload;
}

export function getSampleCompliance() {
  const payload = {
    service: "VatPulse x402",
    endpoint: "/api/invoice/eu-compliance",
    checkedAt: "2026-12-19T13:00:00.000Z",
    invoice: {
      supplierCountry: "DE",
      supplyType: "b2b_services",
      amount: 1000,
      currency: "USD",
      ecbRatePerEur: 1.052,
      eurEquivalent: 950.57,
      ecbDate: "2026-12-19",
      fxSource: "calibrated-sample",
    },
    compliance: {
      vatTreatment: "reverse_charge_0pct",
      reverseChargeApplied: true,
      statutoryClause: "VAT Reverse Charge (0%) — Article 196 of Council Directive 2006/112/EC; customer accounts for VAT.",
      sepaPayoutReady: true,
      flags: ["NON_EUR_INVOICE_ECB_RATE_ATTACHED"],
      auditReady: true,
    },
    vatCheck: getSampleVat().vat,
    ibanCheck: getSampleIban().iban,
  };
  payload.auditReceipt = makeReceipt(payload);
  return payload;
}
