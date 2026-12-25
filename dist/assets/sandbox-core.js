(function (globalScope) {
  "use strict";

  var DEVPULSE_MCP_CATALOG = [
    {
      num: 1,
      id: "api-changelog-breaking-monitor",
      bin: "api-changelog-breaking-monitor",
      name: "API Changelog & Breaking Monitor MCP",
      category: "API DevOps",
      apifyLive: true,
      newlyLive: false,
      sources: "OpenAPI/Swagger specs, GitHub Releases, RSS/Atom, HTML changelogs",
      summary: "Semantic OpenAPI/Swagger AST diffing plus RSS/Atom, GitHub Releases, and HTML changelog monitoring.",
      tools: [
        {
          name: "check_api_changelogs",
          description: "Monitor public API changelogs, RSS feeds, or GitHub Releases for breaking changes.",
          sampleArgs: {
            targets: [{ name: "stripe-api", url: "https://github.com/stripe/stripe-node/releases.atom" }],
            maxEntriesPerTarget: 5
          }
        },
        {
          name: "diff_openapi_specs",
          description: "Compute semantic breaking-change AST diff between two OpenAPI 3.x / Swagger 2.0 specs.",
          sampleArgs: {
            name: "payments-api",
            baselineUrl: "https://petstore3.swagger.io/api/v3/openapi.json",
            currentUrl: "https://petstore3.swagger.io/api/v3/openapi.json"
          }
        }
      ]
    },
    {
      num: 2,
      id: "rd-topic-radar-mcp",
      bin: "rd-topic-radar-mcp",
      name: "R&D Topic Radar MCP",
      category: "Research Intel",
      apifyLive: true,
      newlyLive: false,
      sources: "arXiv Atom API, GitHub Search/Releases, OpenAlex Works API",
      summary: "Unified R&D intelligence across arXiv Atom API, GitHub Search/Releases, and OpenAlex citations.",
      tools: [
        {
          name: "search_rd_topic",
          description: "Search arXiv, GitHub, and OpenAlex for a technical R&D topic.",
          sampleArgs: { topic: "model context protocol", sources: ["arxiv", "github", "openalex"], daysBack: 14, maxItemsPerSource: 5 }
        },
        {
          name: "get_source_coverage",
          description: "Inspect supported R&D data sources and query limits.",
          sampleArgs: { source: "arxiv" }
        },
        {
          name: "estimate_ppe_cost",
          description: "Estimate Pay-Per-Event Apify Actor execution cost before running.",
          sampleArgs: { sources: ["arxiv", "github"], maxItemsPerSource: 10 }
        }
      ]
    },
    {
      num: 3,
      id: "global-tender-radar-mcp",
      bin: "global-tender-radar-mcp",
      name: "Global Gov Tender & Procurement Radar MCP",
      category: "Gov Procurement",
      apifyLive: true,
      newlyLive: false,
      sources: "UK Find a Tender Service (OCDS), World Bank Procurement Notices",
      summary: "Monitors UK Find a Tender (OCDS) and World Bank Procurement Notices with deadline urgency scoring.",
      tools: [
        {
          name: "search_global_tenders",
          description: "Search active UK FTS and World Bank procurement tenders.",
          sampleArgs: { query: "cloud cybersecurity", sources: ["uk_fts", "world_bank"], maxItems: 5 }
        },
        {
          name: "get_tender_brief",
          description: "Generate Markdown procurement brief for matching tenders.",
          sampleArgs: { query: "data platform", maxItems: 5 }
        },
        {
          name: "list_supported_sources",
          description: "List supported global procurement data feeds.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 4,
      id: "ai-site-seo-llms-audit-mcp",
      bin: "ai-site-seo-llms-audit-mcp",
      name: "AI Site Readiness (llms.txt) & SEO Auditor MCP",
      category: "Technical SEO & GEO",
      apifyLive: true,
      newlyLive: false,
      sources: "/llms.txt, /robots.txt, XML Sitemaps, HTML/JSON-LD, TLS Socket",
      summary: "Zero-browser auditor for /llms.txt, /robots.txt AI bots, JSON-LD, XML sitemaps, TLS, and headers.",
      tools: [
        {
          name: "audit_site_readiness",
          description: "Audit one or more public URLs for llms.txt, AI bot robots.txt, JSON-LD, and TLS.",
          sampleArgs: { urls: ["https://modelcontextprotocol.io"], include_deep_probes: true }
        },
        {
          name: "check_ai_crawler_policy",
          description: "Inspect robots.txt AI crawler allowances for a single domain.",
          sampleArgs: { url: "https://modelcontextprotocol.io", include_deep_probes: true }
        },
        {
          name: "get_audit_report_markdown",
          description: "Export a formatted Markdown GEO & technical SEO report.",
          sampleArgs: { url: "https://modelcontextprotocol.io" }
        }
      ]
    },
    {
      num: 5,
      id: "us-startup-funding-radar-mcp",
      bin: "us-startup-funding-radar-mcp",
      name: "US Startup Funding (Form D) & 8-K Radar MCP",
      category: "B2B Lead Intel",
      apifyLive: true,
      newlyLive: false,
      sources: "SEC EDGAR EFTS, Submissions JSON, Form D XML (sec.gov)",
      summary: "Queries official SEC EDGAR EFTS, Submissions JSON, and Form D XML for corporate funding triggers.",
      tools: [
        {
          name: "search_us_funding_signals",
          description: "Search recent SEC Form D and 8-K corporate funding filings.",
          sampleArgs: { query: "artificial intelligence", sources: ["form_d", "8k"], max_items: 5 }
        },
        {
          name: "get_funding_radar_brief",
          description: "Generate structured B2B funding intelligence brief.",
          sampleArgs: { keywords: ["robotics", "devtools"], max_items: 5 }
        },
        {
          name: "list_supported_sources",
          description: "List SEC EDGAR funding signal endpoints.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 6,
      id: "package-supply-chain-intel-mcp",
      bin: "package-supply-chain-intel-mcp",
      name: "npm & PyPI Supply Chain Health & OSV Intel MCP",
      category: "DevSecOps",
      apifyLive: true,
      newlyLive: false,
      sources: "npm Registry, npm Downloads, PyPI JSON, OSV.dev Vulnerability API",
      summary: "Combines npm Registry, PyPI JSON, and OSV.dev CVE advisories into a 0-100 health score.",
      tools: [
        {
          name: "audit_package_supply_chain",
          description: "Audit npm and PyPI packages for OSV CVEs, maintainer velocity, and downloads.",
          sampleArgs: { npm_packages: ["zod", "express"], pypi_packages: ["pydantic"], max_items: 5 }
        },
        {
          name: "get_package_health_brief",
          description: "Export Markdown supply-chain security posture brief.",
          sampleArgs: { packages: ["fastapi"], default_ecosystem: "pypi" }
        },
        {
          name: "list_supported_registries",
          description: "List supported OSS package ecosystems and vulnerability feeds.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 7,
      id: "hn-signal-radar-mcp",
      bin: "hn-signal-radar-mcp",
      name: "Hacker News & Show HN Signal Radar MCP",
      category: "Market Signals",
      apifyLive: true,
      newlyLive: false,
      sources: "Algolia Hacker News Search API v1 (hn.algolia.com/api/v1)",
      summary: "Uses Algolia HN Search API v1 to surface B2B pain points, Show HN launches, and competitor signals.",
      tools: [
        {
          name: "scan_hn_signals",
          description: "Scan Hacker News and Show HN discussions for B2B product pain points.",
          sampleArgs: { queries: ["mcp server", "e-invoicing"], feed_types: ["story", "show_hn"], time_window_hours: 72 }
        },
        {
          name: "get_hn_trend_brief",
          description: "Summarize top Hacker News B2B market trends in Markdown.",
          sampleArgs: { queries: ["developer tools"], time_window_hours: 48 }
        },
        {
          name: "list_hn_sources_and_taxonomy",
          description: "List HN Algolia query modes and B2B signal taxonomy.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 8,
      id: "ofac-sanctions-kyb-radar-mcp",
      bin: "ofac-sanctions-kyb-radar-mcp",
      name: "OFAC Sanctions & Trade Compliance KYB Radar MCP",
      category: "KYB & Compliance",
      apifyLive: true,
      newlyLive: false,
      sources: "US Treasury OFAC SDN & Non-SDN, US Trade.gov Consolidated Screening List",
      summary: "Corporate & vessel KYB screening against official US Treasury OFAC SDN, Non-SDN, and Trade.gov CSL.",
      tools: [
        {
          name: "screen_entities",
          description: "Screen organizations or vessels against OFAC SDN and Trade.gov CSL.",
          sampleArgs: { entities: ["Acme Logistics Ltd"], sources: ["ofac_sdn", "csl"], include_aliases: true }
        },
        {
          name: "generate_compliance_audit_brief",
          description: "Produce a KYB sanctions screening audit brief in Markdown.",
          sampleArgs: { entities: ["Global Maritime Corp"], min_similarity: 0.8 }
        },
        {
          name: "list_supported_sources",
          description: "List official sanctions screening lists.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 9,
      id: "domain-tls-dns-security-mcp",
      bin: "domain-tls-dns-security-mcp",
      name: "Domain TLS/SSL, DoH DNS & Security Headers Radar MCP",
      category: "Domain & AppSec",
      apifyLive: true,
      newlyLive: false,
      sources: "Direct SNI TLS Sockets, Cloudflare/Google DoH (SPF/DMARC/CAA), HTTPS Headers",
      summary: "Protocol-level TLS/SSL X.509 cert expiry, DoH DNS (SPF/DMARC/DKIM/BIMI/CAA), and security headers.",
      tools: [
        {
          name: "audit_domains",
          description: "Inspect TLS certificates, DoH SPF/DMARC/CAA DNS records, and HTTP security headers.",
          sampleArgs: { domains: ["modelcontextprotocol.io"], doh_provider: "cloudflare", check_tls: true, check_dns: true }
        },
        {
          name: "generate_security_posture_brief",
          description: "Generate a Markdown domain security posture audit brief.",
          sampleArgs: { domains: ["github.com"], expiry_warning_days: 30 }
        },
        {
          name: "list_security_checks",
          description: "List supported TLS, DNS, and HTTP header security checks.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 10,
      id: "cisa-kev-nvd-radar-mcp",
      bin: "cisa-kev-nvd-radar-mcp",
      name: "CISA KEV & NIST NVD CVE Security Radar MCP",
      category: "Vulnerability Intel",
      apifyLive: true,
      newlyLive: false,
      sources: "CISA Known Exploited Vulnerabilities (KEV) Catalog, NIST NVD CVE 2.0 API",
      summary: "Prioritizes CISA KEV exploited vulnerabilities and NIST NVD CVEs with CVSS/SSVC scoring.",
      tools: [
        {
          name: "search_kev_nvd_vulnerabilities",
          description: "Search CISA KEV and NIST NVD CVE 2.0 vulnerabilities by vendor or keyword.",
          sampleArgs: { query: "openssl", sources: ["cisa_kev", "nvd"], max_output_items: 5 }
        },
        {
          name: "lookup_cve_intelligence",
          description: "Look up exact CVE IDs across KEV and NVD.",
          sampleArgs: { cve_ids: ["CVE-2024-3094"] }
        },
        {
          name: "get_kev_security_brief",
          description: "Export KEV_SECURITY_BRIEF.md remediation summary.",
          sampleArgs: { severities: ["CRITICAL", "HIGH"] }
        },
        {
          name: "list_intel_sources",
          description: "List vulnerability intelligence feeds.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 11,
      id: "clinical-trials-biotech-radar-mcp",
      bin: "clinical-trials-biotech-radar-mcp",
      name: "ClinicalTrials.gov v2 & OpenFDA Biotech Radar MCP",
      category: "Biotech & Pharma",
      apifyLive: true,
      newlyLive: false,
      sources: "NIH ClinicalTrials.gov API v2, FDA OpenFDA Drugs@FDA API",
      summary: "Tracks Phase 1-4 clinical trial milestones, recruitment status, and OpenFDA drug approvals.",
      tools: [
        {
          name: "search_clinical_trials",
          description: "Search NIH ClinicalTrials.gov v2 studies by condition, intervention, phase, or status.",
          sampleArgs: { condition: "GLP-1 obesity", phases: ["PHASE3"], statuses: ["RECRUITING"] }
        },
        {
          name: "lookup_nct_trial_intel",
          description: "Retrieve detailed milestone intelligence for exact NCT IDs.",
          sampleArgs: { nct_ids: ["NCT04881760"], enrich_openfda: true }
        },
        {
          name: "lookup_fda_drug_approvals",
          description: "Query OpenFDA Drugs@FDA approvals for therapeutic interventions.",
          sampleArgs: { interventions: ["semaglutide"], max_fda_enrichments: 5 }
        },
        {
          name: "get_clinical_trials_brief",
          description: "Generate CLINICAL_TRIALS_BRIEF.md competitive summary.",
          sampleArgs: { condition: "oncology", sponsor_classes: ["INDUSTRY"] }
        },
        {
          name: "list_intel_sources",
          description: "List NIH and OpenFDA data endpoints.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 12,
      id: "podcast-rss-intel-mcp",
      bin: "podcast-rss-intel-mcp",
      name: "Podcast RSS & Apple iTunes Intel Radar MCP",
      category: "Media & GTM",
      apifyLive: true,
      newlyLive: false,
      sources: "Apple iTunes Podcast Search API, Public RSS 2.0 / Atom 1.0 XML Feeds",
      summary: "Zero-PII podcast discovery, active-feed cadence scoring, and episode/guest topic intelligence.",
      tools: [
        {
          name: "search_podcasts_and_rss",
          description: "Search public B2B podcasts via Apple iTunes Search and inspect RSS feeds.",
          sampleArgs: { query: "developer tools", country: "US", max_results: 5 }
        },
        {
          name: "inspect_podcast_rss_feeds",
          description: "Parse RSS 2.0 / Atom 1.0 podcast feeds for episode cadence and topics.",
          sampleArgs: { rss_urls: ["https://changelog.com/podcast/feed"], max_episodes_per_feed: 5 }
        },
        {
          name: "get_podcast_intel_brief",
          description: "Generate a Markdown podcast outreach & topic brief.",
          sampleArgs: { query: "AI engineering", only_active: true }
        },
        {
          name: "list_intel_sources",
          description: "List supported podcast directories and feed formats.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 13,
      id: "grants-gov-funding-radar-mcp",
      bin: "grants-gov-funding-radar-mcp",
      name: "US Grants.gov & USASpending Federal Funding Radar MCP",
      category: "Gov Grants",
      apifyLive: true,
      newlyLive: false,
      sources: "Grants.gov (search2 & fetchOpportunity), USASpending.gov Awards API v2",
      summary: "Monitors open federal grant notices and USASpending historical award benchmarks.",
      tools: [
        {
          name: "search_federal_grants",
          description: "Search active Grants.gov opportunities and USASpending award history.",
          sampleArgs: { query: "cybersecurity research", sources: ["grants_gov", "usaspending"], max_items: 5 }
        },
        {
          name: "fetch_grant_opportunity_details",
          description: "Fetch detailed synopsis and eligibility for a Grants.gov opportunity ID.",
          sampleArgs: { opportunity_id: "354321" }
        },
        {
          name: "get_grants_funding_brief",
          description: "Export Markdown federal funding intelligence brief.",
          sampleArgs: { query: "clean energy", agencies: ["DOE"] }
        },
        {
          name: "list_funding_sources",
          description: "List supported federal grant APIs.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 14,
      id: "sec-edgar-13f-8k-radar-mcp",
      bin: "sec-edgar-13f-8k-radar-mcp",
      name: "SEC EDGAR 8-K, 10-K, 13F, Form 4 & XBRL Radar MCP",
      category: "Financial & RegTech",
      apifyLive: true,
      newlyLive: true,
      sources: "SEC EDGAR JSON APIs (sec.gov, data.sec.gov, efts.sec.gov)",
      summary: "Newly live on Apify! Screens SEC 8-K/10-K/13F/Form 4 filings and structured XBRL company facts.",
      tools: [
        {
          name: "search_sec_edgar_filings",
          description: "Search SEC EDGAR 8-K, 10-K, 13F, and Form 4 filings by ticker, CIK, or keyword.",
          sampleArgs: { tickers: ["NVDA", "MSFT"], forms: ["8-K", "10-K"], max_items: 5 }
        },
        {
          name: "lookup_company_xbrl_facts",
          description: "Fetch structured US-GAAP XBRL revenue and cash metrics for a ticker or CIK.",
          sampleArgs: { ticker_or_cik: "NVDA" }
        },
        {
          name: "get_sec_filing_brief",
          description: "Generate Markdown SEC filing executive intelligence brief.",
          sampleArgs: { tickers: ["AAPL"], forms: ["8-K"] }
        },
        {
          name: "list_sec_edgar_sources",
          description: "List official SEC EDGAR JSON endpoints.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 15,
      id: "openfda-regulatory-radar-mcp",
      bin: "openfda-regulatory-radar-mcp",
      name: "OpenFDA Medical Device Recall, 510(k) & Drug Radar MCP",
      category: "MedTech & FDA",
      apifyLive: true,
      newlyLive: true,
      sources: "Official OpenFDA JSON APIs (api.fda.gov)",
      summary: "Newly live on Apify! Audits Class I/II/III device recalls, 510(k) clearances, and drug enforcements.",
      tools: [
        {
          name: "search_fda_regulatory_signals",
          description: "Search OpenFDA medical device recalls, 510(k) clearances, and drug enforcement actions.",
          sampleArgs: { query: "infusion pump", sources: ["device_recall", "device_510k"], max_items: 5 }
        },
        {
          name: "lookup_510k_clearance",
          description: "Look up an FDA 510(k) premarket notification by K-number.",
          sampleArgs: { k_number: "K231456" }
        },
        {
          name: "get_fda_regulatory_brief",
          description: "Export Markdown FDA MedTech regulatory & recall brief.",
          sampleArgs: { query: "cardiac monitor", sources: ["device_recall"] }
        },
        {
          name: "list_openfda_sources",
          description: "List supported OpenFDA API endpoints.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 16,
      id: "federal-register-rulemaking-radar-mcp",
      bin: "federal-register-rulemaking-radar-mcp",
      name: "US Federal Register Rulemaking & EO Radar MCP",
      category: "Policy & RegTech",
      apifyLive: true,
      newlyLive: false,
      sources: "US Federal Register API v1 (federalregister.gov)",
      summary: "Tracks US Federal Register final/proposed rules, Executive Orders, and comment deadlines (uvx ready).",
      tools: [
        {
          name: "search_federal_register",
          description: "Search Federal Register rules, notices, and Executive Orders.",
          sampleArgs: { query: "artificial intelligence", document_types: ["RULE", "PRORULE"], max_items: 5 }
        },
        {
          name: "lookup_federal_register_document",
          description: "Retrieve full metadata and comment deadlines for a Federal Register document number.",
          sampleArgs: { document_number: "2024-21357" }
        },
        {
          name: "list_federal_register_agencies",
          description: "List US federal agencies indexed in Federal Register API v1.",
          sampleArgs: { search: "treasury", max_results: 10 }
        },
        {
          name: "get_federal_register_brief",
          description: "Generate Markdown regulatory rulemaking brief.",
          sampleArgs: { query: "cybersecurity", significant_only: true }
        },
        {
          name: "list_federal_register_sources",
          description: "List Federal Register API endpoints.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 17,
      id: "website-tech-stack-headers-mcp",
      bin: "website-tech-stack-headers-mcp",
      name: "Website Tech Stack, Security Headers (A+-F) & AI Readiness MCP",
      category: "AppSec & GTM",
      apifyLive: true,
      newlyLive: true,
      sources: "Direct HTTP/HTML/TLS Sockets, /llms.txt, /robots.txt, JSON-LD",
      summary: "Newly live on Apify! Fingerprints 124+ tech stacks, grades security headers A+-F, and audits AI readiness.",
      tools: [
        {
          name: "fingerprint_websites",
          description: "Detect frameworks, CDNs, analytics, security headers (A+-F), and AI readiness across URLs.",
          sampleArgs: { urls: ["https://modelcontextprotocol.io"], checkSecurityHeaders: true, checkTls: true, checkAiReadiness: true }
        },
        {
          name: "audit_security_headers",
          description: "Grade CSP, HSTS, X-Frame-Options, and Referrer-Policy (A+ to F) for a URL.",
          sampleArgs: { url: "https://allengoldon.github.io/mcp-client-sandbox-tester/", checkTls: true }
        },
        {
          name: "check_ai_agent_readiness",
          description: "Evaluate /llms.txt and 14 AI crawler policies for a website.",
          sampleArgs: { url: "https://modelcontextprotocol.io", timeoutSeconds: 10 }
        },
        {
          name: "get_tech_stack_audit_brief",
          description: "Export Markdown tech stack and security posture dossier.",
          sampleArgs: { urls: ["https://github.com"] }
        },
        {
          name: "list_tech_signatures",
          description: "List built-in framework, CDN, and CMS fingerprint signatures.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 18,
      id: "saas-ai-statuspage-incident-radar-mcp",
      bin: "saas-ai-statuspage-incident-radar-mcp",
      name: "SaaS & AI Statuspage Outage & SLA Radar MCP",
      category: "SRE & Status",
      apifyLive: true,
      newlyLive: false,
      sources: "Official Statuspage v2 JSON (/api/v2/summary.json, /api/v2/incidents.json)",
      summary: "Monitors official Cloud, AI & SaaS Statuspage v2 incidents, degraded components, and 30d SLA (uvx ready).",
      tools: [
        {
          name: "analyze_saas_status_health",
          description: "Check live Statuspage v2 health, degraded components, and recent outages across vendors.",
          sampleArgs: { vendors: ["openai", "anthropic", "github", "cloudflare"], lookback_days: 30 }
        },
        {
          name: "lookup_vendor_status",
          description: "Inspect status summary and incident history for a single curated vendor.",
          sampleArgs: { vendor: "github", lookback_days: 14, include_incidents_history: true }
        },
        {
          name: "check_custom_statuspage_url",
          description: "Probe a custom public Statuspage v2 URL with SSRF protection.",
          sampleArgs: { url: "https://www.githubstatus.com", lookback_days: 30 }
        },
        {
          name: "get_saas_incident_brief",
          description: "Generate Markdown SRE vendor SLA & outage brief.",
          sampleArgs: { vendors: ["openai", "stripe"], lookback_days: 30 }
        },
        {
          name: "list_curated_statuspage_vendors",
          description: "List curated Cloud, AI & SaaS Statuspage v2 vendors.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 19,
      id: "github-repo-adoption-health-mcp",
      bin: "github-repo-adoption-health-mcp",
      name: "GitHub, npm, PyPI & deps.dev OSS Adoption Radar MCP",
      category: "OSS & DevTools",
      apifyLive: true,
      newlyLive: true,
      sources: "GitHub REST API, npm Registry/Downloads, PyPI/pypistats.org, Google deps.dev v3alpha",
      summary: "Newly live on Apify! Evaluates OSS repo velocity, npm/PyPI downloads, and deps.dev OpenSSF scorecard.",
      tools: [
        {
          name: "analyze_oss_adoption_health",
          description: "Score GitHub repo traction, npm/PyPI downloads, and Google deps.dev OpenSSF posture.",
          sampleArgs: { targets: ["modelcontextprotocol/python-sdk"], npm_packages: ["@modelcontextprotocol/sdk"] }
        },
        {
          name: "lookup_repo_traction",
          description: "Inspect GitHub stars, forks, release cadence, and linked package adoption.",
          sampleArgs: { repo: "modelcontextprotocol/python-sdk", pypi_package: "mcp" }
        },
        {
          name: "lookup_package_downloads",
          description: "Query npm or PyPI download stats and deps.dev advisories.",
          sampleArgs: { ecosystem: "npm", package_name: "zod", include_deps_dev: true }
        },
        {
          name: "get_oss_adoption_brief",
          description: "Generate Markdown OSS due-diligence & adoption brief.",
          sampleArgs: { targets: ["pydantic/pydantic"] }
        },
        {
          name: "list_oss_telemetry_sources",
          description: "List GitHub, npm, PyPI, and deps.dev telemetry endpoints.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 20,
      id: "llm-api-pricing-context-radar-mcp",
      bin: "llm-api-pricing-context-radar-mcp",
      name: "LLM API Pricing, Context & FinOps Radar MCP",
      category: "AI FinOps",
      apifyLive: true,
      newlyLive: true,
      sources: "OpenRouter /api/v1/models, LiteLLM model_prices_and_context_window.json",
      summary: "Newly live on Apify! Compares live LLM token pricing, context windows, and monthly workload costs.",
      tools: [
        {
          name: "analyze_llm_pricing_radar",
          description: "Compare live LLM token pricing, context lengths, and capabilities across providers.",
          sampleArgs: { providers: ["openai", "anthropic", "google", "deepseek"], query: "claude" }
        },
        {
          name: "lookup_model_pricing",
          description: "Look up live input/output/cached token rates and context limit for a model.",
          sampleArgs: { model: "claude-sonnet-4", monthly_calls: 10000, avg_input_tokens_per_call: 2000, avg_output_tokens_per_call: 600 }
        },
        {
          name: "estimate_monthly_workload_cost",
          description: "Rank cheapest qualifying models for a target monthly call & token volume.",
          sampleArgs: { monthly_calls: 100000, avg_input_tokens_per_call: 2500, avg_output_tokens_per_call: 500, require_tool_calling: true }
        },
        {
          name: "get_llm_pricing_brief",
          description: "Export Markdown FinOps LLM pricing benchmark brief.",
          sampleArgs: { providers: ["openai", "anthropic", "google"] }
        },
        {
          name: "list_pricing_radar_sources",
          description: "List live OpenRouter and LiteLLM pricing sources.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 21,
      id: "worldbank-macro-fx-country-radar-mcp",
      bin: "worldbank-macro-fx-country-radar-mcp",
      name: "World Bank Macro & ECB FX Market-Sizing Radar MCP",
      category: "Macro & FX",
      apifyLive: false,
      newlyLive: false,
      sources: "World Bank /v2/, Frankfurter ECB FX /v1/, REST Countries /v3.1/",
      summary: "Country macro-market sizing, GDP/inflation indicators, and ECB FX volatility metrics (uvx ready).",
      tools: [
        {
          name: "analyze_country_macro_markets",
          description: "Score target countries on GDP, inflation, purchasing power, and ECB FX stability.",
          sampleArgs: { countries: ["DE", "JP", "GB", "US"], base_currency: "USD", reference_saas_price_usd: 49 }
        },
        {
          name: "get_country_macro_profile",
          description: "Fetch macro indicators and PPP pricing localization hints for one country.",
          sampleArgs: { country: "DE", base_currency: "USD", reference_saas_price_usd: 49 }
        },
        {
          name: "get_ecb_fx_rates_and_volatility",
          description: "Query European Central Bank FX rates and 30d/90d volatility.",
          sampleArgs: { base_currency: "USD", currencies: ["EUR", "JPY", "GBP"], lookback_days: 90 }
        },
        {
          name: "get_macro_market_brief",
          description: "Export Markdown international SaaS expansion brief.",
          sampleArgs: { countries: ["DE", "JP"] }
        },
        {
          name: "list_macro_radar_sources",
          description: "List World Bank, ECB Frankfurter, and REST Countries endpoints.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 22,
      id: "scholarly-openalex-crossref-radar-mcp",
      bin: "scholarly-openalex-crossref-radar-mcp",
      name: "Scholarly Papers, Citations & Funder Radar MCP",
      category: "Academic Intel",
      apifyLive: true,
      newlyLive: false,
      sources: "OpenAlex (/works, /authors, /institutions, /funders), Crossref /works",
      summary: "Zero-config academic paper search, DOI citation graph, and grant funder discovery (Apify Live & uvx ready).",
      tools: [
        {
          name: "search_scholarly_papers",
          description: "Search OpenAlex and Crossref for peer-reviewed papers, citations, and open-access PDFs.",
          sampleArgs: { query: "large language model tool use", min_year: 2023, min_citations: 10 }
        },
        {
          name: "lookup_doi_citation_funder",
          description: "Resolve citation velocity and grant funder metadata for an exact DOI.",
          sampleArgs: { doi: "10.1038/s41586-021-03819-2" }
        },
        {
          name: "search_openalex_entities",
          description: "Search OpenAlex authors, institutions, or funding agencies.",
          sampleArgs: { entity_type: "funders", query: "National Science Foundation", max_results: 5 }
        },
        {
          name: "get_scholarly_research_brief",
          description: "Generate Markdown academic literature & funder intelligence brief.",
          sampleArgs: { query: "retrieval augmented generation" }
        },
        {
          name: "list_scholarly_radar_sources",
          description: "List OpenAlex and Crossref API endpoints.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 23,
      id: "rdap-asn-bgp-whois-radar-mcp",
      bin: "rdap-asn-bgp-whois-radar-mcp",
      name: "IANA/RIR RDAP + RIPEstat ASN/RPKI & DNS KYB Radar MCP",
      category: "Security & KYB",
      apifyLive: true,
      newlyLive: false,
      sources: "IANA/RIR RDAP (rdap.org), RIPEstat (network-info, rpki-validation), Google Public DNS",
      summary: "Domain & IP KYB trust scoring (0-100), RPKI route origin validation, ASN ownership & DNS posture (Apify Live & uvx ready).",
      tools: [
        {
          name: "analyze_domain_kyb_trust",
          description: "Score domain age, RDAP registrar metadata, ASN ownership, RPKI validity, and DNS trust.",
          sampleArgs: { domains: ["github.com", "cloudflare.com"] }
        },
        {
          name: "lookup_ip_asn_rpki",
          description: "Resolve BGP prefix, Autonomous System Number, and RPKI ROA validation status.",
          sampleArgs: { ip: "1.1.1.1" }
        },
        {
          name: "list_rdap_radar_sources",
          description: "List official RDAP, RIPEstat, and Google Public DNS endpoints.",
          sampleArgs: {}
        }
      ]
    },
    {
      num: 24,
      id: "container-image-osv-dockerhub-radar-mcp",
      bin: "container-image-osv-dockerhub-radar-mcp",
      name: "Docker Hub v2 + Google OSV & CISA KEV Container Radar MCP",
      category: "DevSecOps & Containers",
      apifyLive: true,
      newlyLive: false,
      sources: "Docker Hub Registry v2 API, Google OSV (/v1/querybatch), U.S. CISA KEV Catalog",
      summary: "Multi-arch amd64/arm64 audit, digest drift vs :latest, Dockerfile & CycloneDX/SPDX SBOM CVE/KEV scoring (Apify Live & uvx ready).",
      tools: [
        {
          name: "audit_container_images",
          description: "Inspect Docker Hub tags, multi-arch manifests, digest drift vs :latest, and image trust score.",
          sampleArgs: { images: ["library/python:3.12-slim", "library/nginx:alpine"] }
        },
        {
          name: "audit_dockerfile_or_sbom_cves",
          description: "Match pinned Dockerfile or CycloneDX/SPDX SBOM dependencies against Google OSV & CISA KEV.",
          sampleArgs: { packages: [{ ecosystem: "PyPI", name: "requests", version: "2.31.0" }] }
        },
        {
          name: "list_container_radar_sources",
          description: "List Docker Hub v2, Google OSV, and CISA KEV API endpoints.",
          sampleArgs: {}
        }
      ]
    }
  ];

  var CLIENT_DEFINITIONS = {
    "vscode": {
      id: "vscode",
      name: "VS Code",
      rootKey: "servers",
      filename: ".vscode/mcp.json",
      paths: [
        "Workspace: .vscode/mcp.json",
        "User profile: MCP: Open User Configuration"
      ],
      note: "VS Code uses top-level \"servers\" with explicit \"type\": \"http\" or \"stdio\"."
    },
    "claude-desktop": {
      id: "claude-desktop",
      name: "Claude Desktop",
      rootKey: "mcpServers",
      filename: "claude_desktop_config.json",
      paths: [
        "macOS: ~/Library/Application Support/Claude/claude_desktop_config.json",
        "Windows: %APPDATA%\\Claude\\claude_desktop_config.json",
        "Linux: ~/.config/Claude/claude_desktop_config.json"
      ],
      note: "Uses npx mcp-remote for Apify Streamable HTTP or uvx stdio directly in claude_desktop_config.json."
    },
    "cursor": {
      id: "cursor",
      name: "Cursor",
      rootKey: "mcpServers",
      filename: ".cursor/mcp.json",
      paths: [
        "Project: .cursor/mcp.json",
        "Global: ~/.cursor/mcp.json"
      ],
      note: "Supports native Streamable HTTP with url + Authorization Bearer header."
    },
    "windsurf": {
      id: "windsurf",
      name: "Windsurf",
      rootKey: "mcpServers",
      filename: "mcp_config.json",
      paths: [
        "Global: ~/.codeium/windsurf/mcp_config.json"
      ],
      note: "Windsurf expects \"serverUrl\" instead of \"url\" for remote HTTP endpoints."
    },
    "cline": {
      id: "cline",
      name: "Cline",
      rootKey: "mcpServers",
      filename: "cline_mcp_settings.json",
      paths: [
        "Extension: cline_mcp_settings.json (MCP Servers -> Configure)"
      ],
      note: "Uses \"type\": \"streamableHttp\" with url, headers, disabled: false, and autoApprove: []."
    }
  };

  var APIFY_PROFILE_BASE = "https://apify.com/devpulse_labs";

  function enrichServer(raw) {
    return {
      num: raw.num,
      id: raw.id,
      bin: raw.bin,
      name: raw.name,
      category: raw.category,
      apifyLive: Boolean(raw.apifyLive),
      newlyLive: Boolean(raw.newlyLive),
      sources: raw.sources,
      summary: raw.summary,
      tools: raw.tools.slice(),
      apifyUrl: APIFY_PROFILE_BASE + "/" + raw.id,
      hostedUrl: "https://mcp.apify.com/?actors=devpulse_labs/" + raw.id,
      githubUrl: "https://github.com/allengoldon/" + raw.id,
      uvxArgs: ["--from", "git+https://github.com/allengoldon/" + raw.id, raw.bin, "--mcp"],
      uvxCommand: "uvx --from git+https://github.com/allengoldon/" + raw.id + " " + raw.bin + " --mcp"
    };
  }

  var ENRICHED_CATALOG = DEVPULSE_MCP_CATALOG.map(enrichServer);

  function getAllServers() {
    return ENRICHED_CATALOG.slice();
  }

  function getLiveApifyServers() {
    return ENRICHED_CATALOG.filter(function (s) { return s.apifyLive; });
  }

  function getNewlyLiveServers() {
    return ENRICHED_CATALOG.filter(function (s) { return s.newlyLive; });
  }

  function getServerById(serverId) {
    for (var i = 0; i < ENRICHED_CATALOG.length; i += 1) {
      if (ENRICHED_CATALOG[i].id === serverId) {
        return ENRICHED_CATALOG[i];
      }
    }
    return null;
  }

  function filterServers(query, onlyLiveApify, category) {
    var q = String(query || "").trim().toLowerCase();
    var cat = String(category || "").trim().toLowerCase();
    return ENRICHED_CATALOG.filter(function (s) {
      if (onlyLiveApify && !s.apifyLive) {
        return false;
      }
      if (cat && cat !== "all" && s.category.toLowerCase() !== cat) {
        return false;
      }
      if (!q) {
        return true;
      }
      var hay = (s.id + " " + s.name + " " + s.category + " " + s.sources + " " + s.summary + " " + s.tools.map(function (t) { return t.name; }).join(" ")).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function getCategories() {
    var seen = {};
    var out = [];
    for (var i = 0; i < ENRICHED_CATALOG.length; i += 1) {
      var cat = ENRICHED_CATALOG[i].category;
      if (!seen[cat]) {
        seen[cat] = true;
        out.push(cat);
      }
    }
    return out;
  }

  function normalizeRequestId(rawId) {
    if (typeof rawId === "number" && isFinite(rawId)) {
      return Math.floor(rawId);
    }
    var str = String(rawId === undefined || rawId === null ? "1" : rawId).trim();
    if (!str) {
      return 1;
    }
    if (/^-?\d+$/.test(str)) {
      return parseInt(str, 10);
    }
    return str;
  }

  function buildInitializePayload(opts) {
    var o = opts || {};
    return {
      jsonrpc: "2.0",
      id: normalizeRequestId(o.id !== undefined ? o.id : 1),
      method: "initialize",
      params: {
        protocolVersion: String(o.protocolVersion || "2025-03-26"),
        capabilities: {
          roots: { listChanged: false }
        },
        clientInfo: {
          name: String(o.clientName || "devpulse-mcp-sandbox"),
          version: String(o.clientVersion || "1.0.0")
        }
      }
    };
  }

  function buildInitializedNotification() {
    return {
      jsonrpc: "2.0",
      method: "notifications/initialized"
    };
  }

  function buildToolsListPayload(opts) {
    var o = opts || {};
    return {
      jsonrpc: "2.0",
      id: normalizeRequestId(o.id !== undefined ? o.id : 2),
      method: "tools/list",
      params: {}
    };
  }

  function buildToolsCallPayload(serverId, toolName, customArgsOrText, opts) {
    var o = opts || {};
    var srv = getServerById(serverId) || ENRICHED_CATALOG[0];
    var tool = null;
    for (var i = 0; i < srv.tools.length; i += 1) {
      if (srv.tools[i].name === toolName) {
        tool = srv.tools[i];
        break;
      }
    }
    if (!tool) {
      tool = srv.tools[0];
    }

    var argsObj = tool.sampleArgs || {};
    if (customArgsOrText !== undefined && customArgsOrText !== null && customArgsOrText !== "") {
      if (typeof customArgsOrText === "string") {
        var parsed = JSON.parse(customArgsOrText);
        if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
          throw new Error("tools/call params.arguments must be a JSON object.");
        }
        argsObj = parsed;
      } else if (typeof customArgsOrText === "object" && !Array.isArray(customArgsOrText)) {
        argsObj = customArgsOrText;
      } else {
        throw new Error("tools/call params.arguments must be a JSON object.");
      }
    }

    return {
      jsonrpc: "2.0",
      id: normalizeRequestId(o.id !== undefined ? o.id : 3),
      method: "tools/call",
      params: {
        name: tool.name,
        arguments: argsObj
      }
    };
  }

  function buildJsonRpcPayload(method, serverId, toolName, customArgsOrText, opts) {
    var m = String(method || "tools/call").trim();
    if (m === "initialize") {
      return buildInitializePayload(opts);
    }
    if (m === "notifications/initialized") {
      return buildInitializedNotification();
    }
    if (m === "tools/list") {
      return buildToolsListPayload(opts);
    }
    if (m === "tools/call") {
      return buildToolsCallPayload(serverId, toolName, customArgsOrText, opts);
    }
    throw new Error("Unsupported MCP JSON-RPC method: " + m);
  }

  function shellSingleQuote(str) {
    return "'" + String(str).replace(/'/g, "'\"'\"'") + "'";
  }

  function resolveHostedActorSlugs(serverIds) {
    var list = Array.isArray(serverIds) ? serverIds : [serverIds];
    var slugs = [];
    var seen = {};
    for (var i = 0; i < list.length; i += 1) {
      var srv = getServerById(list[i]);
      if (srv && srv.apifyLive && !seen[srv.id]) {
        seen[srv.id] = true;
        slugs.push("devpulse_labs/" + srv.id);
      }
    }
    if (slugs.length === 0) {
      var fallback = getLiveApifyServers()[0];
      slugs.push("devpulse_labs/" + fallback.id);
    }
    return slugs;
  }

  function buildHostedMcpUrl(serverIds) {
    return "https://mcp.apify.com/?actors=" + resolveHostedActorSlugs(serverIds).join(",");
  }

  function buildCurlStreamableHttpCommand(serverIds, payloadObj, opts) {
    var o = opts || {};
    var endpoint = buildHostedMcpUrl(serverIds);
    var tokenPlaceholder = String(o.tokenPlaceholder || "$APIFY_TOKEN").trim() || "$APIFY_TOKEN";
    var compactJson = JSON.stringify(payloadObj);
    var lines = [
      "curl -sS -X POST " + shellSingleQuote(endpoint) + " \\",
      "  -H \"Authorization: Bearer " + tokenPlaceholder + "\" \\",
      "  -H \"Content-Type: application/json\" \\",
      "  -H \"Accept: application/json, text/event-stream\" \\"
    ];
    if (o.sessionId) {
      lines.push("  -H \"Mcp-Session-Id: " + String(o.sessionId).trim() + "\" \\");
    }
    lines.push("  --data-raw " + shellSingleQuote(compactJson));
    return lines.join("\n");
  }

  function buildStdioPipeCommand(serverId, payloadObj, opts) {
    var srv = getServerById(serverId) || ENRICHED_CATALOG[0];
    var initReq = JSON.stringify(buildInitializePayload(opts));
    var inited = JSON.stringify(buildInitializedNotification());
    var callReq = JSON.stringify(payloadObj);
    if (payloadObj && payloadObj.method === "initialize") {
      return "printf '%s\\n' " + shellSingleQuote(initReq) + " | " + srv.uvxCommand;
    }
    return (
      "printf '%s\\n%s\\n%s\\n' " +
      shellSingleQuote(initReq) + " " +
      shellSingleQuote(inited) + " " +
      shellSingleQuote(callReq) + " | " +
      srv.uvxCommand
    );
  }

  function buildClientConfig(clientId, serverIds, transportMode, opts) {
    var o = opts || {};
    var client = CLIENT_DEFINITIONS[clientId] || CLIENT_DEFINITIONS.vscode;
    var mode = String(transportMode || "hosted-apify");
    var tokenValue = String(o.apiToken || "YOUR_APIFY_TOKEN").trim() || "YOUR_APIFY_TOKEN";
    var selected = [];
    var seen = {};
    var inputList = Array.isArray(serverIds) ? serverIds : [serverIds];
    for (var i = 0; i < inputList.length; i += 1) {
      var s = getServerById(inputList[i]);
      if (s && !seen[s.id]) {
        seen[s.id] = true;
        selected.push(s);
      }
    }
    if (selected.length === 0) {
      selected.push(ENRICHED_CATALOG[0]);
    }

    var serversMap = {};
    var rootObj = {};
    rootObj[client.rootKey] = serversMap;

    if (mode === "apify-bridge") {
      var liveSlugs = [];
      for (var k = 0; k < selected.length; k += 1) {
        if (selected[k].apifyLive) {
          liveSlugs.push("devpulse_labs/" + selected[k].id);
        }
      }
      if (liveSlugs.length === 0) {
        throw new Error("Select at least one live Apify Hosted MCP server for Apify bridge mode.");
      }
      var bridgeEntry = {
        command: "npx",
        args: ["-y", "@apify/actors-mcp-server", "--actors", liveSlugs.join(",")],
        env: { APIFY_TOKEN: tokenValue }
      };
      if (client.id === "vscode") {
        bridgeEntry.type = "stdio";
      }
      serversMap["devpulse-apify-actors"] = bridgeEntry;
      return rootObj;
    }

    for (var j = 0; j < selected.length; j += 1) {
      var srv = selected[j];
      if (mode === "uvx-stdio") {
        var stdioEntry = {
          command: "uvx",
          args: srv.uvxArgs.slice()
        };
        if (client.id === "vscode") {
          stdioEntry.type = "stdio";
        } else if (client.id === "cline") {
          stdioEntry.disabled = false;
          stdioEntry.autoApprove = [];
        }
        serversMap[srv.id] = stdioEntry;
      } else {
        if (!srv.apifyLive) {
          continue;
        }
        if (client.id === "vscode") {
          serversMap[srv.id] = {
            type: "http",
            url: srv.hostedUrl,
            headers: {
              Authorization: "Bearer " + tokenValue
            }
          };
        } else if (client.id === "cursor") {
          serversMap[srv.id] = {
            url: srv.hostedUrl,
            headers: {
              Authorization: "Bearer " + tokenValue
            }
          };
        } else if (client.id === "windsurf") {
          serversMap[srv.id] = {
            serverUrl: srv.hostedUrl,
            headers: {
              Authorization: "Bearer " + tokenValue
            }
          };
        } else if (client.id === "cline") {
          serversMap[srv.id] = {
            type: "streamableHttp",
            url: srv.hostedUrl,
            headers: {
              Authorization: "Bearer " + tokenValue
            },
            disabled: false,
            autoApprove: []
          };
        } else {
          // claude-desktop
          serversMap[srv.id] = {
            command: "npx",
            args: [
              "-y",
              "mcp-remote",
              srv.hostedUrl,
              "--header",
              "Authorization: Bearer " + tokenValue
            ]
          };
        }
      }
    }

    if (mode === "hosted-apify" && Object.keys(serversMap).length === 0) {
      throw new Error("None of the selected servers are live on Apify Store yet. Switch to uvx-stdio mode or select from the 23 live Apify MCPs.");
    }

    return rootObj;
  }

  function validateJsonRpcMessage(rawText) {
    var errors = [];
    var warnings = [];
    var parsed = null;
    var text = String(rawText || "").trim();

    if (!text) {
      return { valid: false, errors: ["Payload is empty."], warnings: [], parsed: null, messageKind: "invalid" };
    }

    try {
      parsed = JSON.parse(text);
    } catch (err) {
      return { valid: false, errors: ["Invalid JSON syntax: " + err.message], warnings: [], parsed: null, messageKind: "invalid" };
    }

    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { valid: false, errors: ["MCP JSON-RPC 2.0 message must be a JSON object."], warnings: [], parsed: parsed, messageKind: "invalid" };
    }

    if (parsed.jsonrpc !== "2.0") {
      errors.push("Missing or invalid \"jsonrpc\" field (must equal \"2.0\").");
    }

    var hasMethod = typeof parsed.method === "string" && parsed.method.length > 0;
    var hasResult = Object.prototype.hasOwnProperty.call(parsed, "result");
    var hasError = Object.prototype.hasOwnProperty.call(parsed, "error");
    var hasId = Object.prototype.hasOwnProperty.call(parsed, "id");
    var messageKind = "unknown";

    if (hasMethod) {
      if (hasId) {
        messageKind = "request";
        if (parsed.id === null || (typeof parsed.id !== "string" && typeof parsed.id !== "number")) {
          errors.push("Request \"id\" must be a non-null string or integer.");
        }
      } else {
        messageKind = "notification";
      }

      if (parsed.method === "initialize") {
        if (!parsed.params || typeof parsed.params !== "object") {
          errors.push("initialize request requires a \"params\" object.");
        } else {
          if (!parsed.params.protocolVersion) {
            errors.push("initialize params missing \"protocolVersion\" (e.g. \"2025-03-26\").");
          }
          if (!parsed.params.clientInfo || typeof parsed.params.clientInfo !== "object" || !parsed.params.clientInfo.name) {
            warnings.push("initialize params should include clientInfo.name and clientInfo.version.");
          }
        }
      } else if (parsed.method === "tools/call") {
        if (!parsed.params || typeof parsed.params !== "object" || Array.isArray(parsed.params)) {
          errors.push("tools/call requires a \"params\" object with \"name\" and \"arguments\".");
        } else {
          if (typeof parsed.params.name !== "string" || !parsed.params.name.trim()) {
            errors.push("tools/call params.name must be a non-empty tool name string.");
          }
          if (parsed.params.arguments !== undefined && (parsed.params.arguments === null || typeof parsed.params.arguments !== "object" || Array.isArray(parsed.params.arguments))) {
            errors.push("tools/call params.arguments must be a JSON object when provided.");
          }
        }
      }
    } else if (hasResult || hasError) {
      messageKind = "response";
      if (!hasId) {
        errors.push("JSON-RPC 2.0 response must include \"id\".");
      }
      if (hasResult && hasError) {
        errors.push("Response cannot contain both \"result\" and \"error\".");
      }
    } else {
      errors.push("Object must specify \"method\" (request/notification) or \"result\"/\"error\" (response).");
    }

    return {
      valid: errors.length === 0,
      errors: errors,
      warnings: warnings,
      parsed: parsed,
      messageKind: messageKind
    };
  }

  function simulateDryRunResponse(serverId, method, toolName, requestId) {
    var srv = getServerById(serverId) || ENRICHED_CATALOG[0];
    var idVal = normalizeRequestId(requestId !== undefined ? requestId : 1);
    var m = String(method || "tools/call");

    if (m === "initialize") {
      return {
        jsonrpc: "2.0",
        id: idVal,
        result: {
          protocolVersion: "2025-03-26",
          capabilities: {
            tools: { listChanged: false }
          },
          serverInfo: {
            name: srv.id,
            version: "0.1.0"
          }
        }
      };
    }

    if (m === "notifications/initialized") {
      return {
        note: "JSON-RPC notifications do not emit a response envelope on stdio or HTTP (HTTP 202 Accepted)."
      };
    }

    if (m === "tools/list") {
      return {
        jsonrpc: "2.0",
        id: idVal,
        result: {
          tools: srv.tools.map(function (t) {
            return {
              name: t.name,
              description: t.description,
              inputSchema: {
                type: "object",
                properties: Object.keys(t.sampleArgs || {}).reduce(function (acc, k) {
                  acc[k] = { type: Array.isArray(t.sampleArgs[k]) ? "array" : typeof t.sampleArgs[k] };
                  return acc;
                }, {})
              }
            };
          })
        }
      };
    }

    var selectedTool = srv.tools[0];
    for (var i = 0; i < srv.tools.length; i += 1) {
      if (srv.tools[i].name === toolName) {
        selectedTool = srv.tools[i];
        break;
      }
    }

    return {
      jsonrpc: "2.0",
      id: idVal,
      result: {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              dry_run_preview: true,
              server: srv.id,
              tool: selectedTool.name,
              transport_ready: srv.apifyLive ? ["apify_streamable_http", "uvx_stdio"] : ["uvx_stdio"],
              sample_arguments: selectedTool.sampleArgs,
              apify_store: srv.apifyUrl,
              note: "Offline CSP sandbox preview. Execute the generated curl or uvx command locally for live public API output."
            }, null, 2)
          }
        ],
        isError: false
      }
    };
  }

  var api = {
    DEVPULSE_MCP_CATALOG: ENRICHED_CATALOG,
    CLIENT_DEFINITIONS: CLIENT_DEFINITIONS,
    getAllServers: getAllServers,
    getLiveApifyServers: getLiveApifyServers,
    getNewlyLiveServers: getNewlyLiveServers,
    getServerById: getServerById,
    filterServers: filterServers,
    getCategories: getCategories,
    buildInitializePayload: buildInitializePayload,
    buildInitializedNotification: buildInitializedNotification,
    buildToolsListPayload: buildToolsListPayload,
    buildToolsCallPayload: buildToolsCallPayload,
    buildJsonRpcPayload: buildJsonRpcPayload,
    buildHostedMcpUrl: buildHostedMcpUrl,
    buildCurlStreamableHttpCommand: buildCurlStreamableHttpCommand,
    buildStdioPipeCommand: buildStdioPipeCommand,
    buildClientConfig: buildClientConfig,
    validateJsonRpcMessage: validateJsonRpcMessage,
    simulateDryRunResponse: simulateDryRunResponse
  };

  globalScope.SandboxCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
