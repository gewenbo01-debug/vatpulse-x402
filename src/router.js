/**
 * Shared HTTP router for Aliyun FC Gateway, Vercel Serverless (api/index.js), and local Node server (server.js).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  CANONICAL_URL,
  DEFAULT_IBAN,
  DEFAULT_SUPPLIER_COUNTRY,
  DEFAULT_VAT,
  PAY_TO_ADDRESS,
  PRICING,
  SAMPLE_IBANS,
  SAMPLE_VATS,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
  VAT_GUIDES,
} from "./config.js";
import { buildLlmsTxt, buildMcpManifest, buildOpenApiSpec, buildX402Catalog } from "./discovery.js";
import { MCP_TOOLS, handleMcpRequest } from "./mcp.js";
import { renderBadgeSvg, renderGuidePage, renderHomePage, renderReportPage } from "./pages.js";
import {
  buildSampleZipBuffer,
  buildZipBuffer,
  getKitManifest,
  verifyKitToken,
  verifyOnChainStablecoinOrder,
} from "./txVerifier.js";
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
import {
  buildCompactPaymentHeader,
  buildPaymentRequiredBody,
  encodeBase64Json,
  extractPaymentHeader,
  verifyAndSettleX402,
} from "./x402.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "..", "public");

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, HEAD, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, PAYMENT-SIGNATURE, X-PAYMENT, Authorization",
    "Access-Control-Expose-Headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE",
    ...extra,
  };
}

function sendRaw(req, res, statusCode, body, headers = {}) {
  res.writeHead(statusCode, corsHeaders(headers));
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  res.end(body);
}

function sendJson(req, res, statusCode, data, extraHeaders = {}) {
  sendRaw(req, res, statusCode, JSON.stringify(data, null, 2), {
    "Content-Type": "application/json; charset=utf-8",
    ...extraHeaders,
  });
}

function sendHtml(req, res, statusCode, html) {
  sendRaw(req, res, statusCode, html, {
    "Content-Type": "text/html; charset=utf-8",
  });
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function getBaseUrl(req) {
  const host = req.headers["x-forwarded-host"] || req.headers.host || "";
  if (host.includes("vat.psyverse.fun")) return CANONICAL_URL;
  if (!host) return CANONICAL_URL;
  const proto =
    req.headers["x-forwarded-proto"] ||
    (host.startsWith("127.0.0.1") || host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

async function handlePaidX402Route({
  req,
  res,
  baseUrl,
  amountAtomic,
  description,
  bazaarMeta,
  validateInput,
  runner,
}) {
  const resourceUrl = `${baseUrl}${new URL(req.url, baseUrl).pathname}`;
  const paymentPayload = extractPaymentHeader(req.headers);

  if (!paymentPayload) {
    const body = buildPaymentRequiredBody({ amountAtomic, resourceUrl, description, bazaarMeta });
    const encoded = encodeBase64Json(body);
    return sendJson(req, res, 402, body, {
      "PAYMENT-REQUIRED":
        encoded.length <= 8192 ? encoded : buildCompactPaymentHeader({ amountAtomic, resourceUrl, description }),
    });
  }

  const inputError = validateInput ? validateInput() : null;
  if (inputError) {
    return sendJson(req, res, 400, { error: inputError });
  }

  let settled;
  try {
    settled = await verifyAndSettleX402({
      paymentPayload,
      amountAtomic,
      resourceUrl,
      description,
    });
  } catch (err) {
    return sendJson(req, res, 400, { error: err?.message || "Invalid request parameters" });
  }

  if (!settled.ok) {
    const body = {
      ...buildPaymentRequiredBody({ amountAtomic, resourceUrl, description, bazaarMeta }),
      verificationFailedReason: settled.reason,
    };
    const encoded = encodeBase64Json(body);
    return sendJson(req, res, 402, body, {
      "PAYMENT-REQUIRED":
        encoded.length <= 8192 ? encoded : buildCompactPaymentHeader({ amountAtomic, resourceUrl, description }),
    });
  }

  const result = await runner();
  const receiptHeader = encodeBase64Json({
    success: true,
    payer: settled.payer,
    settlement: settled.settlement,
  });

  return sendJson(
    req,
    res,
    200,
    { ...result, x402_settlement: settled.settlement },
    { "PAYMENT-RESPONSE": receiptHeader, "X-PAYMENT-RESPONSE": receiptHeader }
  );
}

export async function routeRequest(req, res) {
  if (req.method === "OPTIONS") {
    res.writeHead(204, corsHeaders());
    res.end();
    return;
  }

  const baseUrl = getBaseUrl(req);
  const parsedUrl = new URL(req.url, baseUrl);
  const pathname = parsedUrl.pathname;

  try {
    if (pathname === "/" && (req.method === "GET" || req.method === "HEAD")) {
      return sendHtml(req, res, 200, renderHomePage(baseUrl));
    }

    if (pathname.startsWith("/guides/") && (req.method === "GET" || req.method === "HEAD")) {
      const slug = pathname.replace("/guides/", "").replace(/\/$/, "");
      const guide = VAT_GUIDES.find((g) => g.slug === slug);
      if (!guide) return sendJson(req, res, 404, { error: "Guide not found" });
      return sendHtml(req, res, 200, renderGuidePage(guide, baseUrl));
    }

    if (pathname === "/report" && (req.method === "GET" || req.method === "HEAD")) {
      const mode = parsedUrl.searchParams.get("mode") || "vat";
      const sample =
        mode === "iban" ? getSampleIban() : mode === "compliance" ? getSampleCompliance() : getSampleVat();
      return sendHtml(req, res, 200, renderReportPage(sample, baseUrl));
    }

    if (pathname === "/badge.svg" && (req.method === "GET" || req.method === "HEAD")) {
      const status = parsedUrl.searchParams.get("status") || "EU VAT + IBAN x402";
      return sendRaw(req, res, 200, renderBadgeSvg("VatPulse", status), {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      });
    }

    if ((pathname === "/icon.svg" || pathname === "/favicon.ico") && (req.method === "GET" || req.method === "HEAD")) {
      const svgPath = path.join(PUBLIC_DIR, "icon.svg");
      const content = fs.existsSync(svgPath) ? fs.readFileSync(svgPath) : "<svg xmlns='http://www.w3.org/2000/svg'/>";
      return sendRaw(req, res, 200, content, { "Content-Type": "image/svg+xml; charset=utf-8" });
    }

    if (pathname === "/og.png" && (req.method === "GET" || req.method === "HEAD")) {
      const ogPath = path.join(PUBLIC_DIR, "og.png");
      if (!fs.existsSync(ogPath)) return sendJson(req, res, 404, { error: "og.png not generated yet" });
      return sendRaw(req, res, 200, fs.readFileSync(ogPath), {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=3600",
      });
    }

    if (pathname === "/logo-400.png" && (req.method === "GET" || req.method === "HEAD")) {
      const logoPath = path.join(PUBLIC_DIR, "logo-400.png");
      if (!fs.existsSync(logoPath)) return sendJson(req, res, 404, { error: "logo-400.png not generated yet" });
      return sendRaw(req, res, 200, fs.readFileSync(logoPath), {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=3600",
      });
    }

    if (pathname === "/robots.txt" && (req.method === "GET" || req.method === "HEAD")) {
      return sendRaw(req, res, 200, `User-agent: *\nAllow: /\nSitemap: ${baseUrl}/sitemap.xml\n`, {
        "Content-Type": "text/plain; charset=utf-8",
      });
    }

    if (pathname === "/sitemap.xml" && (req.method === "GET" || req.method === "HEAD")) {
      const urls = [`${baseUrl}/`, `${baseUrl}/report`, ...VAT_GUIDES.map((g) => `${baseUrl}/guides/${g.slug}`)];
      const xml =
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n") +
        `\n</urlset>\n`;
      return sendRaw(req, res, 200, xml, { "Content-Type": "application/xml; charset=utf-8" });
    }

    if (pathname === "/llms.txt" && (req.method === "GET" || req.method === "HEAD")) {
      return sendRaw(req, res, 200, buildLlmsTxt(baseUrl), { "Content-Type": "text/plain; charset=utf-8" });
    }

    if (
      (pathname === "/.well-known/x402" || pathname === "/.well-known/x402.json") &&
      (req.method === "GET" || req.method === "HEAD")
    ) {
      return sendJson(req, res, 200, buildX402Catalog(baseUrl));
    }

    if (pathname === "/.well-known/mcp.json" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, buildMcpManifest(baseUrl));
    }

    if (pathname === "/openapi.json" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, buildOpenApiSpec(baseUrl));
    }

    if (pathname === "/api/health" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, {
        ok: true,
        service: SERVICE_ID,
        name: SERVICE_NAME,
        version: SERVICE_VERSION,
        canonicalUrl: baseUrl,
        payTo: PAY_TO_ADDRESS,
        network: "eip155:8453",
        mcpTools: MCP_TOOLS.length,
        sampleVats: SAMPLE_VATS.length,
        sampleIbans: SAMPLE_IBANS.length,
        paidEndpoints: [
          { path: "/api/vat/check", usd: 0.003 },
          { path: "/api/iban/validate", usd: 0.002 },
          { path: "/api/invoice/eu-compliance", usd: 0.005 },
        ],
      });
    }

    if (pathname === "/api/sample/vat" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, getSampleVat());
    }
    if (pathname === "/api/sample/iban" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, getSampleIban());
    }
    if (pathname === "/api/sample/compliance" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, getSampleCompliance());
    }

    if (pathname === "/api/kit-manifest" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, getKitManifest());
    }

    if (pathname === "/api/sample-kit" && (req.method === "GET" || req.method === "HEAD")) {
      const zip = buildSampleZipBuffer();
      return sendRaw(req, res, 200, zip, {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="vatpulse-sample-kit.zip"',
      });
    }

    if (pathname === "/api/preview" && req.method === "POST") {
      const body = await readJsonBody(req);
      const mode = body.mode || "vat";
      if (mode === "iban") {
        const chk = validateIbanParams(body);
        if (!chk.ok) return sendJson(req, res, 400, { error: chk.error });
        return sendJson(req, res, 200, await runIbanValidation(body));
      }
      if (mode === "compliance") {
        const chk = validateComplianceParams(body);
        if (!chk.ok) return sendJson(req, res, 400, { error: chk.error });
        return sendJson(req, res, 200, await runEuInvoiceCompliance(body));
      }
      const chk = validateVatParams(body);
      if (!chk.ok) return sendJson(req, res, 400, { error: chk.error });
      return sendJson(req, res, 200, await runVatCheck(body));
    }

    if (pathname === "/api/verify-tx" && req.method === "POST") {
      const body = await readJsonBody(req);
      const result = await verifyOnChainStablecoinOrder({ chain: body.chain, txHash: body.txHash });
      return sendJson(req, res, result.status || 200, result);
    }

    if (pathname === "/api/download-kit" && (req.method === "GET" || req.method === "HEAD")) {
      const token = parsedUrl.searchParams.get("token") || "";
      const verified = verifyKitToken(token);
      if (!verified.valid) return sendJson(req, res, 403, { error: verified.reason });
      const zip = buildZipBuffer();
      return sendRaw(req, res, 200, zip, {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="vatpulse-compliance-kit-v1.0.zip"',
      });
    }

    // Paid x402 route 1: /api/vat/check ($0.003 Base USDC)
    if (pathname === "/api/vat/check" && (req.method === "GET" || req.method === "POST" || req.method === "HEAD")) {
      const params =
        req.method === "POST"
          ? await readJsonBody(req)
          : {
              vat: parsedUrl.searchParams.get("vat") ?? DEFAULT_VAT,
              supplierCountry: parsedUrl.searchParams.get("supplierCountry") || DEFAULT_SUPPLIER_COUNTRY,
            };
      return handlePaidX402Route({
        req,
        res,
        baseUrl,
        amountAtomic: PRICING.vatAtomic,
        description:
          "Zero-key European Commission VIES live EU VAT verification & reverse-charge check ($0.003 Base USDC)",
        bazaarMeta: {
          method: req.method === "POST" ? "POST" : "GET",
          queryParams: { vat: DEFAULT_VAT, supplierCountry: DEFAULT_SUPPLIER_COUNTRY },
          bodyParams: { vat: DEFAULT_VAT, supplierCountry: DEFAULT_SUPPLIER_COUNTRY },
          outputExample: getSampleVat(),
        },
        validateInput: () => {
          const chk = validateVatParams(params);
          return chk.ok ? null : chk.error;
        },
        runner: () => runVatCheck(params),
      });
    }

    // Paid x402 route 2: /api/iban/validate ($0.002 Base USDC)
    if (pathname === "/api/iban/validate" && (req.method === "GET" || req.method === "POST" || req.method === "HEAD")) {
      const params =
        req.method === "POST"
          ? await readJsonBody(req)
          : {
              iban: parsedUrl.searchParams.get("iban") ?? DEFAULT_IBAN,
            };
      return handlePaidX402Route({
        req,
        res,
        baseUrl,
        amountAtomic: PRICING.ibanAtomic,
        description:
          "ISO 13616 IBAN Mod-97 checksum, 44-country BBAN format, 36-country SEPA & live BIC validator ($0.002 Base USDC)",
        bazaarMeta: {
          method: req.method === "POST" ? "POST" : "GET",
          queryParams: { iban: DEFAULT_IBAN },
          bodyParams: { iban: DEFAULT_IBAN },
          outputExample: getSampleIban(),
        },
        validateInput: () => {
          const chk = validateIbanParams(params);
          return chk.ok ? null : chk.error;
        },
        runner: () => runIbanValidation(params),
      });
    }

    // Paid x402 route 3: /api/invoice/eu-compliance ($0.005 Base USDC)
    if (
      pathname === "/api/invoice/eu-compliance" &&
      (req.method === "GET" || req.method === "POST" || req.method === "HEAD")
    ) {
      const params =
        req.method === "POST"
          ? await readJsonBody(req)
          : {
              supplierCountry: parsedUrl.searchParams.get("supplierCountry") || DEFAULT_SUPPLIER_COUNTRY,
              customerVat: parsedUrl.searchParams.get("customerVat") ?? DEFAULT_VAT,
              customerIban: parsedUrl.searchParams.get("customerIban") ?? DEFAULT_IBAN,
              amount: parsedUrl.searchParams.get("amount") ? Number(parsedUrl.searchParams.get("amount")) : 1000,
              currency: parsedUrl.searchParams.get("currency") || "USD",
              supplyType: parsedUrl.searchParams.get("supplyType") || "b2b_services",
            };
      return handlePaidX402Route({
        req,
        res,
        baseUrl,
        amountAtomic: PRICING.complianceAtomic,
        description:
          "Combined EU VIES VAT, IBAN/SEPA & ECB daily EuroFX B2B invoice compliance preflight ($0.005 Base USDC)",
        bazaarMeta: {
          method: req.method === "POST" ? "POST" : "GET",
          queryParams: {
            supplierCountry: DEFAULT_SUPPLIER_COUNTRY,
            customerVat: DEFAULT_VAT,
            customerIban: DEFAULT_IBAN,
            amount: "1000",
            currency: "USD",
          },
          bodyParams: {
            supplierCountry: DEFAULT_SUPPLIER_COUNTRY,
            customerVat: DEFAULT_VAT,
            customerIban: DEFAULT_IBAN,
            amount: 1000,
            currency: "USD",
          },
          outputExample: getSampleCompliance(),
        },
        validateInput: () => {
          const chk = validateComplianceParams(params);
          return chk.ok ? null : chk.error;
        },
        runner: () => runEuInvoiceCompliance(params),
      });
    }

    if (pathname === "/mcp" && req.method === "POST") {
      const rpc = await readJsonBody(req);
      const reply = await handleMcpRequest(rpc, { baseUrl, headers: req.headers });
      if (reply === null) {
        res.writeHead(202, corsHeaders());
        res.end();
        return;
      }
      return sendJson(req, res, 200, reply);
    }

    if (pathname === "/mcp" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, {
        service: SERVICE_ID,
        name: SERVICE_NAME,
        transport: "streamable-http",
        endpoint: `${baseUrl}/mcp`,
        tools: MCP_TOOLS.map((t) => ({ name: t.name, description: t.description })),
      });
    }

    return sendJson(req, res, 404, { error: "Not found", path: pathname });
  } catch (err) {
    return sendJson(req, res, 500, { error: err?.message || "Internal server error" });
  }
}
