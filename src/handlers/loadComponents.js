const path = require("node:path");
const { getJavaScriptFiles } = require("./loadCommands");

function loadComponents(client) {
  const componentsPath = path.join(__dirname, "..", "components");
  client.components = new Map();

  const files = getJavaScriptFiles(componentsPath);
  for (const filePath of files) {
    const component = require(filePath);
    if ((!component.customId && !component.customIdPrefix) || typeof component.execute !== "function") {
      console.warn("[Components] Skipped invalid file: " + path.relative(componentsPath, filePath));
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
