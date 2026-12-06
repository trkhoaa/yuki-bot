const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createCommandPolicy } = require("../src/utils/commandPolicy");

const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "yuki-policy-check-"));
const configPath = path.join(temporaryDirectory, "command-settings.txt");

function fakeCommand(payload) {
  return { data: { name: payload.name, toJSON: () => payload } };
}

const embedCommand = fakeCommand({
  name: "embed",
  options: [
    { type: 1, name: "create", description: "Create" },
    { type: 1, name: "list", description: "List" },
    {
      type: 2,
      name: "field",
      options: [
        { type: 1, name: "add", description: "Add" },
        { type: 1, name: "remove", description: "Remove" },
        { type: 1, name: "clear", description: "Clear" }
      ]
    }
  ]
});
const pingCommand = fakeCommand({ name: "ping", options: [] });
const commands = new Map([
  ["embed", embedCommand],
  ["ping", pingCommand]
]);

try {
  fs.writeFileSync(configPath, [
    "# Parent policy with child exceptions",
    "pr~em /embed",
    "pm /embed list",
    "pr /embed field",
    "em /embed field add",
    "",
    "# Conflicting entries are ignored as a whole",
    "pr /ping",
    "em /ping",
    "",
    "# Invalid and unknown routes do not stop startup",
    "unknown /embed create",
    "pr /not-a-command",
    "em~pm /embed delete"
  ].join("\n"), "utf8");

  const policy = createCommandPolicy(commands, configPath);

  assert.deepEqual(policy.resolve("/embed create"), {
    access: "private",
    response: "ephemeral"
  });
  assert.deepEqual(policy.resolve("/embed list"), {
    access: "public",
    response: "public"
  });
  assert.deepEqual(policy.resolve("/embed field add"), {
    access: "public",
    response: "ephemeral"
  });
  assert.deepEqual(policy.resolve("/embed field remove"), {
    access: "private",
    response: "public"
  });
  assert.deepEqual(policy.resolve("/ping"), {
    access: "public",
    response: "public"
  });
  assert.deepEqual(policy.resolve("/not-configured"), {
    access: "public",
    response: "public"
  });
  assert.equal(policy.isEntireCommandPrivate(embedCommand), false);
  assert.equal(policy.isEntireCommandPrivate(pingCommand), false);
  assert.ok(policy.warnings.length >= 4);

  const missingConfigPath = path.join(temporaryDirectory, "missing-settings.txt");
  const fallbackPolicy = createCommandPolicy(commands, missingConfigPath);
  assert.deepEqual(fallbackPolicy.resolve("/embed create"), {
    access: "public",
    response: "public"
  });
  assert.deepEqual(fallbackPolicy.resolve("/ping"), {
    access: "public",
    response: "public"
  });

  console.log("[Check] Command policy defaults, inheritance, child overrides, invalid lines and missing-file fallback passed.");
} finally {
  fs.rmSync(temporaryDirectory, { recursive: true, force: true });
}
