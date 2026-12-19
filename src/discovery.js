/**
 * Discovery descriptors for VatPulse x402:
 * /.well-known/x402.json, /.well-known/mcp.json, /openapi.json, /llms.txt
 */

import {
  BASE_USDC_ADDRESS,
  CANONICAL_URL,
  DEFAULT_IBAN,
  DEFAULT_SUPPLIER_COUNTRY,
  DEFAULT_VAT,
  GITHUB_REPO_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  PRICING,
  SAMPLE_IBANS,
  SAMPLE_VATS,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import { getSampleCompliance, getSampleIban, getSampleVat } from "./vatEngine.js";

function buildAccept(amountAtomic, description, resourceUrl) {
  return [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      maxTimeoutSeconds: 120,
      extra: {
        name: "USD Coin",
        version: "2",
        resource: resourceUrl,
        description,
      },
    },
  ];
}

export function buildX402Catalog(baseUrl = CANONICAL_URL) {
  const endpoints = [
    {
      method: "GET",
      url: `${baseUrl}/api/vat/check`,
      pricing: "$0.003 USDC (Base)",
      description:
        "Zero-key European Commission VIES live VAT verification, GR->EL alias normalization & reverse-charge eligibility ($0.003 Base USDC)",
      accepts: buildAccept(
        PRICING.vatAtomic,
        "EC VIES live EU VAT verification & reverse-charge check ($0.003 Base USDC)",
        `${baseUrl}/api/vat/check`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/iban/validate`,
      pricing: "$0.002 USDC (Base)",
      description:
        "ISO 13616 IBAN Mod-97 checksum, 44-country BBAN format, SEPA reachability & live BIC bank enrichment ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.ibanAtomic,
        "ISO 13616 IBAN Mod-97, BIC & SEPA reachability validator ($0.002 Base USDC)",
        `${baseUrl}/api/iban/validate`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/invoice/eu-compliance`,
      pricing: "$0.005 USDC (Base)",
      description:
        "EU B2B invoice compliance preflight combining VIES VAT, IBAN/SEPA check, ECB daily EuroFX EUR conversion & statutory clause ($0.005 Base USDC)",
      accepts: buildAccept(
        PRICING.complianceAtomic,
        "EU B2B reverse-charge invoice compliance & ECB EuroFX audit ($0.005 Base USDC)",
        `${baseUrl}/api/invoice/eu-compliance`
      ),
    },
  ];

  return {
    version: "x402/2",
    x402Version: 2,
    service: `${SERVICE_NAME} — EU VIES VAT Reverse-Charge, ISO 13616 IBAN/SEPA & ECB EuroFX Compliance`,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    sampleUrl: `${baseUrl}/api/sample/vat`,
    resources: [
      `${baseUrl}/api/vat/check`,
      `${baseUrl}/api/iban/validate`,
      `${baseUrl}/api/invoice/eu-compliance`,
    ],
    accepts: endpoints[0].accepts,
    endpoints,
    discovery: {
      mcp: `${baseUrl}/mcp`,
      mcpManifest: `${baseUrl}/.well-known/mcp.json`,
      openapi: `${baseUrl}/openapi.json`,
      llms: `${baseUrl}/llms.txt`,
    },
    hub: HUB_URL,
  };
}

export function buildMcpManifest(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_ID,
    displayName: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "Zero-API-key EU VIES VAT reverse-charge verification, ISO 13616 IBAN/BIC/SEPA validation & ECB EuroFX EU invoice compliance API.",
    url: baseUrl,
    remotes: [{ type: "streamable-http", url: `${baseUrl}/mcp` }],
    x402: {
      network: "eip155:8453",
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      endpoints: [
        { path: "/api/vat/check", method: "GET", priceUsd: "0.003", amountAtomic: PRICING.vatAtomic },
        { path: "/api/iban/validate", method: "GET", priceUsd: "0.002", amountAtomic: PRICING.ibanAtomic },
        { path: "/api/invoice/eu-compliance", method: "GET", priceUsd: "0.005", amountAtomic: PRICING.complianceAtomic },
      ],
    },
    repository: GITHUB_REPO_URL,
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  const sampleVat = getSampleVat();
  const sampleIban = getSampleIban();
  const sampleCompliance = getSampleCompliance();
  return {
    openapi: "3.1.0",
    info: {
      title: SERVICE_NAME,
      version: SERVICE_VERSION,
      description:
        "Zero-API-key European Commission VIES VAT verification, ISO 13616 IBAN/SEPA validation & ECB EuroFX EU invoice compliance API.",
      contact: {
        name: "Psyverse",
        url: PAYMENT_PORTAL,
      },
      "x-guidance":
        `1. Test FREE /api/health, /api/sample/vat, /api/sample/iban, /api/sample/compliance, or /mcp first. 2. Paid x402 routes require EIP-3009 USDC on Base (eip155:8453) to ${PAY_TO_ADDRESS} via PAYMENT-SIGNATURE ($0.002-$0.005). 3. Unlock the $19 VatPulse Compliance Kit ZIP via POST /api/verify-tx.`,
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: {
          operationId: "getHealth",
          summary: "Service health and endpoint pricing",
          security: [],
          responses: { "200": { description: "Healthy service status JSON" } },
        },
      },
      "/api/sample/vat": {
        get: {
          operationId: "getSampleVat",
          summary: "Free calibrated EU VIES VAT verification sample",
          security: [],
          responses: { "200": { description: "Sample VAT verification JSON" } },
        },
      },
      "/api/sample/iban": {
        get: {
          operationId: "getSampleIban",
          summary: "Free calibrated ISO 13616 IBAN & BIC validation sample",
          security: [],
          responses: { "200": { description: "Sample IBAN validation JSON" } },
        },
      },
      "/api/sample/compliance": {
        get: {
          operationId: "getSampleCompliance",
          summary: "Free calibrated EU B2B reverse-charge invoice compliance sample",
          security: [],
          responses: { "200": { description: "Sample EU invoice compliance JSON" } },
        },
      },
      "/api/vat/check": {
        get: {
          operationId: "verifyEuVat",
          summary: "Paid EC VIES live EU VAT verification & reverse-charge check ($0.003 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.003", currency: "USD" },
          },
          parameters: [
            { name: "vat", in: "query", schema: { type: "string", default: DEFAULT_VAT } },
            { name: "supplierCountry", in: "query", schema: { type: "string", default: DEFAULT_SUPPLIER_COUNTRY } },
          ],
          responses: {
            "200": { description: "VIES VAT verification JSON", content: { "application/json": { example: sampleVat } } },
            "402": { description: "x402 Payment Required" },
          },
        },
      },
      "/api/iban/validate": {
        get: {
          operationId: "validateIbanSepa",
          summary: "Paid ISO 13616 IBAN Mod-97, BIC & SEPA reachability validator ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.002", currency: "USD" },
          },
          parameters: [
            { name: "iban", in: "query", schema: { type: "string", default: DEFAULT_IBAN } },
          ],
          responses: {
            "200": { description: "IBAN validation and BIC enrichment JSON", content: { "application/json": { example: sampleIban } } },
            "402": { description: "x402 Payment Required" },
          },
        },
      },
      "/api/invoice/eu-compliance": {
        get: {
          operationId: "auditEuInvoiceCompliance",
          summary: "Paid EU B2B invoice compliance & ECB EuroFX audit ($0.005 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.005", currency: "USD" },
          },
          parameters: [
            { name: "supplierCountry", in: "query", schema: { type: "string", default: DEFAULT_SUPPLIER_COUNTRY } },
            { name: "customerVat", in: "query", schema: { type: "string", default: DEFAULT_VAT } },
            { name: "customerIban", in: "query", schema: { type: "string", default: DEFAULT_IBAN } },
            { name: "amount", in: "query", schema: { type: "number", default: 1000 } },
            { name: "currency", in: "query", schema: { type: "string", default: "USD" } },
          ],
          responses: {
            "200": { description: "EU B2B compliance and ECB FX audit", content: { "application/json": { example: sampleCompliance } } },
            "402": { description: "x402 Payment Required" },
          },
        },
      },
      "/mcp": {
        post: {
          operationId: "callMcp",
          summary: "Streamable HTTP MCP endpoint",
          security: [],
          responses: { "200": { description: "JSON-RPC 2.0 MCP response" } },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Zero-API-key European Commission VIES VAT reverse-charge verification, ISO 13616 IBAN/BIC/SEPA validator & ECB EuroFX EU invoice compliance API via x402 Base USDC & MCP.

## Endpoints
- FREE GET ${baseUrl}/api/health
- FREE GET ${baseUrl}/api/sample/vat
- FREE GET ${baseUrl}/api/sample/iban
- FREE GET ${baseUrl}/api/sample/compliance
- FREE GET ${baseUrl}/api/sample-kit (2-file sample ZIP)
- PAID GET|POST ${baseUrl}/api/vat/check ($0.003 Base USDC)
- PAID GET|POST ${baseUrl}/api/iban/validate ($0.002 Base USDC)
- PAID GET|POST ${baseUrl}/api/invoice/eu-compliance ($0.005 Base USDC)
- MCP Streamable HTTP: ${baseUrl}/mcp
- Local stdio MCP: npx -y github:gewenbo01-debug/vatpulse-x402 --stdio

## Self-Hosted Compliance Kit ($19 ZIP)
- Pay $19 USDC/USDT on Base, Arbitrum, Optimism, Polygon, or Ethereum to ${PAY_TO_ADDRESS} (gewenbo.eth)
- Verify tx via POST ${baseUrl}/api/verify-tx -> download 9-file zero-dependency compliance toolkit

## Sample Inputs
- VAT IDs: ${SAMPLE_VATS.map((v) => v.vat).join(", ")}
- IBANs: ${SAMPLE_IBANS.map((i) => i.iban).join(", ")}
`;
}
