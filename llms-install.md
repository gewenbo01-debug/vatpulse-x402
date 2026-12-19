# VatPulse x402 — MCP Installation

## Remote Streamable HTTP (Zero Setup)
```json
{
  "mcpServers": {
    "vatpulse-x402": {
      "url": "https://vat.psyverse.fun/mcp"
    }
  }
}
```

## Local stdio (Node.js 20+)
```json
{
  "mcpServers": {
    "vatpulse-x402": {
      "command": "npx",
      "args": ["-y", "github:gewenbo01-debug/vatpulse-x402", "--stdio"]
    }
  }
}
```
