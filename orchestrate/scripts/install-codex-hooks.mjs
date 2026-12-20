import {
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const home = process.env.CODEX_HOME || join(homedir(), ".codex");
const path = join(home, "hooks.json");
const file = existsSync(path) ? realpathSync(path) : path;
const config = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
const runner = ' "$HOME/.agents/skills/orchestrate/scripts/run.js" hook-codex';
const command = "'" + process.execPath.replaceAll("'", "'\\''") + "'" + runner;

if (!existsSync(join(homedir(), ".agents/skills/orchestrate/scripts/run.js")))
  throw new Error("Install orchestrate globally for Codex first.");
if (!config || typeof config !== "object" || Array.isArray(config))
  throw new Error(`Invalid hook configuration in ${file}`);
const hooks = (config.hooks ??= {});
if (typeof hooks !== "object" || Array.isArray(hooks)) throw new Error(`Invalid hooks in ${file}`);

let changed = false;
for (const event of ["Stop", "SessionStart"]) {
  const groups = (hooks[event] ??= []);
  const existing = groups
    .flatMap((group) => group.hooks)
    .find((hook) => hook.type === "command" && hook.command?.endsWith(runner));
  if (existing) {
    if (existing.command !== command) {
      existing.command = command;
      changed = true;
    }
    continue;
  }
  groups.push({
    ...(event === "SessionStart" ? { matcher: "^(compact|resume)$" } : {}),
    hooks: [{ type: "command", command, timeout: 30 }],
  });
  changed = true;
}

if (changed) {
  mkdirSync(home, { recursive: true });
  const temp = `${file}.${process.pid}.tmp`;
  writeFileSync(temp, JSON.stringify(config, null, 2) + "\n", { flag: "wx", mode: 0o600 });
  renameSync(temp, file);
  console.log(`Review the orchestrate hooks in Codex with /hooks (${path}).`);
}
