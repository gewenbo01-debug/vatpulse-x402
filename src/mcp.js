/**
 * Streamable HTTP & stdio MCP Server for VatPulse x402.
 */

import {
  CANONICAL_URL,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import {
  getSampleCompliance,
  getSampleIban,
  getSampleVat,
  runEuInvoiceCompliance,
  runIbanValidation,
  runVatCheck,
  validateComplianceParams,
  validateIbanParams,
  validateVatParams,
} from "./vatEngine.js";
import { buildPaymentRequiredBody, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "verify_eu_vat",
    description:
      "Validate EU 27 + XI VAT IDs live against the European Commission VIES REST API with GR->EL alias normalization and reverse-charge eligibility (or pass sample=true).",
    annotations: {
      title: "EC VIES EU VAT Check",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        vat: { type: "string", minLength: 4, maxLength: 18, description: "EU VAT ID e.g. IE6388047V or DE129274202" },
        supplierCountry: { type: "string", minLength: 2, maxLength: 2, description: "Supplier 2-letter ISO country code (default DE)" },
        sample: { type: "boolean", description: "Return calibrated offline sample without network calls" },
      },
      required: ["vat"],
    },
  },
  {
    name: "validate_iban_sepa",
    description:
      "Validate IBAN via ISO 7064 Mod-97 checksum, 44-country BBAN lengths, 36-country SEPA reachability, bank code & live OpenIBAN BIC lookup (or pass sample=true).",
    annotations: {
      title: "ISO 13616 IBAN & SEPA Validator",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        iban: { type: "string", minLength: 15, maxLength: 34, description: "IBAN e.g. DE89370400440532013000" },
        sample: { type: "boolean", description: "Return calibrated offline sample without network calls" },
      },
      required: ["iban"],
    },
  },
  {
    name: "audit_eu_invoice_compliance",
    description:
      "Combine live EC VIES VAT verification, IBAN/SEPA check & ECB daily EuroFX EUR conversion to generate EU B2B reverse-charge compliance clauses (or pass sample=true).",
    annotations: {
      title: "EU B2B Invoice Compliance Audit",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        supplierCountry: { type: "string", minLength: 2, maxLength: 2, description: "Supplier 2-letter ISO country code (default DE)" },
        customerVat: { type: "string", minLength: 4, maxLength: 18, description: "Optional customer EU VAT ID" },
        customerIban: { type: "string", minLength: 15, maxLength: 34, description: "Optional customer/vendor IBAN" },
        amount: { type: "number", minimum: 0.01, description: "Invoice amount (default 100)" },
        currency: { type: "string", minLength: 3, maxLength: 3, description: "3-letter ISO currency code (default USD)" },
        supplyType: { type: "string", enum: ["b2b_services", "saas", "goods"], description: "Supply classification" },
        sample: { type: "boolean", description: "Return calibrated offline sample without network calls" },
      },
    },
  },
  {
    name: "get_vatpulse_health",
    description: "Check VatPulse x402 service health, upstream VIES/OpenIBAN/ECB endpoints & pricing metadata.",
    annotations: {
      title: "VatPulse Service Health",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
  {
    name: "preview_compliance_sample",
    description: "Return deterministic offline samples for EU VIES VAT check, IBAN/SEPA validation, or EU invoice compliance.",
    annotations: {
      title: "VatPulse Sample Preview",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        mode: { type: "string", enum: ["vat", "iban", "compliance"], description: "Sample dataset to return" },
      },
    },
  },
  {
    name: "get_vatpulse_pricing",
    description: "Return Base USDC x402 per-call pricing and $19 5-chain self-hosted VatPulse Compliance Kit details.",
    annotations: {
      title: "VatPulse Pricing & Kit Info",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
];

export const MCP_TOOLS = TOOL_LIST;

function jsonContent(obj) {
  return { content: [{ type: "text", text: JSON.stringify(obj, null, 2) }] };
}

export async function handleMcpRequest(rpc, { baseUrl = CANONICAL_URL, headers = {} } = {}) {
  if (!rpc || typeof rpc !== "object") {
    return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid JSON-RPC request" } };
  }
  const { id, method, params } = rpc;
  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return null;
  }

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2025-03-26",
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: SERVICE_ID, title: SERVICE_NAME, version: SERVICE_VERSION },
      },
    };
  }

  if (method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: TOOL_LIST } };
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};

    if (toolName === "get_vatpulse_health") {
      return {
        jsonrpc: "2.0",
        id,
        result: jsonContent({
          ok: true,
          service: SERVICE_ID,
          canonicalUrl: CANONICAL_URL,
          upstreams: ["EC VIES REST API", "ISO 13616 Mod-97 + OpenIBAN", "ECB EuroFX Daily XML"],
          tools: TOOL_LIST.length,
        }),
      };
    }

    if (toolName === "get_vatpulse_pricing") {
      return {
        jsonrpc: "2.0",
        id,
        result: jsonContent({
          x402Endpoints: [
            { path: "/api/vat/check", usd: 0.003 },
            { path: "/api/iban/validate", usd: 0.002 },
            { path: "/api/invoice/eu-compliance", usd: 0.005 },
          ],
          selfHostedKitUsd: PRICING.kitUsd,
          checkoutUrl: `${CANONICAL_URL}/#kit`,
        }),
      };
    }

    if (toolName === "preview_compliance_sample") {
      const m = args.mode || "vat";
      const data =
        m === "iban" ? getSampleIban() : m === "compliance" ? getSampleCompliance() : getSampleVat();
      return { jsonrpc: "2.0", id, result: jsonContent(data) };
    }

    const paymentHeader = extractPaymentHeader(headers);

    if (toolName === "verify_eu_vat") {
      const chk = validateVatParams(args);
      if (!chk.ok) {
        return { jsonrpc: "2.0", id, result: { isError: true, ...jsonContent({ error: chk.error }) } };
      }
      if (args.sample) {
        return { jsonrpc: "2.0", id, result: jsonContent(getSampleVat()) };
      }
      if (paymentHeader) {
        const settled = await verifyAndSettleX402({
          paymentPayload: paymentHeader,
          amountAtomic: PRICING.vatAtomic,
          resourceUrl: `${baseUrl}/api/vat/check`,
          description: "EC VIES live EU VAT verification",
        });
        if (!settled.ok) {
          return {
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              ...jsonContent({
                error: "Payment verification failed",
                reason: settled.reason,
                x402: buildPaymentRequiredBody({
                  amountAtomic: PRICING.vatAtomic,
                  resourceUrl: `${baseUrl}/api/vat/check`,
                  description: "EC VIES live EU VAT verification",
                }),
              }),
            },
          };
        }
      }
      const data = await runVatCheck(args);
      return { jsonrpc: "2.0", id, result: jsonContent(data) };
    }

    if (toolName === "validate_iban_sepa") {
      const chk = validateIbanParams(args);
      if (!chk.ok) {
        return { jsonrpc: "2.0", id, result: { isError: true, ...jsonContent({ error: chk.error }) } };
      }
      if (args.sample) {
        return { jsonrpc: "2.0", id, result: jsonContent(getSampleIban()) };
      }
      if (paymentHeader) {
        const settled = await verifyAndSettleX402({
          paymentPayload: paymentHeader,
          amountAtomic: PRICING.ibanAtomic,
          resourceUrl: `${baseUrl}/api/iban/validate`,
          description: "ISO 13616 IBAN Mod-97 & BIC validation",
        });
        if (!settled.ok) {
          return {
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              ...jsonContent({ error: "Payment verification failed", reason: settled.reason }),
            },
          };
        }
      }
      const data = await runIbanValidation(args);
      return { jsonrpc: "2.0", id, result: jsonContent(data) };
    }

    if (toolName === "audit_eu_invoice_compliance") {
      const chk = validateComplianceParams(args);
      if (!chk.ok) {
        return { jsonrpc: "2.0", id, result: { isError: true, ...jsonContent({ error: chk.error }) } };
      }
      if (args.sample) {
        return { jsonrpc: "2.0", id, result: jsonContent(getSampleCompliance()) };
      }
      if (paymentHeader) {
        const settled = await verifyAndSettleX402({
          paymentPayload: paymentHeader,
          amountAtomic: PRICING.complianceAtomic,
          resourceUrl: `${baseUrl}/api/invoice/eu-compliance`,
          description: "EU B2B reverse-charge invoice compliance & ECB FX audit",
        });
        if (!settled.ok) {
          return {
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              ...jsonContent({ error: "Payment verification failed", reason: settled.reason }),
            },
          };
        }
      }
      const data = await runEuInvoiceCompliance(args);
      return { jsonrpc: "2.0", id, result: jsonContent(data) };
    }

    return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${toolName}` } };
  }

  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}
