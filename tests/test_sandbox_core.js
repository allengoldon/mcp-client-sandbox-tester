(function () {
  "use strict";

  function assert(cond, msg) {
    if (!cond) {
      throw new Error("ASSERTION FAILED: " + msg);
    }
  }

  function assertEqual(actual, expected, msg) {
    if (actual !== expected) {
      throw new Error("ASSERTION FAILED (" + msg + "): expected " + JSON.stringify(expected) + ", got " + JSON.stringify(actual));
    }
  }

  var Core = SandboxCore;
  assert(Boolean(Core), "SandboxCore global must exist");

  // 1. Catalog counts: 24 total, 23 live Apify, 5 newly live
  var all = Core.getAllServers();
  var live = Core.getLiveApifyServers();
  var newly = Core.getNewlyLiveServers();
  assertEqual(all.length, 24, "total MCP servers");
  assertEqual(live.length, 23, "live Apify Hosted MCP servers");
  assertEqual(newly.length, 5, "newly live Apify MCP servers");
  assert(Core.getServerById("container-image-osv-dockerhub-radar-mcp").apifyLive === true, "container-image-osv live");
  assert(Core.getServerById("rdap-asn-bgp-whois-radar-mcp").apifyLive === true, "rdap-asn-bgp live");

  var expectedNew = [
    "sec-edgar-13f-8k-radar-mcp",
    "openfda-regulatory-radar-mcp",
    "website-tech-stack-headers-mcp",
    "github-repo-adoption-health-mcp",
    "llm-api-pricing-context-radar-mcp"
  ];
  expectedNew.forEach(function (id) {
    var srv = Core.getServerById(id);
    assert(srv !== null && srv.apifyLive === true && srv.newlyLive === true, "newly live flag for " + id);
  });

  // 2. JSON-RPC 2.0 payloads: initialize, notifications/initialized, tools/list, tools/call
  var initReq = Core.buildInitializePayload({ id: 10, protocolVersion: "2025-03-26" });
  assertEqual(initReq.jsonrpc, "2.0", "init jsonrpc");
  assertEqual(initReq.id, 10, "init id");
  assertEqual(initReq.method, "initialize", "init method");
  assertEqual(initReq.params.protocolVersion, "2025-03-26", "init protocolVersion");

  var notif = Core.buildInitializedNotification();
  assertEqual(notif.method, "notifications/initialized", "notification method");
  assert(notif.id === undefined, "notification has no id");

  var listReq = Core.buildToolsListPayload({ id: 2 });
  assertEqual(listReq.method, "tools/list", "tools/list method");

  var callReq = Core.buildToolsCallPayload("openfda-regulatory-radar-mcp", "lookup_510k_clearance", '{"k_number":"K231456"}', { id: 42 });
  assertEqual(callReq.method, "tools/call", "tools/call method");
  assertEqual(callReq.params.name, "lookup_510k_clearance", "tools/call tool name");
  assertEqual(callReq.params.arguments.k_number, "K231456", "tools/call arguments");

  var threwInvalidArgs = false;
  try {
    Core.buildToolsCallPayload("openfda-regulatory-radar-mcp", "lookup_510k_clearance", "[1,2,3]");
  } catch (e) {
    threwInvalidArgs = true;
  }
  assert(threwInvalidArgs, "array arguments must throw");

  // 3. curl Streamable HTTP & uvx stdio pipe generation
  var curlCmd = Core.buildCurlStreamableHttpCommand(["openfda-regulatory-radar-mcp", "sec-edgar-13f-8k-radar-mcp"], callReq, {
    tokenPlaceholder: "$APIFY_TOKEN"
  });
  assert(curlCmd.indexOf("https://mcp.apify.com/?actors=devpulse_labs/openfda-regulatory-radar-mcp,devpulse_labs/sec-edgar-13f-8k-radar-mcp") !== -1, "curl multi-actor endpoint");
  assert(curlCmd.indexOf("Authorization: Bearer $APIFY_TOKEN") !== -1, "curl auth header");
  assert(curlCmd.indexOf("Accept: application/json, text/event-stream") !== -1, "curl accept header");

  var uvxCmd = Core.buildStdioPipeCommand("llm-api-pricing-context-radar-mcp", callReq);
  assert(uvxCmd.indexOf("uvx --from git+https://github.com/allengoldon/llm-api-pricing-context-radar-mcp llm-api-pricing-context-radar-mcp --mcp") !== -1, "uvx pipe command");

  // 4. Multi-client config generator (.vscode/mcp.json, Claude, Cursor, Windsurf, Cline, Apify bridge)
  var vsHttp = Core.buildClientConfig("vscode", ["openfda-regulatory-radar-mcp"], "hosted-apify", { apiToken: "tok_test" });
  assert(Boolean(vsHttp.servers && vsHttp.servers["openfda-regulatory-radar-mcp"]), "vscode servers key");
  assertEqual(vsHttp.servers["openfda-regulatory-radar-mcp"].type, "http", "vscode http type");
  assertEqual(vsHttp.servers["openfda-regulatory-radar-mcp"].headers.Authorization, "Bearer tok_test", "vscode auth header");

  var vsUvx = Core.buildClientConfig("vscode", ["federal-register-rulemaking-radar-mcp"], "uvx-stdio");
  assertEqual(vsUvx.servers["federal-register-rulemaking-radar-mcp"].type, "stdio", "vscode uvx stdio type");
  assertEqual(vsUvx.servers["federal-register-rulemaking-radar-mcp"].command, "uvx", "vscode uvx command");

  var windsurfCfg = Core.buildClientConfig("windsurf", ["website-tech-stack-headers-mcp"], "hosted-apify");
  assert(Boolean(windsurfCfg.mcpServers["website-tech-stack-headers-mcp"].serverUrl), "windsurf serverUrl");

  var claudeCfg = Core.buildClientConfig("claude-desktop", ["github-repo-adoption-health-mcp"], "hosted-apify");
  assertEqual(claudeCfg.mcpServers["github-repo-adoption-health-mcp"].command, "npx", "claude mcp-remote npx");

  var bridgeCfg = Core.buildClientConfig("cursor", Core.getLiveApifyServers().map(function (s) { return s.id; }), "apify-bridge");
  var actorsFlagVal = bridgeCfg.mcpServers["devpulse-apify-actors"].args[3];
  assertEqual(actorsFlagVal.split(",").length, 23, "apify-bridge includes all 23 live actors");

  // 5. Validator & offline dry-run simulator
  var valOk = Core.validateJsonRpcMessage(JSON.stringify(callReq));
  assert(valOk.valid === true && valOk.messageKind === "request", "valid tools/call request");

  var valBad = Core.validateJsonRpcMessage('{"jsonrpc":"1.0","id":1,"method":"tools/call","params":{"arguments":[]}}');
  assert(valBad.valid === false && valBad.errors.length >= 2, "invalid request flagged");

  var dry = Core.simulateDryRunResponse("sec-edgar-13f-8k-radar-mcp", "tools/call", "lookup_company_xbrl_facts", 9);
  assertEqual(dry.jsonrpc, "2.0", "dry-run jsonrpc");
  assertEqual(dry.id, 9, "dry-run id");
  assert(dry.result && Array.isArray(dry.result.content), "dry-run content array");

  print("ALL_SANDBOX_JS_TESTS_PASSED=5");
})();
