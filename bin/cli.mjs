#!/usr/bin/env node
import readline from "node:readline";
import { handleMcpRequest } from "../src/mcp.js";
import {
  getSampleCompliance,
  getSampleIban,
  getSampleVat,
  runEuInvoiceCompliance,
  runIbanValidation,
  runVatCheck,
} from "../src/vatEngine.js";

const args = process.argv.slice(2);

function getFlag(name, fallback = undefined) {
  const idx = args.indexOf(name);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith("--")) {
    return args[idx + 1];
  }
  return fallback;
}

if (args.includes("--stdio")) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const rpc = JSON.parse(trimmed);
      const reply = await handleMcpRequest(rpc);
      if (reply !== null) process.stdout.write(`${JSON.stringify(reply)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
} else if (args.includes("--sample")) {
  console.log(
    JSON.stringify({ vat: getSampleVat(), iban: getSampleIban(), compliance: getSampleCompliance() }, null, 2)
  );
} else if (args.includes("--compliance")) {
  const customerVat = getFlag("--vat", "IE6388047V");
  const customerIban = getFlag("--iban", "DE89370400440532013000");
  const supplierCountry = getFlag("--supplier", "DE");
  const amount = Number(getFlag("--amount", "1000"));
  const currency = getFlag("--currency", "USD");
  console.log(
    JSON.stringify(
      await runEuInvoiceCompliance({ supplierCountry, customerVat, customerIban, amount, currency }),
      null,
      2
    )
  );
} else if (args.includes("--iban")) {
  const iban = getFlag("--iban", "DE89370400440532013000");
  console.log(JSON.stringify(await runIbanValidation({ iban }), null, 2));
} else if (args.includes("--vat")) {
  const vat = getFlag("--vat", "IE6388047V");
  const supplierCountry = getFlag("--supplier", "DE");
  console.log(JSON.stringify(await runVatCheck({ vat, supplierCountry }), null, 2));
} else {
  console.log(`VatPulse x402 CLI
Usage:
  vatpulse-x402 --stdio
  vatpulse-x402 --sample
  vatpulse-x402 --vat IE6388047V [--supplier DE]
  vatpulse-x402 --iban DE89370400440532013000
  vatpulse-x402 --compliance --vat IE6388047V --iban DE89370400440532013000 --supplier DE --amount 1000 --currency USD`);
}
