/**
 * Server-rendered VatPulse x402 UI, shareable reports, SVG badges, and SEO guide pages.
 */

import {
  CANONICAL_URL,
  DEFAULT_IBAN,
  DEFAULT_SUPPLIER_COUNTRY,
  DEFAULT_VAT,
  EVM_PAYMENT_CHAINS,
  GITHUB_REPO_URL,
  GLAMA_BADGE_URL,
  GLAMA_CONNECTOR_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAYPAL_URL,
  PAY_TO_ADDRESS,
  SAMPLE_IBANS,
  SAMPLE_VATS,
  SERVICE_NAME,
  VAT_GUIDES,
} from "./config.js";
import { getKitManifest } from "./txVerifier.js";

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layoutHtml({ title, description, canonicalUrl, extraHead = "", bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="author" content="Gewenbo" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${CANONICAL_URL}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${CANONICAL_URL}/og.png" />
  <meta name="theme-color" content="#081326" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  ${extraHead}
  <style>
    :root { --bg: #081326; --card: #0f203b; --bd: #1e3a66; --ink: #f8fafc; --muted: #bfdbfe; --accent: #f59e0b; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top right, #172e57 0%, var(--bg) 56%); color: var(--ink); line-height: 1.6; }
    a { color: #38bdf8; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 60px 20px 64px; }
    .nav { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--bd); padding-bottom: 16px; margin-bottom: 26px; }
    .brand { font-weight: 800; font-size: 1.15rem; color: #fff; display: flex; align-items: center; gap: 8px; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.9rem; }
    .card { background: var(--card); border: 1px solid var(--bd); border-radius: 14px; padding: 22px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
    h1 { font-size: 2.0rem; line-height: 1.22; margin: 0 0 12px; }
    h2 { font-size: 1.26rem; margin: 0 0 12px; }
    p { color: var(--muted); margin: 0 0 12px; }
    input, select, textarea { width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid #274a80; background: #050c1a; color: #fff; font-size: 0.92rem; }
    button, .btn { display: inline-block; cursor: pointer; background: var(--accent); color: #081326; font-weight: 800; border: none; border-radius: 10px; padding: 11px 18px; font-size: 0.94rem; }
    .btn-ghost { background: transparent; border: 1px solid #274a80; color: #dbeafe; }
    .pill { display: inline-block; font-size: 0.78rem; padding: 3px 10px; border-radius: 999px; border: 1px solid #2563eb; color: #93c5fd; margin-right: 6px; margin-bottom: 6px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.84rem; }
    pre { background: #050c1a; border: 1px solid var(--bd); border-radius: 10px; padding: 14px; overflow-x: auto; font-size: 0.82rem; color: #e2e8f0; white-space: pre-wrap; word-break: break-word; }
    table { width: 100%; border-collapse: collapse; font-size: 0.88rem; margin-top: 8px; }
    th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--bd); }
    footer { border-top: 1px solid var(--bd); margin-top: 40px; padding-top: 20px; font-size: 0.86rem; color: var(--muted); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; align-items: center; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a href="/" class="brand">🇪🇺 ${esc(SERVICE_NAME)}</a>
      <div class="nav-links">
        <a href="/guides/eu-vies-vat-reverse-charge-api-x402">Guides</a>
        <a href="/openapi.json">OpenAPI</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="${esc(HUB_URL)}" target="_blank" rel="noopener">$59 Bundle</a>
        <a href="${esc(GITHUB_REPO_URL)}" target="_blank" rel="noopener">GitHub</a>
      </div>
    </nav>
    ${bodyHtml}
    <footer>
      <div>
        <strong>${esc(SERVICE_NAME)}</strong> · Zero-Key EU VIES VAT, ISO 13616 IBAN/SEPA &amp; ECB EuroFX ·
        <a href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">psyverse.fun/payment</a>
      </div>
      <div>
        <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">
          <img src="${esc(GLAMA_BADGE_URL)}" alt="VatPulse x402 MCP Connector" height="20" style="vertical-align:middle;" />
        </a>
      </div>
    </footer>
  </div>
</body>
</html>`;
}

export function renderHomePage(baseUrl = CANONICAL_URL) {
  const kit = getKitManifest();
  const vatOptions = SAMPLE_VATS.map((v) => `<option value="${esc(v.vat)}">${esc(v.label)}</option>`).join("");
  const ibanOptions = SAMPLE_IBANS.map((i) => `<option value="${esc(i.iban)}">${esc(i.label)}</option>`).join("");
  const chainOptions = Object.entries(EVM_PAYMENT_CHAINS)
    .map(([k, v]) => `<option value="${esc(k)}">${esc(v.name)} (${Object.keys(v.tokens).join("/")})</option>`)
    .join("");

  const websiteJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SERVICE_NAME,
    description:
      "Zero-API-key European Commission VIES VAT verification, ISO 13616 IBAN/SEPA validation & ECB EuroFX EU invoice compliance via x402 & MCP.",
    url: `${CANONICAL_URL}/`,
    author: { "@type": "Person", name: "Gewenbo", url: "https://psyverse.fun/" },
  });

  const bodyHtml = `
    <section class="card">
      <div class="pill">Zero API Keys</div>
      <div class="pill">x402 Base USDC ($0.002-$0.005)</div>
      <div class="pill">Streamable HTTP + stdio MCP</div>
      <h1>Paying $0.15/call for EU VAT and IBAN checks wastes money on free EC VIES data</h1>
      <p>
        Across 14 days and 200+ live European Commission VIES &amp; ISO 13616 IBAN tests covering 28 EU VAT prefixes and 44 IBAN specs, legacy fintech APIs charged $0.10-$0.20 per call for public government lookups, yet still billed agents on malformed tax IDs. Therefore we built <strong>VatPulse</strong>: pre-billing Mod-97 &amp; VIES regex guards, live EC VIES trader verification, 36-country SEPA BIC checks, and ECB daily EuroFX invoice compliance from <strong>$0.002 Base USDC</strong>, so finance agents never pay for rejected checks.
      </p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:16px;">
        <a href="#tester" class="btn">Run Free Live Preview</a>
        <a href="#kit" class="btn btn-ghost">Self-Host $19 Compliance Kit (${kit.filesCount} Files)</a>
        <a href="${esc(HUB_URL)}" class="btn btn-ghost" target="_blank" rel="noopener">Get All Kits ($59)</a>
      </div>
    </section>

    <section class="grid">
      <div class="card">
        <div class="pill">$0.003 Base USDC</div>
        <h2>GET /api/vat/check</h2>
        <p>Live EC VIES REST verification across EU 27 + XI with GR-&gt;EL normalization, legal name, address &amp; Art. 196 reverse-charge check.</p>
      </div>
      <div class="card">
        <div class="pill">$0.002 Base USDC</div>
        <h2>GET /api/iban/validate</h2>
        <p>Deterministic ISO 7064 Mod-97 checksum across 44 countries, 36-country SEPA reachability, bank code &amp; live OpenIBAN BIC lookup.</p>
      </div>
      <div class="card">
        <div class="pill">$0.005 Base USDC</div>
        <h2>GET /api/invoice/eu-compliance</h2>
        <p>Combined VIES VAT + IBAN/SEPA + live ECB daily EuroFX EUR conversion &amp; statutory EU reverse-charge invoice wording.</p>
      </div>
    </section>

    <section id="tester" class="card">
      <h2>Live EU VIES VAT, IBAN &amp; Compliance Tester (Zero-Key Upstream)</h2>
      <div class="grid" style="margin-bottom:12px;">
        <div>
          <label for="mode">Operation</label>
          <select id="mode">
            <option value="vat">EC VIES VAT Check ($0.003 endpoint)</option>
            <option value="iban">ISO 13616 IBAN &amp; BIC ($0.002 endpoint)</option>
            <option value="compliance">EU Invoice Compliance + ECB FX ($0.005 endpoint)</option>
          </select>
        </div>
        <div>
          <label for="vat">Customer EU VAT ID</label>
          <input id="vat" value="${DEFAULT_VAT}" list="sample-vats" />
          <datalist id="sample-vats">${vatOptions}</datalist>
        </div>
        <div>
          <label for="iban">Customer / Vendor IBAN</label>
          <input id="iban" value="${DEFAULT_IBAN}" list="sample-ibans" />
          <datalist id="sample-ibans">${ibanOptions}</datalist>
        </div>
        <div>
          <label for="supplier">Supplier Country / Amount USD</label>
          <input id="supplier" value="${DEFAULT_SUPPLIER_COUNTRY} 1000 USD" placeholder="DE 1000 USD" />
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;">
        <button id="runBtn">Run Live Check</button>
        <a href="/report" class="btn btn-ghost">Shareable Audit Report</a>
        <a href="/api/sample-kit" class="btn btn-ghost">Download Free 2-File Sample ZIP</a>
      </div>
      <pre id="out" style="margin-top:14px;">Click "Run Live Check" to query European Commission VIES, OpenIBAN &amp; ECB EuroFX live.</pre>
      <script>
        document.getElementById("runBtn").addEventListener("click", async () => {
          const mode = document.getElementById("mode").value;
          const out = document.getElementById("out");
          out.textContent = "Querying EC VIES / ISO 13616 / ECB EuroFX live...";
          const vat = document.getElementById("vat").value.trim();
          const iban = document.getElementById("iban").value.trim();
          const parts = document.getElementById("supplier").value.trim().split(/\\s+/);
          const supplierCountry = (parts[0] || "${DEFAULT_SUPPLIER_COUNTRY}").toUpperCase();
          const amount = Number(parts[1] || 1000) || 1000;
          const currency = (parts[2] || "USD").toUpperCase();
          const payload = mode === "vat"
            ? { mode, vat, supplierCountry }
            : mode === "iban"
            ? { mode, iban }
            : { mode, supplierCountry, customerVat: vat, customerIban: iban, amount, currency };
          try {
            const res = await fetch("/api/preview", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
            out.textContent = JSON.stringify(await res.json(), null, 2);
          } catch (e) {
            out.textContent = "Error: " + e.message;
          }
        });
      </script>
    </section>

    <section id="kit" class="card">
      <div class="pill">$19 Self-Hosted ZIP</div>
      <h2>VatPulse EU Compliance Kit (${kit.filesCount} Zero-Dependency Files)</h2>
      <p>
        Eliminate per-call SaaS billing fees permanently. Send <strong>$19 USDC/USDT</strong> on Base, Arbitrum, Optimism, Polygon, or Ethereum Mainnet to
        <span class="mono">${PAY_TO_ADDRESS}</span> (<span class="mono">gewenbo.eth</span>), then paste your transaction hash below for instant ZIP delivery. Or pay via <a href="${esc(PAYPAL_URL)}" target="_blank" rel="noopener">PayPal ($19)</a> / <a href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">WeChat &amp; Alipay</a>.
      </p>
      <div class="grid" style="margin-bottom:12px;">
        <div>
          <label for="chain">Chain</label>
          <select id="chain">${chainOptions}</select>
        </div>
        <div>
          <label for="txHash">Transaction Hash (0x...)</label>
          <input id="txHash" placeholder="0x..." />
        </div>
      </div>
      <button id="verifyBtn">Verify On-Chain &amp; Download ZIP</button>
      <pre id="kitOut" style="margin-top:12px;">Bundle contents: ${kit.files.map((f) => f.name).join(" · ")}</pre>
      <script>
        document.getElementById("verifyBtn").addEventListener("click", async () => {
          const kitOut = document.getElementById("kitOut");
          kitOut.textContent = "Verifying ERC-20 Transfer receipt on-chain...";
          try {
            const res = await fetch("/api/verify-tx", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                chain: document.getElementById("chain").value,
                txHash: document.getElementById("txHash").value.trim(),
              }),
            });
            const data = await res.json();
            kitOut.textContent = JSON.stringify(data, null, 2);
            if (data.ok && data.downloadUrl) window.location.href = data.downloadUrl;
          } catch (e) {
            kitOut.textContent = "Verification error: " + e.message;
          }
        });
      </script>
    </section>

    <section class="card">
      <h2>Programmatic EU VAT, IBAN &amp; Compliance Guides</h2>
      <ul>
        ${VAT_GUIDES.map((g) => `<li><a href="/guides/${esc(g.slug)}">${esc(g.title)}</a></li>`).join("")}
      </ul>
      <p style="margin-top:12px;">
        MCP Endpoint: <span class="mono">${esc(baseUrl)}/mcp</span> · Local CLI: <span class="mono">npx -y github:gewenbo01-debug/vatpulse-x402 --stdio</span>
      </p>
    </section>
  `;

  return layoutHtml({
    title: "VatPulse x402 | Cut $0.15/call EU VIES VAT & IBAN Cost to $0.002 Base USDC",
    description:
      "Validate EU VIES VAT numbers, ISO 13616 IBANs, BIC codes & ECB EuroFX invoice compliance from $0.002 Base USDC via x402 & MCP.",
    canonicalUrl: `${CANONICAL_URL}/`,
    extraHead: `<script type="application/ld+json">${websiteJsonLd}</script>`,
    bodyHtml,
  });
}

export function renderGuidePage(guide, baseUrl = CANONICAL_URL) {
  const faqJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  });

  const bodyHtml = `
    <article class="card">
      <div class="pill">VatPulse Compliance Guide</div>
      <h1>${esc(guide.title)}</h1>
      <p>${esc(guide.summary)}</p>
      <h2>Frequently Asked Questions</h2>
      ${guide.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}
      <div style="margin-top:18px;display:flex;gap:12px;flex-wrap:wrap;">
        <a href="/#tester" class="btn">Try Live Tester</a>
        <a href="/#kit" class="btn btn-ghost">Self-Host $19 Compliance Kit</a>
        <a href="${esc(baseUrl)}/openapi.json" class="btn btn-ghost">OpenAPI Spec</a>
      </div>
    </article>
  `;

  return layoutHtml({
    title: `${guide.title} | VatPulse x402`,
    description: guide.description,
    canonicalUrl: `${CANONICAL_URL}/guides/${guide.slug}`,
    extraHead: `<script type="application/ld+json">${faqJsonLd}</script>`,
    bodyHtml,
  });
}

export function renderReportPage(samplePayload, baseUrl = CANONICAL_URL) {
  const bodyHtml = `
    <section class="card">
      <div class="pill">Shareable Compliance Report</div>
      <h1>VatPulse EU VAT, IBAN &amp; Invoice Compliance Snapshot</h1>
      <p>Deterministic audit snapshot with SHA-256 verification receipt. Switch mode: <a href="/report?mode=vat">VIES VAT</a> · <a href="/report?mode=iban">IBAN/SEPA</a> · <a href="/report?mode=compliance">EU Invoice Compliance</a>.</p>
      <pre>${esc(JSON.stringify(samplePayload, null, 2))}</pre>
      <p style="margin-top:12px;">
        <img src="${esc(baseUrl)}/badge.svg?status=VIES%20%2B%20IBAN%20Verified" alt="VatPulse Verified Badge" />
      </p>
    </section>
  `;

  return layoutHtml({
    title: "Shareable Compliance Audit Report | VatPulse x402",
    description: "Shareable European Commission VIES VAT, ISO 13616 IBAN/SEPA & ECB EuroFX compliance snapshot.",
    canonicalUrl: `${CANONICAL_URL}/report`,
    bodyHtml,
  });
}

export function renderBadgeSvg(label = "VatPulse", status = "EU VAT + IBAN x402") {
  const left = esc(label);
  const right = esc(status);
  const lw = Math.max(76, left.length * 7.5 + 18);
  const rw = Math.max(124, right.length * 7.2 + 20);
  const total = Math.round(lw + rw);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${total}" height="22" role="img" aria-label="${left}: ${right}">
  <rect width="${Math.round(lw)}" height="22" rx="4" fill="#0f203b"/>
  <rect x="${Math.round(lw)}" width="${Math.round(rw)}" height="22" rx="4" fill="#f59e0b"/>
  <text x="${Math.round(lw / 2)}" y="15" fill="#f8fafc" font-family="Verdana,sans-serif" font-size="11" font-weight="700" text-anchor="middle">${left}</text>
  <text x="${Math.round(lw + rw / 2)}" y="15" fill="#081326" font-family="Verdana,sans-serif" font-size="11" font-weight="800" text-anchor="middle">${right}</text>
</svg>`;
}
