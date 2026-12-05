const fs = require("node:fs");
const path = require("node:path");

function loadComponents(client) {
  const componentsPath = path.join(__dirname, "..", "components");
  client.components = new Map();

  if (!fs.existsSync(componentsPath)) {
    console.log("[Components] No component directory found yet.");
    return;
  }

  const files = fs.readdirSync(componentsPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".js"));

  for (const file of files) {
    const component = require(path.join(componentsPath, file.name));
    if ((!component.customId && !component.customIdPrefix) || typeof component.execute !== "function") {
      console.warn("[Components] Skipped invalid file: " + file.name);
      continue;
    }

    const key = component.customId || component.customIdPrefix;
    if (client.components.has(key)) {
      throw new Error("Duplicate component handler: " + key);
    }
    client.components.set(key, component);
  }

  console.log("[Components] Loaded " + client.components.size + " handler(s).");
}

module.exports = { loadComponents };
