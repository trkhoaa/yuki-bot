const fs = require("node:fs");
const path = require("node:path");

function registerEvents(client) {
  const eventsPath = path.join(__dirname, "..", "events");
  if (!fs.existsSync(eventsPath)) return 0;

  const files = fs.readdirSync(eventsPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".js"));

  let registered = 0;
  for (const file of files) {
    const event = require(path.join(eventsPath, file.name));
    if (!event.name || typeof event.execute !== "function") {
      console.warn("[Events] Skipped invalid file: " + file.name);
      continue;
    }

    const handler = (...args) => event.execute(...args, client);
    if (event.once) client.once(event.name, handler);
    else client.on(event.name, handler);
    registered += 1;
  }

  console.log("[Events] Registered " + registered + " event(s).");
  return registered;
}

module.exports = { registerEvents };
