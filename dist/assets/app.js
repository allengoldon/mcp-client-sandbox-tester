(function () {
  "use strict";

  var Core = window.SandboxCore;
  if (!Core) {
    return;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }
    return node;
  }

  function showToast(msg) {
    var old = document.getElementById("sandbox-toast");
    if (old && old.parentNode) {
      old.parentNode.removeChild(old);
    }
    var toast = el("div", "toast", msg);
    toast.id = "sandbox-toast";
    document.body.appendChild(toast);
    setTimeout(function () {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 2200);
  }

  function copyText(text, label) {
    var str = String(text || "");
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(str).then(function () {
        showToast("Copied " + (label || "text") + " to clipboard");
      }, function () {
        fallbackCopy(str, label);
      });
    } else {
      fallbackCopy(str, label);
    }
  }

  function fallbackCopy(str, label) {
    var area = el("textarea", "sr-only-copy");
    area.value = str;
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      showToast("Copied " + (label || "text") + " to clipboard");
    } catch (err) {
      showToast("Copy failed: select output manually");
    }
    if (area.parentNode) {
      area.parentNode.removeChild(area);
    }
  }

  function downloadFile(filename, content, mimeType) {
    var blob = new Blob([String(content || "")], { type: mimeType || "application/json;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = el("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    if (a.parentNode) {
      a.parentNode.removeChild(a);
    }
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function initTheme() {
    var btn = document.getElementById("sandbox-theme-toggle");
    var saved = "";
    try {
      saved = localStorage.getItem("devpulse_sandbox_theme") || "";
    } catch (err) {
      saved = "";
    }
    if (saved === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    }
    if (btn) {
      btn.textContent = document.documentElement.getAttribute("data-theme") === "dark" ? "Light Mode" : "Dark Mode";
      btn.addEventListener("click", function () {
        var isDark = document.documentElement.getAttribute("data-theme") === "dark";
        var next = isDark ? "light" : "dark";
        if (next === "dark") {
          document.documentElement.setAttribute("data-theme", "dark");
        } else {
          document.documentElement.removeAttribute("data-theme");
        }
        btn.textContent = next === "dark" ? "Light Mode" : "Dark Mode";
        try {
          localStorage.setItem("devpulse_sandbox_theme", next);
        } catch (err) {
          // ignore storage denial
        }
      });
    }
  }

  var state = {
    activeTab: "rpc",
    rpcServerId: "openfda-regulatory-radar-mcp",
    rpcMethod: "tools/call",
    rpcToolName: "search_fda_regulatory_signals",
    rpcRequestId: "1",
    rpcProtocolVersion: "2025-03-26",
    rpcArgsText: "",
    rpcTokenPlaceholder: "$APIFY_TOKEN",
    cfgClientId: "vscode",
    cfgTransport: "hosted-apify",
    cfgToken: "YOUR_APIFY_TOKEN",
    cfgSelectedIds: [
      "openfda-regulatory-radar-mcp",
      "sec-edgar-13f-8k-radar-mcp",
      "website-tech-stack-headers-mcp",
      "github-repo-adoption-health-mcp",
      "llm-api-pricing-context-radar-mcp"
    ],
    cfgFilter: "",
    launcherQuery: "",
    launcherOnlyLive: false,
    launcherCategory: "all"
  };

  function syncDefaultArgsForSelection() {
    var srv = Core.getServerById(state.rpcServerId) || Core.getAllServers()[0];
    if (!srv) {
      return;
    }
    var tool = srv.tools[0];
    for (var i = 0; i < srv.tools.length; i += 1) {
      if (srv.tools[i].name === state.rpcToolName) {
        tool = srv.tools[i];
        break;
      }
    }
    state.rpcToolName = tool.name;
    state.rpcArgsText = JSON.stringify(tool.sampleArgs || {}, null, 2);
  }

  function renderRpcPanel(container) {
    container.replaceChildren();
    var card = el("div", "card");

    var headerRow = el("div", "toolbar-row");
    headerRow.appendChild(el("h2", "pane-title", "1. Interactive MCP JSON-RPC 2.0 Request & curl Streamable HTTP Builder"));

    var presetGroup = el("div", "btn-group");
    presetGroup.appendChild(el("span", "muted-small", "Newly Live Presets:"));
    var presets = [
      { label: "#15 OpenFDA", id: "openfda-regulatory-radar-mcp", tool: "search_fda_regulatory_signals" },
      { label: "#14 SEC EDGAR", id: "sec-edgar-13f-8k-radar-mcp", tool: "search_sec_edgar_filings" },
      { label: "#17 Tech Stack", id: "website-tech-stack-headers-mcp", tool: "fingerprint_websites" },
      { label: "#19 GitHub OSS", id: "github-repo-adoption-health-mcp", tool: "analyze_oss_adoption_health" },
      { label: "#20 LLM Pricing", id: "llm-api-pricing-context-radar-mcp", tool: "estimate_monthly_workload_cost" }
    ];
    presets.forEach(function (p) {
      var b = el("button", "btn btn-sm", p.label);
      b.type = "button";
      b.addEventListener("click", function () {
        state.rpcServerId = p.id;
        state.rpcMethod = "tools/call";
        state.rpcToolName = p.tool;
        syncDefaultArgsForSelection();
        renderRpcPanel(container);
      });
      presetGroup.appendChild(b);
    });
    headerRow.appendChild(presetGroup);
    card.appendChild(headerRow);

    var formGrid = el("div", "form-grid");

    // Server select
    var fgServer = el("div", "field-group");
    var lblServer = el("label", "", "MCP Server (18 Live Apify + 4 uvx-Only)");
    lblServer.setAttribute("for", "rpc-server-select");
    var selServer = el("select", "select-input");
    selServer.id = "rpc-server-select";
    Core.getAllServers().forEach(function (s) {
      var tag = s.newlyLive ? "[NEWLY LIVE APIFY]" : (s.apifyLive ? "[LIVE APIFY]" : "[UVX STDIO]");
      var opt = el("option", "", "#" + s.num + " " + s.id + " " + tag);
      opt.value = s.id;
      if (s.id === state.rpcServerId) {
        opt.selected = true;
      }
      selServer.appendChild(opt);
    });
    fgServer.appendChild(lblServer);
    fgServer.appendChild(selServer);
    formGrid.appendChild(fgServer);

    // Method select
    var fgMethod = el("div", "field-group");
    var lblMethod = el("label", "", "JSON-RPC 2.0 Method");
    lblMethod.setAttribute("for", "rpc-method-select");
    var selMethod = el("select", "select-input");
    selMethod.id = "rpc-method-select";
    ["initialize", "notifications/initialized", "tools/list", "tools/call"].forEach(function (m) {
      var opt = el("option", "", m);
      opt.value = m;
      if (m === state.rpcMethod) {
        opt.selected = true;
      }
      selMethod.appendChild(opt);
    });
    fgMethod.appendChild(lblMethod);
    fgMethod.appendChild(selMethod);
    formGrid.appendChild(fgMethod);

    // Tool select
    var srv = Core.getServerById(state.rpcServerId) || Core.getAllServers()[0];
    var fgTool = el("div", "field-group");
    var lblTool = el("label", "", "Target Tool (for tools/call)");
    lblTool.setAttribute("for", "rpc-tool-select");
    var selTool = el("select", "select-input");
    selTool.id = "rpc-tool-select";
    srv.tools.forEach(function (t) {
      var opt = el("option", "", t.name);
      opt.value = t.name;
      if (t.name === state.rpcToolName) {
        opt.selected = true;
      }
      selTool.appendChild(opt);
    });
    fgTool.appendChild(lblTool);
    fgTool.appendChild(selTool);
    formGrid.appendChild(fgTool);

    // Request ID & Token
    var fgId = el("div", "field-group");
    var lblId = el("label", "", "Request ID & Protocol Version");
    lblId.setAttribute("for", "rpc-id-input");
    var idInput = el("input", "text-input mono");
    idInput.id = "rpc-id-input";
    idInput.type = "text";
    idInput.value = state.rpcRequestId;
    fgId.appendChild(lblId);
    fgId.appendChild(idInput);
    formGrid.appendChild(fgId);

    var fgToken = el("div", "field-group");
    var lblToken = el("label", "", "Apify Token Placeholder (local only)");
    lblToken.setAttribute("for", "rpc-token-input");
    var tokenInput = el("input", "text-input mono");
    tokenInput.id = "rpc-token-input";
    tokenInput.type = "text";
    tokenInput.value = state.rpcTokenPlaceholder;
    fgToken.appendChild(lblToken);
    fgToken.appendChild(tokenInput);
    formGrid.appendChild(fgToken);

    card.appendChild(formGrid);

    // Server summary + direct links
    var metaLine = el("div", "privacy-banner mt-xs");
    var metaText = el("span", "", "#" + srv.num + " " + srv.name + " · Sources: " + srv.sources);
    var metaLinks = el("div", "btn-group");
    if (srv.apifyLive) {
      var aStore = el("a", "btn btn-sm", "Apify Store");
      aStore.href = srv.apifyUrl;
      aStore.target = "_blank";
      aStore.rel = "sponsored noopener noreferrer";
      var aHosted = el("a", "btn btn-sm btn-primary", "Hosted MCP Endpoint");
      aHosted.href = srv.hostedUrl;
      aHosted.target = "_blank";
      aHosted.rel = "sponsored noopener noreferrer";
      metaLinks.appendChild(aStore);
      metaLinks.appendChild(aHosted);
    } else {
      metaLinks.appendChild(el("span", "badge badge-warn", "Apify Rollout Pending · uvx Ready"));
    }
    var aGit = el("a", "btn btn-sm", "GitHub Repo");
    aGit.href = srv.githubUrl;
    aGit.target = "_blank";
    aGit.rel = "noopener noreferrer";
    metaLinks.appendChild(aGit);
    metaLine.appendChild(metaText);
    metaLine.appendChild(metaLinks);
    card.appendChild(metaLine);

    // Two-column editor + output
    var grid = el("div", "workbench-grid mt-sm");

    // Left: arguments + validator input
    var leftPane = el("div", "editor-pane");
    var leftHead = el("div", "editor-header");
    var leftLbl = el("label", "editor-label", "Tool Arguments JSON (editable)");
    leftLbl.setAttribute("for", "rpc-args-textarea");
    var resetArgsBtn = el("button", "btn btn-sm", "Reset Sample Args");
    resetArgsBtn.type = "button";
    leftHead.appendChild(leftLbl);
    leftHead.appendChild(resetArgsBtn);
    leftPane.appendChild(leftHead);

    var argsArea = el("textarea", "code-textarea compact");
    argsArea.id = "rpc-args-textarea";
    argsArea.value = state.rpcArgsText;
    leftPane.appendChild(argsArea);

    var statusAlert = el("div", "status-alert is-ok", "Valid JSON-RPC 2.0 payload ready.");
    leftPane.appendChild(statusAlert);

    var simHead = el("div", "editor-header mt-xs");
    simHead.appendChild(el("span", "editor-label", "Offline Dry-Run Simulated Response Preview"));
    leftPane.appendChild(simHead);

    var simArea = el("textarea", "code-textarea compact output-area");
    simArea.id = "rpc-sim-output";
    simArea.readOnly = true;
    leftPane.appendChild(simArea);

    grid.appendChild(leftPane);

    // Right: generated JSON-RPC payload + curl + uvx stdio
    var rightPane = el("div", "editor-pane");
    var payloadHead = el("div", "editor-header");
    payloadHead.appendChild(el("span", "editor-label", "Generated JSON-RPC 2.0 Request"));
    var payloadBtns = el("div", "btn-group");
    var copyPayloadBtn = el("button", "btn btn-sm btn-primary", "Copy JSON-RPC");
    copyPayloadBtn.type = "button";
    var dlPayloadBtn = el("button", "btn btn-sm", "Download .json");
    dlPayloadBtn.type = "button";
    payloadBtns.appendChild(copyPayloadBtn);
    payloadBtns.appendChild(dlPayloadBtn);
    payloadHead.appendChild(payloadBtns);
    rightPane.appendChild(payloadHead);

    var payloadOut = el("textarea", "code-textarea compact output-area");
    payloadOut.id = "rpc-payload-output";
    payloadOut.readOnly = true;
    rightPane.appendChild(payloadOut);

    var curlHead = el("div", "editor-header mt-xs");
    curlHead.appendChild(el("span", "editor-label", "Apify Streamable HTTP curl Command"));
    var copyCurlBtn = el("button", "btn btn-sm", "Copy curl");
    copyCurlBtn.type = "button";
    curlHead.appendChild(copyCurlBtn);
    rightPane.appendChild(curlHead);

    var curlOut = el("textarea", "code-textarea compact output-area");
    curlOut.id = "rpc-curl-output";
    curlOut.readOnly = true;
    rightPane.appendChild(curlOut);

    var uvxHead = el("div", "editor-header mt-xs");
    uvxHead.appendChild(el("span", "editor-label", "Zero-Clone uvx Stdio Pipe Command"));
    var copyUvxBtn = el("button", "btn btn-sm", "Copy uvx Pipe");
    copyUvxBtn.type = "button";
    uvxHead.appendChild(copyUvxBtn);
    rightPane.appendChild(uvxHead);

    var uvxOut = el("textarea", "code-textarea compact output-area");
    uvxOut.id = "rpc-uvx-output";
    uvxOut.readOnly = true;
    rightPane.appendChild(uvxOut);

    grid.appendChild(rightPane);
    card.appendChild(grid);

    // Offline JSON-RPC Validator box
    var valSection = el("div", "mt-md");
    var valHead = el("div", "editor-header");
    var valLbl = el("label", "editor-label", "Offline JSON-RPC 2.0 Message Validator (Paste Request / Notification / Response)");
    valLbl.setAttribute("for", "rpc-validator-input");
    var valBtns = el("div", "btn-group");
    var loadGenBtn = el("button", "btn btn-sm", "Load Generated Request");
    loadGenBtn.type = "button";
    var runValBtn = el("button", "btn btn-sm btn-primary", "Validate JSON-RPC 2.0");
    runValBtn.type = "button";
    valBtns.appendChild(loadGenBtn);
    valBtns.appendChild(runValBtn);
    valHead.appendChild(valLbl);
    valHead.appendChild(valBtns);
    valSection.appendChild(valHead);

    var valInput = el("textarea", "code-textarea compact mt-xs");
    valInput.id = "rpc-validator-input";
    valSection.appendChild(valInput);
    var valStatus = el("div", "status-alert mt-xs", "Click Validate JSON-RPC 2.0 to audit structure offline.");
    valStatus.id = "rpc-validator-status";
    valSection.appendChild(valStatus);
    card.appendChild(valSection);

    container.appendChild(card);

    function refreshOutputs() {
      var activeSrv = Core.getServerById(state.rpcServerId) || Core.getAllServers()[0];
      try {
        var payload = Core.buildJsonRpcPayload(
          state.rpcMethod,
          state.rpcServerId,
          state.rpcToolName,
          state.rpcArgsText,
          { id: state.rpcRequestId, protocolVersion: state.rpcProtocolVersion }
        );
        var prettyPayload = JSON.stringify(payload, null, 2);
        payloadOut.value = prettyPayload;

        var validation = Core.validateJsonRpcMessage(prettyPayload);
        if (validation.valid) {
          statusAlert.className = "status-alert is-ok";
          statusAlert.textContent = "PASS: Valid MCP JSON-RPC 2.0 " + validation.messageKind + " (" + state.rpcMethod + ").";
        } else {
          statusAlert.className = "status-alert is-err";
          statusAlert.textContent = "ERROR: " + validation.errors.join(" ");
        }

        if (activeSrv.apifyLive) {
          curlOut.value = Core.buildCurlStreamableHttpCommand([activeSrv.id], payload, {
            tokenPlaceholder: state.rpcTokenPlaceholder
          });
        } else {
          curlOut.value = "# " + activeSrv.id + " is pending Apify Store rollout.\n# Use the zero-clone uvx stdio command below today, or select one of the 18 LIVE Apify MCPs.";
        }
        uvxOut.value = Core.buildStdioPipeCommand(activeSrv.id, payload, { protocolVersion: state.rpcProtocolVersion });
        simArea.value = JSON.stringify(
          Core.simulateDryRunResponse(activeSrv.id, state.rpcMethod, state.rpcToolName, state.rpcRequestId),
          null,
          2
        );
        if (!valInput.value.trim()) {
          valInput.value = prettyPayload;
        }
      } catch (err) {
        statusAlert.className = "status-alert is-err";
        statusAlert.textContent = "JSON Error: " + err.message;
      }
    }

    selServer.addEventListener("change", function () {
      state.rpcServerId = selServer.value;
      var s = Core.getServerById(state.rpcServerId);
      state.rpcToolName = s && s.tools[0] ? s.tools[0].name : "";
      syncDefaultArgsForSelection();
      renderRpcPanel(container);
    });
    selMethod.addEventListener("change", function () {
      state.rpcMethod = selMethod.value;
      refreshOutputs();
    });
    selTool.addEventListener("change", function () {
      state.rpcToolName = selTool.value;
      syncDefaultArgsForSelection();
      argsArea.value = state.rpcArgsText;
      refreshOutputs();
    });
    idInput.addEventListener("input", function () {
      state.rpcRequestId = idInput.value;
      refreshOutputs();
    });
    tokenInput.addEventListener("input", function () {
      state.rpcTokenPlaceholder = tokenInput.value;
      refreshOutputs();
    });
    argsArea.addEventListener("input", function () {
      state.rpcArgsText = argsArea.value;
      refreshOutputs();
    });
    resetArgsBtn.addEventListener("click", function () {
      syncDefaultArgsForSelection();
      argsArea.value = state.rpcArgsText;
      refreshOutputs();
    });
    copyPayloadBtn.addEventListener("click", function () {
      copyText(payloadOut.value, "JSON-RPC payload");
    });
    dlPayloadBtn.addEventListener("click", function () {
      downloadFile(state.rpcServerId + "-" + state.rpcMethod.replace("/", "-") + ".json", payloadOut.value, "application/json");
    });
    copyCurlBtn.addEventListener("click", function () {
      copyText(curlOut.value, "Streamable HTTP curl command");
    });
    copyUvxBtn.addEventListener("click", function () {
      copyText(uvxOut.value, "uvx stdio pipe command");
    });
    loadGenBtn.addEventListener("click", function () {
      valInput.value = payloadOut.value;
      var res = Core.validateJsonRpcMessage(valInput.value);
      valStatus.className = "status-alert " + (res.valid ? "is-ok" : "is-err");
      valStatus.textContent = res.valid
        ? "PASS: Valid JSON-RPC 2.0 " + res.messageKind + "."
        : "FAIL: " + res.errors.join(" ");
    });
    runValBtn.addEventListener("click", function () {
      var res = Core.validateJsonRpcMessage(valInput.value);
      valStatus.className = "status-alert " + (res.valid ? "is-ok" : "is-err");
      if (res.valid) {
        valStatus.textContent = "PASS: Valid JSON-RPC 2.0 " + res.messageKind + (res.warnings.length ? " (Warnings: " + res.warnings.join(" ") + ")" : "");
      } else {
        valStatus.textContent = "FAIL: " + res.errors.join(" ");
      }
    });

    refreshOutputs();
  }

  function renderConfigsPanel(container) {
    container.replaceChildren();
    var card = el("div", "card");
    card.appendChild(el("h2", "pane-title", "2. Hosted & uvx Stdio Endpoint Config Generator (.vscode / Claude / Cursor / Windsurf / Cline)"));

    var formGrid = el("div", "form-grid mt-sm");

    var fgClient = el("div", "field-group");
    var lblClient = el("label", "", "Target AI Client");
    lblClient.setAttribute("for", "cfg-client-select");
    var selClient = el("select", "select-input");
    selClient.id = "cfg-client-select";
    Object.keys(Core.CLIENT_DEFINITIONS).forEach(function (cid) {
      var c = Core.CLIENT_DEFINITIONS[cid];
      var opt = el("option", "", c.name + " (" + c.filename + ")");
      opt.value = cid;
      if (cid === state.cfgClientId) {
        opt.selected = true;
      }
      selClient.appendChild(opt);
    });
    fgClient.appendChild(lblClient);
    fgClient.appendChild(selClient);
    formGrid.appendChild(fgClient);

    var fgMode = el("div", "field-group");
    var lblMode = el("label", "", "Transport Mode");
    lblMode.setAttribute("for", "cfg-mode-select");
    var selMode = el("select", "select-input");
    selMode.id = "cfg-mode-select";
    [
      { id: "hosted-apify", label: "Apify Hosted Streamable HTTP (18 Live Actors)" },
      { id: "uvx-stdio", label: "Local Zero-Clone uvx Stdio (All 22 Repos)" },
      { id: "apify-bridge", label: "npx @apify/actors-mcp-server Multi-Actor Bridge" }
    ].forEach(function (m) {
      var opt = el("option", "", m.label);
      opt.value = m.id;
      if (m.id === state.cfgTransport) {
        opt.selected = true;
      }
      selMode.appendChild(opt);
    });
    fgMode.appendChild(lblMode);
    fgMode.appendChild(selMode);
    formGrid.appendChild(fgMode);

    var fgTok = el("div", "field-group");
    var lblTok = el("label", "", "APIFY_TOKEN Value / Env Placeholder");
    lblTok.setAttribute("for", "cfg-token-input");
    var tokInput = el("input", "text-input mono");
    tokInput.id = "cfg-token-input";
    tokInput.type = "text";
    tokInput.value = state.cfgToken;
    fgTok.appendChild(lblTok);
    fgTok.appendChild(tokInput);
    formGrid.appendChild(fgTok);

    card.appendChild(formGrid);

    var quickRow = el("div", "toolbar-row");
    var quickBtns = el("div", "btn-group");
    var bAllLive = el("button", "btn btn-sm", "Select All 18 Live Apify MCPs");
    bAllLive.type = "button";
    var bNew5 = el("button", "btn btn-sm", "Select 5 Newly Live MCPs");
    bNew5.type = "button";
    var bAll22 = el("button", "btn btn-sm", "Select All 22 uvx MCPs");
    bAll22.type = "button";
    var bClear = el("button", "btn btn-sm", "Clear");
    bClear.type = "button";
    quickBtns.appendChild(bAllLive);
    quickBtns.appendChild(bNew5);
    quickBtns.appendChild(bAll22);
    quickBtns.appendChild(bClear);
    quickRow.appendChild(quickBtns);

    var searchBox = el("input", "text-input");
    searchBox.style.maxWidth = "260px";
    searchBox.type = "search";
    searchBox.placeholder = "Filter servers...";
    searchBox.value = state.cfgFilter;
    quickRow.appendChild(searchBox);
    card.appendChild(quickRow);

    var checklist = el("div", "checklist-grid");
    checklist.id = "cfg-server-checklist";
    card.appendChild(checklist);

    var outAlert = el("div", "status-alert mt-sm");
    card.appendChild(outAlert);

    var outHead = el("div", "editor-header mt-xs");
    var outLbl = el("span", "editor-label", "Generated Client Config JSON");
    var outBtns = el("div", "btn-group");
    var copyCfgBtn = el("button", "btn btn-sm btn-primary", "Copy Config JSON");
    copyCfgBtn.type = "button";
    var dlCfgBtn = el("button", "btn btn-sm", "Download Config");
    dlCfgBtn.type = "button";
    outBtns.appendChild(copyCfgBtn);
    outBtns.appendChild(dlCfgBtn);
    outHead.appendChild(outLbl);
    outHead.appendChild(outBtns);
    card.appendChild(outHead);

    var cfgOut = el("textarea", "code-textarea output-area mt-xs");
    cfgOut.id = "cfg-json-output";
    cfgOut.readOnly = true;
    card.appendChild(cfgOut);

    container.appendChild(card);

    function renderChecklist() {
      checklist.replaceChildren();
      var matches = Core.filterServers(state.cfgFilter, false, "all");
      matches.forEach(function (srv) {
        var lbl = el("label", "check-item");
        var cb = el("input");
        cb.type = "checkbox";
        cb.checked = state.cfgSelectedIds.indexOf(srv.id) !== -1;
        cb.addEventListener("change", function () {
          if (cb.checked) {
            if (state.cfgSelectedIds.indexOf(srv.id) === -1) {
              state.cfgSelectedIds.push(srv.id);
            }
          } else {
            state.cfgSelectedIds = state.cfgSelectedIds.filter(function (id) { return id !== srv.id; });
          }
          renderConfigOutput();
        });
        var span = el("span");
        var badgeTxt = srv.newlyLive ? " [NEW LIVE]" : (srv.apifyLive ? " [LIVE]" : " [uvx]");
        span.textContent = "#" + srv.num + " " + srv.id + badgeTxt;
        lbl.appendChild(cb);
        lbl.appendChild(span);
        checklist.appendChild(lbl);
      });
    }

    function renderConfigOutput() {
      var clientDef = Core.CLIENT_DEFINITIONS[state.cfgClientId];
      try {
        var obj = Core.buildClientConfig(state.cfgClientId, state.cfgSelectedIds, state.cfgTransport, {
          apiToken: state.cfgToken
        });
        cfgOut.value = JSON.stringify(obj, null, 2);
        outAlert.className = "status-alert is-ok";
        outAlert.textContent = clientDef.name + " (" + clientDef.filename + "): " + clientDef.note + " Paths: " + clientDef.paths.join(" | ");
      } catch (err) {
        cfgOut.value = "";
        outAlert.className = "status-alert is-err";
        outAlert.textContent = err.message;
      }
    }

    selClient.addEventListener("change", function () {
      state.cfgClientId = selClient.value;
      renderConfigOutput();
    });
    selMode.addEventListener("change", function () {
      state.cfgTransport = selMode.value;
      renderConfigOutput();
    });
    tokInput.addEventListener("input", function () {
      state.cfgToken = tokInput.value;
      renderConfigOutput();
    });
    searchBox.addEventListener("input", function () {
      state.cfgFilter = searchBox.value;
      renderChecklist();
    });
    bAllLive.addEventListener("click", function () {
      state.cfgSelectedIds = Core.getLiveApifyServers().map(function (s) { return s.id; });
      renderChecklist();
      renderConfigOutput();
    });
    bNew5.addEventListener("click", function () {
      state.cfgSelectedIds = Core.getNewlyLiveServers().map(function (s) { return s.id; });
      renderChecklist();
      renderConfigOutput();
    });
    bAll22.addEventListener("click", function () {
      state.cfgSelectedIds = Core.getAllServers().map(function (s) { return s.id; });
      renderChecklist();
      renderConfigOutput();
    });
    bClear.addEventListener("click", function () {
      state.cfgSelectedIds = [];
      renderChecklist();
      renderConfigOutput();
    });
    copyCfgBtn.addEventListener("click", function () {
      copyText(cfgOut.value, Core.CLIENT_DEFINITIONS[state.cfgClientId].filename);
    });
    dlCfgBtn.addEventListener("click", function () {
      var fname = state.cfgClientId === "vscode" ? "mcp.json" : Core.CLIENT_DEFINITIONS[state.cfgClientId].filename;
      downloadFile(fname, cfgOut.value, "application/json");
    });

    renderChecklist();
    renderConfigOutput();
  }

  function renderLauncherPanel(container, onOpenInRpc) {
    container.replaceChildren();
    var card = el("div", "card");

    var head = el("div", "toolbar-row");
    head.appendChild(el("h2", "pane-title", "3. Apify MCP Launcher (18 Live Hosted Servers + 22 Zero-Clone uvx Commands)"));

    var kpis = el("div", "kpi-grid");
    [
      { label: "Live Apify MCPs", val: String(Core.getLiveApifyServers().length) + " / 22", sub: "Streamable HTTP ready", cls: "kpi-success" },
      { label: "Newly Live on Apify", val: String(Core.getNewlyLiveServers().length), sub: "OpenFDA, SEC EDGAR, Tech Stack, GitHub OSS, LLM Pricing", cls: "kpi-accent" },
      { label: "Zero-Clone uvx", val: String(Core.getAllServers().length), sub: "Python 3.9+ stdlib stdio", cls: "kpi-info" },
      { label: "Network Uploads", val: "0", sub: "CSP connect-src 'none'", cls: "kpi-success" }
    ].forEach(function (k) {
      var box = el("div", "kpi-box");
      box.appendChild(el("div", "kpi-label", k.label));
      box.appendChild(el("div", "kpi-value " + k.cls, k.val));
      box.appendChild(el("div", "kpi-sub", k.sub));
      kpis.appendChild(box);
    });
    card.appendChild(head);
    card.appendChild(kpis);

    var filterBar = el("div", "form-grid mt-sm");
    var fgQ = el("div", "field-group");
    fgQ.appendChild(el("label", "", "Search MCP Servers or Tools"));
    var qInput = el("input", "text-input");
    qInput.type = "search";
    qInput.placeholder = "e.g. openfda, sec-edgar, llm, statuspage, cve...";
    qInput.value = state.launcherQuery;
    fgQ.appendChild(qInput);
    filterBar.appendChild(fgQ);

    var fgCat = el("div", "field-group");
    fgCat.appendChild(el("label", "", "Category"));
    var catSel = el("select", "select-input");
    var allOpt = el("option", "", "All Categories (" + Core.getAllServers().length + ")");
    allOpt.value = "all";
    catSel.appendChild(allOpt);
    Core.getCategories().forEach(function (c) {
      var o = el("option", "", c);
      o.value = c;
      if (state.launcherCategory === c) {
        o.selected = true;
      }
      catSel.appendChild(o);
    });
    fgCat.appendChild(catSel);
    filterBar.appendChild(fgCat);

    var fgLive = el("div", "field-group");
    fgLive.appendChild(el("label", "", "Store Filter"));
    var liveBtn = el("button", "btn" + (state.launcherOnlyLive ? " active" : ""), state.launcherOnlyLive ? "Showing: 18 Live Apify MCPs Only" : "Show All 22 (Click for 18 Live Only)");
    liveBtn.type = "button";
    fgLive.appendChild(liveBtn);
    filterBar.appendChild(fgLive);

    card.appendChild(filterBar);

    var listWrap = el("div", "grid-3 mt-sm");
    card.appendChild(listWrap);
    container.appendChild(card);

    function renderCards() {
      listWrap.replaceChildren();
      var rows = Core.filterServers(state.launcherQuery, state.launcherOnlyLive, state.launcherCategory);
      if (rows.length === 0) {
        listWrap.appendChild(el("p", "muted-small", "No MCP servers match the current filter."));
        return;
      }
      rows.forEach(function (srv) {
        var item = el("article", "cta-card");
        var top = el("div");
        var badgeCls = srv.newlyLive ? "badge badge-accent" : (srv.apifyLive ? "badge badge-pass" : "badge badge-warn");
        var badgeTxt = srv.newlyLive ? "#" + srv.num + " NEWLY LIVE APIFY" : (srv.apifyLive ? "#" + srv.num + " LIVE APIFY" : "#" + srv.num + " UVX READY");
        top.appendChild(el("span", badgeCls, badgeTxt));
        top.appendChild(document.createTextNode(" "));
        top.appendChild(el("span", "pill", srv.category));
        top.appendChild(el("h3", "", srv.name));
        top.appendChild(el("p", "", srv.summary));
        top.appendChild(el("p", "muted-small mt-xs", "Tools: " + srv.tools.map(function (t) { return t.name; }).join(", ")));

        var uvxPre = el("pre", "", srv.uvxCommand);
        top.appendChild(uvxPre);
        item.appendChild(top);

        var actions = el("div", "btn-group");
        if (srv.apifyLive) {
          var launchBtn = el("a", "btn btn-sm btn-primary", "Hosted MCP");
          launchBtn.href = srv.hostedUrl;
          launchBtn.target = "_blank";
          launchBtn.rel = "sponsored noopener noreferrer";
          actions.appendChild(launchBtn);

          var storeBtn = el("a", "btn btn-sm", "Apify Store");
          storeBtn.href = srv.apifyUrl;
          storeBtn.target = "_blank";
          storeBtn.rel = "sponsored noopener noreferrer";
          actions.appendChild(storeBtn);
        }
        var copyBtn = el("button", "btn btn-sm", "Copy uvx");
        copyBtn.type = "button";
        copyBtn.addEventListener("click", function () {
          copyText(srv.uvxCommand, srv.id + " uvx command");
        });
        actions.appendChild(copyBtn);

        var testBtn = el("button", "btn btn-sm", "Test JSON-RPC");
        testBtn.type = "button";
        testBtn.addEventListener("click", function () {
          onOpenInRpc(srv.id);
        });
        actions.appendChild(testBtn);

        item.appendChild(actions);
        listWrap.appendChild(item);
      });
    }

    qInput.addEventListener("input", function () {
      state.launcherQuery = qInput.value;
      renderCards();
    });
    catSel.addEventListener("change", function () {
      state.launcherCategory = catSel.value;
      renderCards();
    });
    liveBtn.addEventListener("click", function () {
      state.launcherOnlyLive = !state.launcherOnlyLive;
      liveBtn.className = "btn" + (state.launcherOnlyLive ? " active" : "");
      liveBtn.textContent = state.launcherOnlyLive ? "Showing: 18 Live Apify MCPs Only" : "Show All 22 (Click for 18 Live Only)";
      renderCards();
    });

    renderCards();
  }

  function bootstrap() {
    initTheme();
    syncDefaultArgsForSelection();

    var hubMount = document.getElementById("sandbox-hub-mount");
    var toolMount = document.getElementById("sandbox-tool-mount");
    var pageType = document.body ? (document.body.getAttribute("data-tool-page") || "hub") : "hub";

    if (hubMount) {
      var tabs = document.querySelectorAll("[data-sandbox-tab]");
      function setActiveTab(tabId) {
        state.activeTab = tabId;
        for (var i = 0; i < tabs.length; i += 1) {
          var t = tabs[i];
          var match = t.getAttribute("data-sandbox-tab") === tabId;
          t.classList.toggle("active", match);
          t.setAttribute("aria-selected", match ? "true" : "false");
        }
        if (tabId === "configs") {
          renderConfigsPanel(hubMount);
        } else if (tabId === "launcher") {
          renderLauncherPanel(hubMount, function (srvId) {
            state.rpcServerId = srvId;
            var s = Core.getServerById(srvId);
            state.rpcToolName = s && s.tools[0] ? s.tools[0].name : "";
            syncDefaultArgsForSelection();
            setActiveTab("rpc");
          });
        } else {
          renderRpcPanel(hubMount);
        }
      }
      for (var i = 0; i < tabs.length; i += 1) {
        tabs[i].addEventListener("click", (function (tabNode) {
          return function () {
            setActiveTab(tabNode.getAttribute("data-sandbox-tab"));
          };
        })(tabs[i]));
      }
      setActiveTab("rpc");
    } else if (toolMount) {
      if (pageType === "configs") {
        renderConfigsPanel(toolMount);
      } else if (pageType === "launcher") {
        renderLauncherPanel(toolMount, function (srvId) {
          state.rpcServerId = srvId;
          var s = Core.getServerById(srvId);
          state.rpcToolName = s && s.tools[0] ? s.tools[0].name : "";
          syncDefaultArgsForSelection();
          renderRpcPanel(toolMount);
        });
      } else {
        renderRpcPanel(toolMount);
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
