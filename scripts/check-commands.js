const path = require("node:path");
const { getJavaScriptFiles } = require("../src/handlers/loadCommands");

const commandsDirectory = path.join(__dirname, "..", "src", "commands");
const files = getJavaScriptFiles(commandsDirectory);
const names = new Set();
let publicCount = 0;
let privateCount = 0;

function assertRequiredOptionsComeFirst(options, location) {
  if (!Array.isArray(options)) return;

  let optionalSeen = false;
  for (const option of options) {
    if (Object.prototype.hasOwnProperty.call(option, "required")) {
      if (option.required === false) optionalSeen = true;
      if (option.required === true && optionalSeen) {
        throw new Error(
          "Required option appears after an optional option at " + location
          + ". Offending option: " + option.name
        );
      }
    }

    if (Array.isArray(option.options)) {
      assertRequiredOptionsComeFirst(
        option.options,
        location + "/" + (option.name || "nested")
      );
    }
  }
}

for (const file of files) {
  const command = require(file);
  if (!command.data || typeof command.data.toJSON !== "function" || typeof command.execute !== "function") {
    throw new Error("Invalid command module: " + file);
  }

  const name = command.data.name;
  if (names.has(name)) throw new Error("Duplicate command name: " + name);
  names.add(name);

  if (!["public", "private"].includes(command.visibility)) {
    throw new Error("Command must explicitly declare public or private visibility: " + name);
  }
  if (command.visibility === "private" && command.ownerOnly !== true) {
    throw new Error("Private command must enable ownerOnly: " + name);
  }
  if (command.visibility === "public" && command.ownerOnly === true) {
    throw new Error("Public command cannot be ownerOnly: " + name);
  }
  if (command.dmEnabled !== undefined && typeof command.dmEnabled !== "boolean") {
    throw new Error("dmEnabled must be a boolean: " + name);
  }

  const payload = command.data.toJSON();
  assertRequiredOptionsComeFirst(payload.options, "/" + name);

  if (command.visibility === "public") publicCount += 1;
  else privateCount += 1;
}

if (files.length === 0) throw new Error("No command files were found.");
console.log("[Check] " + files.length + " commands validated (" + publicCount + " public, " + privateCount + " private).");
console.log("[Check] Required slash-command options precede optional options in every command.");
