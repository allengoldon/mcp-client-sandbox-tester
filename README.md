# DevPulse MCP Client Sandbox & JSON-RPC Tester

**100% Client-Side Zero-Upload MCP JSON-RPC 2.0 Request Builder, Hosted/Stdio Endpoint Generator & Apify MCP Launcher**

Live GitHub Pages: `https://allengoldon.github.io/mcp-client-sandbox-tester/`

## Capabilities

- **Interactive MCP JSON-RPC 2.0 Request Builder**: Generates copy-paste `initialize`, `notifications/initialized`, `tools/list`, and `tools/call` payloads with preloaded tool schemas for all 22 DevPulse Labs MCP servers, plus an offline JSON-RPC 2.0 validator and dry-run response preview.
- **Streamable HTTP `curl` & `uvx` Stdio Generator**: Produces ready-to-run `curl` commands for all **18 live Apify Hosted MCP servers** (`https://mcp.apify.com/?actors=devpulse_labs/...`, including newly live OpenFDA, SEC EDGAR, Website Tech Stack, GitHub Repo Adoption & LLM API Pricing) and pipe commands for all **22 zero-clone `uvx` MCP repos**.
- **Multi-Client Endpoint Config Exporter**: Generates `.vscode/mcp.json`, Claude Desktop (`claude_desktop_config.json`), Cursor (`.cursor/mcp.json`), Windsurf (`mcp_config.json`), and Cline (`cline_mcp_settings.json`) configurations in Hosted HTTP, `uvx` stdio, or `@apify/actors-mcp-server` bridge mode.
- **Strict Zero-Upload CSP**: Enforces `default-src 'none'; connect-src 'none'` with zero external CDNs, zero telemetry, and zero `innerHTML`.

## Local Build & Verification

```bash
python3 -B scripts/build_site.py
python3 -B -m unittest discover -s tests -v
```
