/**
 * Core configuration for VatPulse x402
 * (Zero-API-Key EU VIES VAT Reverse-Charge, ISO 13616 IBAN/SEPA & ECB EuroFX EU Invoice Compliance).
 */

export const SERVICE_ID = "vatpulse-x402";
export const SERVICE_NAME = "VatPulse x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://vat.psyverse.fun";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/vatpulse-x402";
export const GLAMA_CONNECTOR_URL =
  "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/vatpulse-x402";
export const GLAMA_BADGE_URL =
  "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/vatpulse-x402/badges/score.svg";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payai.network";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/19";

export const LICENSE_SIGNING_SECRET =
  process.env.VATPULSE_LICENSE_SECRET || "vatpulse-x402-compliance-secret-2026";

export const PRICING = {
  vatAtomic: "3000", // $0.003 USDC on Base
  ibanAtomic: "2000", // $0.002 USDC on Base
  complianceAtomic: "5000", // $0.005 USDC on Base
  kitUsd: 19,
  kitAtomic: 19_000_000,
};

export const VIES_REST_BASE = "https://ec.europa.eu/taxation_customs/vies/rest-api/ms";
export const OPENIBAN_BASE = "https://openiban.com/validate";
export const ECB_DAILY_XML_URL = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml";

export const DEFAULT_VAT = "IE6388047V";
export const DEFAULT_IBAN = "DE89370400440532013000";
export const DEFAULT_SUPPLIER_COUNTRY = "DE";
export const USER_AGENT = "VatPulse/1.0 (https://vat.psyverse.fun)";

export const SAMPLE_VATS = [
  { vat: "IE6388047V", label: "IE6388047V · Google Ireland Limited (Ireland)" },
  { vat: "DE129274202", label: "DE129274202 · SAP SE (Germany)" },
  { vat: "NL806849257B01", label: "NL806849257B01 · Netherlands B2B VAT Example" },
  { vat: "FR40303265045", label: "FR40303265045 · France B2B VAT Example" },
];

export const SAMPLE_IBANS = [
  { iban: "DE89370400440532013000", label: "DE89370400440532013000 · Commerzbank (Germany)" },
  { iban: "GB29NWBK60161331926819", label: "GB29NWBK60161331926819 · NatWest (UK SEPA)" },
  { iban: "NL91ABNA0417164300", label: "NL91ABNA0417164300 · ABN AMRO (Netherlands)" },
  { iban: "FR1420041010050500013M02606", label: "FR1420041010050500013M02606 · La Banque Postale (France)" },
];

export const EVM_PAYMENT_CHAINS = {
  base: {
    name: "Base Mainnet",
    chainId: 8453,
    rpcUrl: "https://mainnet.base.org",
    rpcUrls: ["https://mainnet.base.org", "https://base-rpc.publicnode.com", "https://1rpc.io/base"],
    tokens: { USDC: { address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6 } },
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    name: "Arbitrum One",
    chainId: 42161,
    rpcUrl: "https://arb1.arbitrum.io/rpc",
    rpcUrls: ["https://arb1.arbitrum.io/rpc", "https://arbitrum-one-rpc.publicnode.com", "https://1rpc.io/arb"],
    tokens: {
      USDC: { address: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", decimals: 6 },
      USDT: { address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9", decimals: 6 },
    },
    explorer: "https://arbiscan.io/tx/",
  },
  optimism: {
    name: "Optimism",
    chainId: 10,
    rpcUrl: "https://mainnet.optimism.io",
    rpcUrls: ["https://mainnet.optimism.io", "https://optimism-rpc.publicnode.com", "https://1rpc.io/op"],
    tokens: {
      USDC: { address: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85", decimals: 6 },
      USDT: { address: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58", decimals: 6 },
    },
    explorer: "https://optimistic.etherscan.io/tx/",
  },
  polygon: {
    name: "Polygon PoS",
    chainId: 137,
    rpcUrl: "https://polygon-bor-rpc.publicnode.com",
    rpcUrls: ["https://polygon-bor-rpc.publicnode.com", "https://1rpc.io/matic", "https://polygon-rpc.com"],
    tokens: {
      USDC: { address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", decimals: 6 },
      USDT: { address: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", decimals: 6 },
    },
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    name: "Ethereum Mainnet",
    chainId: 1,
    rpcUrl: "https://ethereum-rpc.publicnode.com",
    rpcUrls: ["https://ethereum-rpc.publicnode.com", "https://1rpc.io/eth", "https://cloudflare-eth.com"],
    tokens: {
      USDC: { address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", decimals: 6 },
      USDT: { address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", decimals: 6 },
    },
    explorer: "https://etherscan.io/tx/",
  },
};

export const VAT_GUIDES = [
  {
    slug: "eu-vies-vat-reverse-charge-api-x402",
    title: "Zero-Key European Commission VIES VAT Verification API ($0.003)",
    description:
      "Validate EU 27 + XI VAT IDs live against the European Commission VIES REST API with reverse-charge eligibility and SHA-256 receipts via x402 & MCP.",
    summary:
      "Commercial VAT validation APIs charge $49-$299/mo or $0.10-$0.20 per call for the exact same European Commission VIES registry. VatPulse validates syntax before billing, normalizes GR/EL Greece aliases, and returns live trader name, address, and EU Directive 2006/112/EC reverse-charge status for $0.003 Base USDC.",
    faqs: [
      {
        q: "Does VatPulse charge for syntactically invalid EU VAT numbers?",
        a: "No. Every EU member state VAT pattern (plus XI Northern Ireland and GR->EL normalization) is validated deterministically before x402 settlement, returning HTTP 400 with zero charge.",
      },
      {
        q: "What does reverseChargeEligible mean for SaaS B2B billing?",
        a: "When the supplier and customer are in different EU member states and VIES returns valid=true, Article 196 of EU VAT Directive 2006/112/EC permits 0% B2B reverse-charge invoicing.",
      },
    ],
  },
  {
    slug: "iso-13616-iban-bic-sepa-validation-api",
    title: "ISO 13616 IBAN Mod-97, BIC & 36-Country SEPA Validation API ($0.002)",
    description:
      "Verify IBAN Mod-97 checksums, country BBAN lengths, bank codes, live BIC enrichment & SEPA reachability before initiating B2B payouts.",
    summary:
      "Failed SEPA wire transfers and invalid vendor IBANs trigger $15-$35 bank return fees. VatPulse performs deterministic ISO 7064 Mod-97 checksums across 40+ IBAN countries, enriches bank names and BICs via OpenIBAN, and confirms SEPA / Eurozone reachability for $0.002/call.",
    faqs: [
      {
        q: "Does IBAN validation work even if an external bank lookup API times out?",
        a: "Yes. ISO 13616 BBAN length, format regex, ISO 7064 Mod-97 checksum, bank code extraction, and 36-country SEPA eligibility run 100% deterministically in-process.",
      },
      {
        q: "How much cheaper is VatPulse than legacy PayAPI IBAN validators?",
        a: "Legacy x402 IBAN endpoints charge $0.10/call. VatPulse charges $0.002 Base USDC per validated IBAN—98% lower cost.",
      },
    ],
  },
  {
    slug: "ecb-eurofx-eu-b2b-invoice-compliance-api",
    title: "ECB EuroFX & EU B2B Cross-Border Invoice Compliance Audit API ($0.005)",
    description:
      "Combine live EC VIES VAT checks, IBAN/SEPA payout readiness & ECB daily official FX rates for compliant Stripe/Paddle/SaaS invoicing.",
    summary:
      "EU VAT Directive Article 91 requires non-EUR invoices to state VAT amounts using an official reference rate such as the European Central Bank daily EuroFX rate. VatPulse joins VIES VAT verification, IBAN SEPA validation, and live ECB daily XML rates in one $0.005 compliance payload.",
    faqs: [
      {
        q: "Why does EU B2B invoicing require ECB reference rates on USD invoices?",
        a: "Under EU VAT Directive Article 91, VAT conversion to the member state currency must use the latest ECB reference rate or published bank rate.",
      },
      {
        q: "Does /api/invoice/eu-compliance generate ready-to-print invoice wording?",
        a: "Yes. Every response includes statutory reverse-charge or domestic VAT clauses plus a SHA-256 auditReceipt for bookkeeping.",
      },
    ],
  },
  {
    slug: "stripe-paddle-eu-vat-iban-mcp-server",
    title: "Connect Finance & Billing Agents to VIES VAT & IBAN via Streamable HTTP MCP",
    description:
      "Attach Claude Desktop, Cursor, or OpenClaw directly to EU VIES VAT, IBAN Mod-97 & ECB EuroFX tools via remote Streamable HTTP or local stdio MCP.",
    summary:
      "Billing bots, ERP assistants, and CFO agents use VatPulse's 6 read-only MCP tools to verify customer VAT IDs, screen vendor IBANs before SEPA payouts, and audit cross-border invoices without any API keys.",
    faqs: [
      {
        q: "Can I run VatPulse locally via npx without remote hosting?",
        a: "Yes. Run npx -y github:gewenbo01-debug/vatpulse-x402 --stdio for local MCP or --vat IE6388047V / --iban DE89370400440532013000 directly in your terminal.",
      },
      {
        q: "Do the MCP tools declare strict read-only annotations?",
        a: "Yes. All 6 tools declare readOnlyHint: true, destructiveHint: false, idempotentHint: true, and additionalProperties: false.",
      },
    ],
  },
  {
    slug: "self-host-eu-vat-iban-compliance-kit",
    title: "Self-Host Zero-Dependency EU VIES VAT & IBAN Validator Kit ($19 ZIP)",
    description:
      "Drop-in Node.js compliance package with EC VIES REST client, ISO 13616 Mod-97 validator, ECB EuroFX parser & webhook guard.",
    summary:
      "High-volume SaaS checkouts and ERP pipelines can self-host the complete VatPulse compliance engine (9 zero-dependency Node.js files) with a one-time $19 USDC/USDT or PayPal unlock via POST /api/verify-tx.",
    faqs: [
      {
        q: "Which blockchains unlock the $19 VatPulse Compliance Kit?",
        a: "Send $19 USDC or USDT on Base, Arbitrum, Optimism, Polygon, or Ethereum Mainnet to 0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C (gewenbo.eth), or pay via PayPal / WeChat / Alipay.",
      },
      {
        q: "Are there any external npm dependencies in the self-hosted kit?",
        a: "Zero external npm dependencies. Everything uses native Node.js 20 fetch and node:crypto.",
      },
    ],
  },
];
