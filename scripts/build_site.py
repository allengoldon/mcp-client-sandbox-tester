#!/usr/bin/env python3
"""Zero-dependency static site generator for DevPulse MCP Client Sandbox & JSON-RPC Tester."""

from __future__ import annotations

import hashlib
import html
import json
import os
import shutil
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parents[1]

SYNC_ROOT_FILES = (
    ".nojekyll",
    "index.html",
    "404.html",
    "sitemap.xml",
    "robots.txt",
    "llms.txt",
    "_headers",
    "manifest.webmanifest",
    "build-manifest.json",
)
SYNC_ROOT_DIRS = (
    "assets",
    "tools",
    "privacy",
    "about",
    "contact",
)


def rel_prefix(depth: int) -> str:
    return "./" if depth == 0 else "../" * depth


def rel_target(from_parts: list[str], to_parts: list[str]) -> str:
    from_dir = "/".join(from_parts) if from_parts else "."
    to_dir = "/".join(to_parts) if to_parts else "."
    rel = os.path.relpath(to_dir, from_dir)
    if rel == ".":
        return "./"
    return rel.rstrip("/") + "/"


def canonical_for(base_url: str, parts: list[str]) -> str:
    clean = base_url.rstrip("/")
    if not parts:
        return f"{clean}/"
    return f"{clean}/{'/'.join(parts)}/"


def write_text(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def render_ctas_section(cfg: dict[str, Any]) -> str:
    cards: list[str] = []
    for item in cfg["monetization_ctas"]:
        cards.append(
            f"""      <article class="cta-card">
        <div>
          <span class="pill">{html.escape(item["badge"])}</span>
          <h3>{html.escape(item["title"])}</h3>
          <p>{html.escape(item["description"])}</p>
        </div>
        <a class="btn btn-primary" href="{html.escape(item["url"])}" target="_blank" rel="{html.escape(item["rel"])}">{html.escape(item["cta_label"])}</a>
      </article>"""
        )

    gumroad_links: list[str] = []
    for prod in cfg["live_gumroad_products"]:
        gumroad_links.append(
            f'<a href="{html.escape(prod["url"])}" target="_blank" rel="sponsored noopener noreferrer">#{prod["num"]} {html.escape(prod["name"])} ({html.escape(prod["price"])} · LIVE)</a>'
        )

    return (
        '  <section aria-label="Production MCP Kits, Gumroad Storefront &amp; PR Gate">\n'
        '    <h2 class="section-heading">Ship Production MCP Servers, n8n Compliance &amp; PR Gates Faster</h2>\n'
        '    <div class="grid-4">\n'
        + "\n".join(cards)
        + "\n    </div>\n"
        + '    <div class="card">\n'
        + '      <h3 class="pane-title">All 13 Live Gumroad Production Kits &amp; Chrome Pro Tools</h3>\n'
        + '      <p class="muted-small">One-time ownership with $0 monthly SaaS fees: '
        + " · ".join(gumroad_links)
        + "</p>\n    </div>\n  </section>"
    )


def render_sister_sites_section(sisters: list[dict[str, Any]]) -> str:
    cards: list[str] = []
    for site in sisters:
        cards.append(
            f"""      <article class="card">
        <span class="pill">Zero-Upload Suite</span>
        <h3>{html.escape(site["name"])}</h3>
        <p>{html.escape(site["summary"])}</p>
        <a class="btn btn-sm" href="{html.escape(site["url"])}" target="_blank" rel="noopener noreferrer">Open Suite →</a>
      </article>"""
        )
    return (
        '  <section aria-label="DevPulse Zero-Upload Web Suites">\n'
        '    <h2 class="section-heading">15 Sister Free Zero-Upload Browser Suites by DevPulse Labs (16 Live Sites Total)</h2>\n'
        '    <div class="grid-3">\n'
        + "\n".join(cards)
        + "\n    </div>\n  </section>"
    )


def render_mcp_reference_table(mcps: list[dict[str, Any]]) -> str:
    rows: list[str] = []
    for mcp in mcps:
        sid = mcp["id"]
        apify_url = f"https://apify.com/devpulse_labs/{sid}"
        hosted_url = f"https://mcp.apify.com/?actors=devpulse_labs/{sid}"
        github_url = f"https://github.com/allengoldon/{sid}"
        uvx_cmd = f"uvx --from git+https://github.com/allengoldon/{sid} {mcp['bin']} --mcp"
        tools_str = ", ".join(f"<code>{html.escape(t)}</code>" for t in mcp["tools"])
        if mcp["newly_live"]:
            status_badge = '<span class="badge badge-accent">NEWLY LIVE APIFY</span>'
        elif mcp["apify_live"]:
            status_badge = '<span class="badge badge-pass">LIVE APIFY</span>'
        else:
            status_badge = '<span class="badge badge-warn">UVX READY</span>'

        if mcp["apify_live"]:
            endpoints_html = (
                f'<a href="{html.escape(apify_url)}" target="_blank" rel="sponsored noopener noreferrer">Apify Store</a> · '
                f'<a href="{html.escape(hosted_url)}" target="_blank" rel="sponsored noopener noreferrer">Hosted MCP</a> · '
                f'<a href="{html.escape(github_url)}" target="_blank" rel="noopener noreferrer">GitHub</a>'
            )
        else:
            endpoints_html = (
                f'<a href="{html.escape(github_url)}" target="_blank" rel="noopener noreferrer">GitHub (uvx)</a> · '
                '<span class="muted-small">Store rollout pending</span>'
            )

        rows.append(
            f"""          <tr>
            <td>{mcp["num"]}</td>
            <td>{status_badge}<br><strong>{html.escape(mcp["name"])}</strong><br><span class="muted-small">{html.escape(mcp["summary"])}</span><br><code>{html.escape(uvx_cmd)}</code></td>
            <td><span class="pill">{html.escape(mcp["category"])}</span></td>
            <td>{tools_str}</td>
            <td>{endpoints_html}</td>
          </tr>"""
        )
    return f"""  <section class="card" aria-label="23 Live Apify Hosted MCP Servers and 24 uvx Commands">
    <h2 class="pane-title">All 23 Live Apify Hosted MCP Servers &amp; 24 Zero-Clone <code>uvx</code> Commands</h2>
    <p class="muted-small">Connect any of the <strong>23 live Apify Hosted MCP servers</strong> via Streamable HTTP (<code>https://mcp.apify.com/?actors=devpulse_labs/...</code>) or run all <strong>24 <code>v0.1.0</code> MCP servers</strong> locally with zero cloning via <code>uvx --from git+https://github.com/allengoldon/...</code>.</p>
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Status, Server &amp; <code>uvx</code> Command</th>
            <th>Category</th>
            <th>Exposed MCP Tools</th>
            <th>Endpoints &amp; Source</th>
          </tr>
        </thead>
        <tbody>
{chr(10).join(rows)}
        </tbody>
      </table>
    </div>
  </section>"""


def render_shell(
    *,
    cfg: dict[str, Any],
    current_parts: list[str],
    body_attr: str,
    title: str,
    description: str,
    canonical_url: str,
    json_ld_blocks: list[dict[str, Any]],
    body_html: str,
    include_app_scripts: bool = True,
) -> str:
    site = cfg["site"]
    depth = len(current_parts)
    root_rel = rel_prefix(depth)

    home_href = rel_target(current_parts, [])
    rpc_href = rel_target(current_parts, ["tools", "json-rpc-builder"])
    cfg_href = rel_target(current_parts, ["tools", "endpoint-config-generator"])
    launcher_href = rel_target(current_parts, ["tools", "apify-mcp-launcher"])
    about_href = rel_target(current_parts, ["about"])
    privacy_href = rel_target(current_parts, ["privacy"])
    contact_href = rel_target(current_parts, ["contact"])

    def active_cls(target: list[str]) -> str:
        return ' class="active"' if current_parts == target else ""

    ld_tags = "\n".join(
        f'  <script type="application/ld+json">{json.dumps(block, ensure_ascii=False)}</script>'
        for block in json_ld_blocks
    )

    scripts_block = ""
    if include_app_scripts:
        scripts_block = (
            f'  <script src="{root_rel}assets/sandbox-core.js" defer></script>\n'
            f'  <script src="{root_rel}assets/app.js" defer></script>\n'
        )

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="{html.escape(site['csp'])}">
  <title>{html.escape(title)}</title>
  <meta name="description" content="{html.escape(description)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="{html.escape(canonical_url)}">
  <link rel="icon" type="image/svg+xml" href="{root_rel}assets/icon.svg">
  <link rel="manifest" href="{root_rel}manifest.webmanifest">
  <link rel="stylesheet" href="{root_rel}assets/styles.css">
{ld_tags}
</head>
<body data-tool-page="{html.escape(body_attr)}">
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="{html.escape(home_href)}" class="brand">
        <img src="{root_rel}assets/icon.svg" alt="" width="28" height="28">
        <span>{html.escape(site["name"])}</span>
        <span class="brand-badge">CSP ZERO-UPLOAD</span>
      </a>
      <nav class="nav-links" aria-label="Primary navigation">
        <a href="{html.escape(home_href)}"{active_cls([])}>Sandbox Home</a>
        <a href="{html.escape(rpc_href)}"{active_cls(["tools", "json-rpc-builder"])}>JSON-RPC Builder</a>
        <a href="{html.escape(cfg_href)}"{active_cls(["tools", "endpoint-config-generator"])}>Endpoint Configs</a>
        <a href="{html.escape(launcher_href)}"{active_cls(["tools", "apify-mcp-launcher"])}>23 Live Apify MCPs</a>
        <a href="{html.escape(about_href)}"{active_cls(["about"])}>Protocol Guide</a>
        <a href="{html.escape(privacy_href)}"{active_cls(["privacy"])}>Privacy</a>
        <a href="{html.escape(contact_href)}"{active_cls(["contact"])}>Kits &amp; 16 Sites</a>
        <button type="button" id="sandbox-theme-toggle" class="btn btn-sm" aria-label="Toggle color theme">Dark Mode</button>
      </nav>
    </div>
  </header>

  <main class="container">
{body_html}
    <section class="dp-wl-banner" aria-label="White-Label Deliverable Preview and Upgrade">
      <span class="dp-wl-kicker">23 Live Hosted MCPs &amp; Printable Previews</span>
      <h2 class="dp-wl-title">Turn MCP Tool Outputs Into White-Label HTML/PDF Client Deliverables</h2>
      <p class="dp-wl-desc">Inspect real printable executive compliance reports generated directly from DevPulse MCP snapshots, or install our free GitHub Marketplace PR Gate Action.</p>
      <div class="dp-wl-actions">
        <a class="dp-wl-btn dp-wl-btn-primary" href="https://allengoldon.github.io/previews/devsecops-compliance-dossier.html" target="_blank" rel="noopener noreferrer">Preview Live DevSecOps Dossier</a>
        <a class="dp-wl-btn" href="https://allengoldon.github.io/guides/mcp-server-ssrf-dns-pinning-production-guide.html" target="_blank" rel="noopener noreferrer">MCP SSRF &amp; DNS Pinning Playbook</a>
        <a class="dp-wl-btn" href="https://havsoul.gumroad.com/l/mcp-production-starter-kit" target="_blank" rel="noopener noreferrer">MCP Production Starter Kit ($29 / $49)</a>
        <a class="dp-wl-btn" href="https://github.com/marketplace/actions/devpulse-ai-ready-pr-gate" target="_blank" rel="noopener noreferrer">GitHub Marketplace PR Gate (Free)</a>
        <a class="dp-wl-btn" href="https://havsoul.gumroad.com/l/devpulse-all-access-bundle" target="_blank" rel="noopener noreferrer">All-Access Bundle ($99 / $149)</a>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <strong>{html.escape(site["name"])}</strong> — 100% browser-side execution enforced by <code>default-src 'none'; connect-src 'none'</code> CSP.
      </div>
      <div class="nav-links">
        <a href="{html.escape(home_href)}">Home</a>
        <a href="{html.escape(about_href)}">Protocol Guide</a>
        <a href="{html.escape(privacy_href)}">Privacy</a>
        <a href="{html.escape(contact_href)}">Kits &amp; 16 Sites</a>
        <a href="{root_rel}llms.txt">llms.txt</a>
        <a href="{root_rel}sitemap.xml">sitemap.xml</a>
      </div>
    </div>
  </footer>
{scripts_block}</body>
</html>
"""


def build_home_body(cfg: dict[str, Any]) -> str:
    ctas_html = render_ctas_section(cfg)
    sisters_html = render_sister_sites_section(cfg["sister_sites"])
    mcp_table_html = render_mcp_reference_table(cfg["mcp_servers"])

    tool_cards: list[str] = []
    for t in cfg["tools"]:
        tool_cards.append(
            f"""      <article class="card">
        <span class="pill">{html.escape(t["badge"])}</span>
        <h3>{html.escape(t["title"])}</h3>
        <p>{html.escape(t["summary"])}</p>
        <a class="btn btn-sm btn-primary" href="tools/{html.escape(t['slug'])}/">Open Dedicated Tool →</a>
      </article>"""
        )

    return f"""  <section class="hero">
    <span class="badge badge-accent">Site 15 · 23 Live Apify Hosted MCPs · 24 uvx Servers</span>
    <h1>Interactive MCP JSON-RPC 2.0 Request Builder, Endpoint Generator &amp; Apify Launcher</h1>
    <p>Build copy-paste <code>initialize</code>, <code>tools/list</code>, and <code>tools/call</code> JSON-RPC 2.0 payloads, Streamable HTTP <code>curl</code> commands, and <code>.vscode/mcp.json</code> / Claude / Cursor / Windsurf configs across all <strong>23 live Apify Hosted MCP servers</strong> (including Container Image OSV/Docker Hub, RDAP/ASN KYB, CISA KEV, SEC EDGAR &amp; LLM Pricing) and all <strong>24 zero-clone <code>uvx</code> commands</strong>.</p>
    <div class="privacy-banner">
      <span><strong>Zero-Upload Architectural Guarantee:</strong> Strict <code>default-src 'none'; connect-src 'none'</code> CSP with zero external CDNs, zero telemetry, and zero <code>innerHTML</code>.</span>
      <a href="privacy/" class="btn btn-sm">Inspect Privacy &amp; CSP</a>
    </div>
  </section>

  <section aria-label="Interactive MCP Sandbox Workbench">
    <div class="suite-tabs" role="tablist">
      <button type="button" class="suite-tab active" role="tab" aria-selected="true" data-sandbox-tab="rpc">1. JSON-RPC 2.0 &amp; curl Builder</button>
      <button type="button" class="suite-tab" role="tab" aria-selected="false" data-sandbox-tab="configs">2. Multi-Client Configs (.vscode / Claude / Cursor / Windsurf)</button>
      <button type="button" class="suite-tab" role="tab" aria-selected="false" data-sandbox-tab="launcher">3. 23 Live Apify MCPs &amp; 24 uvx Launcher</button>
    </div>
    <div id="sandbox-hub-mount"></div>
  </section>

  <section aria-label="Dedicated MCP Sandbox Modules">
    <h2 class="section-heading">3 Specialized MCP Testing &amp; Endpoint Modules</h2>
    <div class="grid-3">
{chr(10).join(tool_cards)}
    </div>
  </section>

{ctas_html}

{mcp_table_html}

  <section class="card" aria-label="Frequently Asked Questions">
    <h2 class="pane-title">MCP JSON-RPC 2.0 &amp; Transport Technical FAQ</h2>
    <h3>What headers does Apify Hosted Streamable HTTP MCP require?</h3>
    <p>POST JSON-RPC 2.0 payloads to <code>https://mcp.apify.com/?actors=devpulse_labs/&lt;actor-slug&gt;</code> with <code>Authorization: Bearer $APIFY_TOKEN</code>, <code>Content-Type: application/json</code>, and <code>Accept: application/json, text/event-stream</code>.</p>
    <h3>Why does this sandbox enforce <code>connect-src 'none'</code> instead of calling endpoints directly from the browser?</h3>
    <p>Pasting an Apify token or API credential into a web app that makes outbound browser fetches introduces token-leak risk. With strict <code>default-src 'none'; connect-src 'none'</code> CSP, your tokens never leave browser memory—you copy verified <code>curl</code>, <code>uvx</code>, and IDE JSON snippets to run safely in your own terminal or IDE.</p>
  </section>

{sisters_html}"""


def build_tool_page_body(cfg: dict[str, Any], tool: dict[str, Any]) -> str:
    ctas_html = render_ctas_section(cfg)
    sisters_html = render_sister_sites_section(cfg["sister_sites"])
    privacy_rel = rel_target(["tools", tool["slug"]], ["privacy"])
    other_links: list[str] = []
    for other in cfg["tools"]:
        if other["slug"] == tool["slug"]:
            continue
        href = rel_target(["tools", tool["slug"]], ["tools", other["slug"]])
        other_links.append(
            f'<a class="btn btn-sm" href="{html.escape(href)}">{html.escape(other["short_title"])} →</a>'
        )

    return f"""  <section class="hero">
    <span class="pill">{html.escape(tool["badge"])}</span>
    <h1>{html.escape(tool["title"])}</h1>
    <p>{html.escape(tool["description"])}</p>
    <div class="privacy-banner">
      <span><strong>100% Client-Side Execution:</strong> Enforced by <code>default-src 'none'; connect-src 'none'</code> CSP. Zero external CDN scripts.</span>
      <div class="btn-group">
        <a href="{html.escape(privacy_rel)}" class="btn btn-sm">CSP Guarantee</a>
        {" ".join(other_links)}
      </div>
    </div>
  </section>

  <section aria-label="Interactive MCP Sandbox Tool">
    <div id="sandbox-tool-mount"></div>
  </section>

{ctas_html}

{sisters_html}"""


def build_info_pages(cfg: dict[str, Any]) -> dict[str, dict[str, Any]]:
    ctas_html = render_ctas_section(cfg)
    sisters_html = render_sister_sites_section(cfg["sister_sites"])
    mcp_table_html = render_mcp_reference_table(cfg["mcp_servers"])
    site = cfg["site"]

    client_rows: list[str] = []
    for c in cfg["clients"]:
        paths_html = "<br>".join(
            f"<strong>{html.escape(k)}:</strong> <code>{html.escape(v)}</code>"
            for k, v in c["paths"].items()
        )
        client_rows.append(
            f"""          <tr>
            <td><strong>{html.escape(c['name'])}</strong></td>
            <td><code>{html.escape(c['root_key'])}</code></td>
            <td><code>{html.escape(c['config_filename'])}</code></td>
            <td>{paths_html}</td>
            <td>{html.escape(c['remote_note'])}</td>
          </tr>"""
        )

    privacy_body = f"""  <section class="hero">
    <h1>Zero-Upload Privacy &amp; CSP Architecture</h1>
    <p>Every JSON-RPC 2.0 payload builder, offline response simulator, and IDE config exporter in {html.escape(site["name"])} runs exclusively in local browser memory.</p>
  </section>
  <section class="card">
    <h2>Technical Guarantees</h2>
    <ul>
      <li><strong>Strict Content Security Policy:</strong> Every page ships with <code>{html.escape(site["csp"])}</code>, blocking outbound <code>fetch()</code>, <code>XMLHttpRequest</code>, beacons, and WebSockets at the browser engine level.</li>
      <li><strong>Zero DOM Injection Sinks:</strong> Application scripts avoid <code>innerHTML</code>, <code>outerHTML</code>, and <code>eval()</code> completely, constructing nodes via <code>document.createElement</code> and <code>textContent</code>.</li>
      <li><strong>Zero External CDNs:</strong> No third-party fonts, analytics tags, or remote JavaScript bundles are loaded.</li>
    </ul>
  </section>
{ctas_html}"""

    about_body = f"""  <section class="hero">
    <h1>MCP JSON-RPC 2.0 Protocol &amp; Client Endpoint Guide</h1>
    <p>Reference schemas for <code>initialize</code>, <code>tools/list</code>, and <code>tools/call</code> alongside exact file locations for VS Code, Claude Desktop, Cursor, Windsurf, and Cline.</p>
  </section>
  <section class="card">
    <h2>Supported MCP Client Matrix</h2>
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Client</th>
            <th>Root Key</th>
            <th>Filename</th>
            <th>File Locations</th>
            <th>Remote HTTP Notes</th>
          </tr>
        </thead>
        <tbody>
{chr(10).join(client_rows)}
        </tbody>
      </table>
    </div>
  </section>
{mcp_table_html}
{ctas_html}"""

    contact_body = f"""  <section class="hero">
    <h1>DevPulse Production Kits, 13 Live Gumroad Products &amp; 16 Live Sites</h1>
    <p>Explore all 13 live Gumroad B2B kits &amp; Chrome Pro tools, 23 live Apify Hosted MCPs, our <code>devpulse-ai-ready-pr-gate</code> GitHub Action, and 15 sister zero-upload web suites.</p>
  </section>
{ctas_html}
{sisters_html}"""

    return {
        "privacy": {
            "title": f"Privacy & Zero-Upload CSP Guarantee — {site['name']}",
            "description": "How DevPulse MCP Client Sandbox & JSON-RPC Tester guarantees zero server uploads using strict default-src 'none' and connect-src 'none' CSP.",
            "body": privacy_body,
        },
        "about": {
            "title": f"MCP JSON-RPC 2.0 & Client Config Path Guide — {site['name']}",
            "description": "JSON-RPC 2.0 request schemas and config file locations for VS Code (.vscode/mcp.json), Claude Desktop, Cursor, Windsurf, and Cline.",
            "body": about_body,
        },
        "contact": {
            "title": f"13 Live Gumroad Kits, PR Gate Action & 16 Live Suites — {site['name']}",
            "description": "Official DevPulse Labs Gumroad kits (#9 All-Access Bundle, #13 n8n Compliance Pack, #3 MCP Starter Kit), PR Gate GitHub Action, and 15 sister suites.",
            "body": contact_body,
        },
    }


def build_llms_txt(cfg: dict[str, Any]) -> str:
    site = cfg["site"]
    base_url = site["base_url"].rstrip("/")
    lines = [
        f"# {site['name']}",
        "",
        f"> {site['tagline']}",
        "",
        "## Core Interactive Tools (100% Client-Side, CSP connect-src 'none')",
        f"- [Sandbox Home]({base_url}/): Interactive JSON-RPC 2.0 builder, multi-client config generator, and 23 live Apify MCP + 24 uvx launcher.",
    ]
    for t in cfg["tools"]:
        lines.append(f"- [{t['title']}]({base_url}/tools/{t['slug']}/): {t['summary']}")
    lines.extend([
        f"- [Protocol & Client Guide]({base_url}/about/): VS Code, Claude Desktop, Cursor, Windsurf & Cline schemas.",
        f"- [Zero-Upload Privacy & CSP]({base_url}/privacy/): Strict default-src 'none'; connect-src 'none' guarantee.",
        f"- [Production Kits & 16 Live Sites]({base_url}/contact/): All 13 live Gumroad packs, PR Gate GitHub Action, and 15 sister suites.",
        "",
        "## 23 Live Apify Hosted MCP Servers + 1 uvx-Only Release (24 Total)",
    ])
    for m in cfg["mcp_servers"]:
        sid = m["id"]
        if m["apify_live"]:
            lines.append(
                f"- #{m['num']} {m['name']} [LIVE ON APIFY]: Hosted `https://mcp.apify.com/?actors=devpulse_labs/{sid}` | `uvx --from git+https://github.com/allengoldon/{sid} {m['bin']} --mcp`"
            )
        else:
            lines.append(
                f"- #{m['num']} {m['name']} [UVX STDIO ONLY — Apify Store rollout pending]: Local `uvx --from git+https://github.com/allengoldon/{sid} {m['bin']} --mcp`"
            )
    lines.extend(["", "## 13 Live Gumroad Products & GitHub Action"])
    for p in cfg["live_gumroad_products"]:
        lines.append(f"- #{p['num']} [{p['name']}]({p['url']}) ({p['price']} · {p['status']})")
    lines.append("- [DevPulse AI-Ready PR Gate (GitHub Action)](https://github.com/allengoldon/devpulse-ai-ready-pr-gate)")
    lines.extend(["", "## 15 Sister Zero-Upload Web Suites (16 Live Sites Total)"])
    for s in cfg["sister_sites"]:
        lines.append(f"- [{s['name']}]({s['url']}): {s['summary']}")
    return "\n".join(lines) + "\n"


def build_site(project_root: Path = PROJECT_ROOT) -> dict[str, Any]:
    cfg = json.loads((project_root / "config" / "site_config.json").read_text(encoding="utf-8"))
    site = cfg["site"]
    base_url = site["base_url"].rstrip("/")
    dist = project_root / "dist"
    if dist.exists():
        shutil.rmtree(dist)
    dist.mkdir(parents=True, exist_ok=True)

    # Local assets only (zero external CDN)
    write_text(dist / "assets" / "styles.css", (project_root / "src" / "css" / "styles.css").read_text(encoding="utf-8"))
    write_text(dist / "assets" / "sandbox-core.js", (project_root / "src" / "js" / "sandbox-core.js").read_text(encoding="utf-8"))
    write_text(dist / "assets" / "app.js", (project_root / "src" / "js" / "app.js").read_text(encoding="utf-8"))
    write_text(dist / "assets" / "icon.svg", (project_root / "src" / "assets" / "icon.svg").read_text(encoding="utf-8"))

    write_text(dist / ".nojekyll", "")
    headers_content = (
        "/*\n"
        "  X-Frame-Options: DENY\n"
        "  X-Content-Type-Options: nosniff\n"
        "  Referrer-Policy: strict-origin-when-cross-origin\n"
        "  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()\n"
        f"  Content-Security-Policy: {site['csp']}; frame-ancestors 'none'\n\n"
        "/assets/*\n"
        "  Cache-Control: public, max-age=31536000, immutable\n"
    )
    write_text(dist / "_headers", headers_content)

    manifest = {
        "name": site["name"],
        "short_name": site["short_name"],
        "description": site["tagline"],
        "start_url": "./index.html",
        "display": "standalone",
        "background_color": "#f8fafc",
        "theme_color": "#0f766e",
        "icons": [
            {
                "src": "./assets/icon.svg",
                "sizes": "any",
                "type": "image/svg+xml",
            }
        ],
    }
    write_text(dist / "manifest.webmanifest", json.dumps(manifest, indent=2) + "\n")

    sitemap_urls: list[str] = []

    home_canonical = canonical_for(base_url, [])
    home_ld = [
        {
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": site["name"],
            "url": home_canonical,
            "description": site["tagline"],
        },
        {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "name": site["name"],
            "applicationCategory": "DeveloperApplication",
            "operatingSystem": "Web",
            "url": home_canonical,
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
            "description": site["tagline"],
        },
        {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                {
                    "@type": "Question",
                    "name": "What headers does Apify Hosted Streamable HTTP MCP require?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "POST JSON-RPC 2.0 payloads to https://mcp.apify.com/?actors=devpulse_labs/<actor-slug> with Authorization Bearer token, Content-Type application/json, and Accept application/json, text/event-stream.",
                    },
                },
                {
                    "@type": "Question",
                    "name": "Why does this sandbox enforce connect-src 'none'?",
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": "Strict default-src 'none'; connect-src 'none' ensures API tokens never leave browser memory; users copy generated curl, uvx, and IDE JSON configs locally.",
                    },
                },
            ],
        },
    ]
    write_text(
        dist / "index.html",
        render_shell(
            cfg=cfg,
            current_parts=[],
            body_attr="hub",
            title=f"{site['name']} — JSON-RPC 2.0 Builder & 23 Live Apify MCP Launcher",
            description="Zero-upload interactive MCP JSON-RPC 2.0 request builder, Streamable HTTP curl & IDE config generator, and 23 live Apify Hosted MCP + 24 uvx launcher.",
            canonical_url=home_canonical,
            json_ld_blocks=home_ld,
            body_html=build_home_body(cfg),
        ),
    )
    sitemap_urls.append(home_canonical)

    for tool in cfg["tools"]:
        parts = ["tools", tool["slug"]]
        canon = canonical_for(base_url, parts)
        tool_ld = [
            {
                "@context": "https://schema.org",
                "@type": "SoftwareApplication",
                "name": tool["title"],
                "applicationCategory": "DeveloperApplication",
                "operatingSystem": "Web",
                "url": canon,
                "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
                "description": tool["description"],
            },
            {
                "@context": "https://schema.org",
                "@type": "Organization",
                "name": site["author"],
                "url": site["repo_url"],
                "sameAs": [site["repo_url"], site["apify_profile_url"]],
            },
        ]
        write_text(
            dist / "tools" / tool["slug"] / "index.html",
            render_shell(
                cfg=cfg,
                current_parts=parts,
                body_attr=tool["tab_id"],
                title=f"{tool['seo_title']} — {site['name']}",
                description=tool["description"],
                canonical_url=canon,
                json_ld_blocks=tool_ld,
                body_html=build_tool_page_body(cfg, tool),
            ),
        )
        sitemap_urls.append(canon)

    info_pages = build_info_pages(cfg)
    for slug, pdata in info_pages.items():
        parts = [slug]
        canon = canonical_for(base_url, parts)
        info_ld = [
            {
                "@context": "https://schema.org",
                "@type": "WebPage",
                "name": pdata["title"],
                "url": canon,
                "description": pdata["description"],
            }
        ]
        write_text(
            dist / slug / "index.html",
            render_shell(
                cfg=cfg,
                current_parts=parts,
                body_attr="info",
                title=pdata["title"],
                description=pdata["description"],
                canonical_url=canon,
                json_ld_blocks=info_ld,
                body_html=pdata["body"],
            ),
        )
        sitemap_urls.append(canon)

    not_found_body = """  <section class="hero">
    <h1>404 — Page Not Found</h1>
    <p>The requested MCP Client Sandbox route does not exist. Return to the main JSON-RPC builder or open one of our modules below.</p>
    <div class="btn-group">
      <a class="btn btn-primary" href="./">Return to Sandbox Home</a>
      <a class="btn" href="tools/json-rpc-builder/">JSON-RPC Builder</a>
      <a class="btn" href="tools/endpoint-config-generator/">Endpoint Configs</a>
      <a class="btn" href="tools/apify-mcp-launcher/">18 Live Apify MCPs</a>
    </div>
  </section>"""
    write_text(
        dist / "404.html",
        render_shell(
            cfg=cfg,
            current_parts=[],
            body_attr="404",
            title=f"Page Not Found — {site['name']}",
            description="Page not found on DevPulse MCP Client Sandbox & JSON-RPC Tester. Navigate back to our zero-upload MCP sandbox.",
            canonical_url=home_canonical,
            json_ld_blocks=[],
            body_html=not_found_body,
        ),
    )

    sitemap_entries = "\n".join(f"  <url><loc>{html.escape(u)}</loc></url>" for u in sitemap_urls)
    write_text(
        dist / "sitemap.xml",
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{sitemap_entries}\n"
        "</urlset>\n",
    )

    robots_content = (
        f"# {site['name']} — AI Search & Crawler Policy\n"
        f"# LLMs index: {base_url}/llms.txt\n\n"
        "User-agent: *\n"
        "Allow: /\n\n"
        "User-agent: OAI-SearchBot\n"
        "Allow: /\n\n"
        "User-agent: ChatGPT-User\n"
        "Allow: /\n\n"
        "User-agent: PerplexityBot\n"
        "Allow: /\n\n"
        "User-agent: Claude-SearchBot\n"
        "Allow: /\n\n"
        "User-agent: Claude-Web\n"
        "Allow: /\n\n"
        "User-agent: Google-Extended\n"
        "Allow: /\n\n"
        "User-agent: GPTBot\n"
        "Allow: /\n\n"
        "User-agent: ClaudeBot\n"
        "Allow: /\n\n"
        f"Sitemap: {base_url}/sitemap.xml\n"
    )
    write_text(dist / "robots.txt", robots_content)
    write_text(dist / "llms.txt", build_llms_txt(cfg))

    # Build manifest with SHA-256 digests
    files_manifest: dict[str, str] = {}
    html_count = 0
    for p in sorted(dist.rglob("*")):
        if p.is_file():
            rel = p.relative_to(dist).as_posix()
            if rel == "build-manifest.json":
                continue
            if p.suffix == ".html":
                html_count += 1
            files_manifest[rel] = hashlib.sha256(p.read_bytes()).hexdigest()

    manifest_obj = {
        "schema": "DEVPULSE_STATIC_BUILD_V1",
        "site_name": site["name"],
        "base_url": base_url,
        "built_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "page_count": html_count,
        "file_count": len(files_manifest),
        "files": files_manifest,
    }
    write_text(dist / "build-manifest.json", json.dumps(manifest_obj, indent=2) + "\n")
    return {"page_count": html_count, "file_count": len(files_manifest), "dist": str(dist)}


def sync_dist_to_root(project_root: Path = PROJECT_ROOT) -> list[str]:
    dist = project_root / "dist"
    synced: list[str] = []
    for fname in SYNC_ROOT_FILES:
        src = dist / fname
        if src.is_file():
            shutil.copy2(src, project_root / fname)
            synced.append(fname)
    for dname in SYNC_ROOT_DIRS:
        src_dir = dist / dname
        dst_dir = project_root / dname
        if dst_dir.exists():
            shutil.rmtree(dst_dir)
        if src_dir.is_dir():
            shutil.copytree(src_dir, dst_dir)
            synced.append(dname + "/")
    return synced


if __name__ == "__main__":
    info = build_site(PROJECT_ROOT)
    synced = sync_dist_to_root(PROJECT_ROOT)
    print(f"Built {info['page_count']} HTML pages ({info['file_count']} files) and synced: {', '.join(synced)}")
