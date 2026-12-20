// orchestrate Run state: run directory, state publish to Houston, and hooks.
// Usage:
//   run.js dir [worktree]            print the Run directory
//   run.js state publish [worktree]  validate the state JSON on stdin, publish it to Houston
//   run.js hook-stop                 Stop hook (hook input on stdin)
//   run.js hook-session-start        SessionStart hook (hook input on stdin)
//   run.js hook-codex                Session-scoped Codex Stop and SessionStart
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
// @ts-expect-error resolved by build.ts
import validateState from "virtual:state-validator";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { basename, join } from "node:path";

type RunState = {
  title: string;
  outcome: string;
  state: "running" | "scheduled" | "waiting on user" | "blocked" | "complete";
  trackingEntityUrl: string;
  run: {
    trackingEntity: string;
    planningWorktree: string;
    runLog: string;
    documentDestination: string;
    mergePolicy?: string;
  };
  workers: { id: string; task: string; role: string; worktree: string }[];
  scheduled: { task: string; at: string }[];
  missionUrl?: string;
  codexThreadId?: string;
  updatedAt: string;
};

function missionUrl(): string | undefined {
  const r = spawnSync("houston", ["mission", "show", "--json"], { encoding: "utf8" });
  try {
    return JSON.parse(r.stdout).mission?.url ?? undefined;
  } catch {
    return undefined;
  }
}

const stateLine = (s: RunState) =>
  `**State:** ${s.state} · ${s.missionUrl ? `[${s.run.trackingEntity}](${s.missionUrl})` : s.run.trackingEntity}`;

function worktreeRoot(path: string): string {
  const r = spawnSync("git", ["-C", path, "rev-parse", "--show-toplevel"], { encoding: "utf8" });
  return realpathSync(r.status === 0 ? r.stdout.trim() : path);
}

function runDir(worktree = process.cwd()): string {
  const root = worktreeRoot(worktree);
  const hash = createHash("sha256").update(root).digest("hex").slice(0, 8);
  return join("/tmp/orchestrate", `${basename(root)}-${hash}`);
}

const files = (dir: string) => ({
  state: join(dir, "state.json"),
  stopMark: join(dir, "last-stop"),
});

const read = (path: string) => (existsSync(path) ? readFileSync(path, "utf8") : "");

function readState(dir: string): RunState | null {
  try {
    return JSON.parse(read(files(dir).state));
  } catch {
    return null;
  }
}

function validate(s: unknown): string[] {
  if (validateState(s)) return [];
  return (validateState.errors ?? [])
    .filter((e: any) => e.keyword !== "if")
    .map((e: any) => {
      const at = e.instancePath || "state";
      if (e.keyword === "additionalProperties")
        return `${at} has an unknown field ${e.params.additionalProperty}`;
      if (e.keyword === "enum") return `${at} must be one of: ${e.params.allowedValues.join(", ")}`;
      return `${at} ${e.message}`;
    });
}

const STATUS: Record<RunState["state"], string> = {
  running: "running",
  scheduled: "running",
  "waiting on user": "waiting",
  blocked: "blocked",
  complete: "complete",
};

function summary(s: RunState): string {
  const parts = [`**${s.state}** · [tracking entity](${s.trackingEntityUrl})`, s.outcome];
  if (s.workers.length)
    parts.push(
      "**Workers**\n\n" +
        s.workers.map((w) => `- task #${w.task} · ${w.role} · \`${w.id}\``).join("\n"),
    );
  if (s.scheduled.length)
    parts.push(
      "**Scheduled**\n\n" + s.scheduled.map((m) => `- task #${m.task} · ${m.at}`).join("\n"),
    );
  return parts.join("\n\n");
}

async function publishState(worktree?: string) {
  const dir = runDir(worktree);
  let s: any;
  try {
    s = JSON.parse(await Bun.stdin.text());
  } catch (e) {
    fail(`stdin is not valid JSON: ${(e as Error).message}`);
  }
  const errs = validate(s);
  if (errs.length)
    fail(`state not written (see references/state.schema.json):\n- ${errs.join("\n- ")}`);
  const r = spawnSync(
    "houston",
    ["mission", "state", "--status", STATUS[s.state as RunState["state"]], "--summary", summary(s)],
    { encoding: "utf8" },
  );
  if (r.error || r.status !== 0)
    fail(
      `houston mission state failed: ${(r.error?.message ?? r.stderr ?? r.stdout).trim()}\n` +
        'When it says "no Houston session here" or that the session ended, connect to Houston again, then publish again.',
    );
  s.missionUrl = missionUrl();
  s.codexThreadId = process.env.CODEX_THREAD_ID || process.env.CODEX_SESSION_ID;
  s.updatedAt = new Date().toISOString();
  mkdirSync(dir, { recursive: true });
  const f = files(dir);
  writeFileSync(`${f.state}.tmp`, JSON.stringify(s, null, 2));
  renameSync(`${f.state}.tmp`, f.state);
  console.log(`state: ${s.state}\nmission: ${s.run.trackingEntity}\nstate line: ${stateLine(s)}`);
}

async function houstonJson(args: string[]): Promise<any> {
  const p = Bun.spawn(["houston", ...args, "--json"], { stdout: "pipe", stderr: "ignore" });
  const out = await new Response(p.stdout).text();
  if ((await p.exited) !== 0) return null;
  try {
    return JSON.parse(out);
  } catch {
    return null;
  }
}

async function acksWithoutSign(since: number): Promise<string[]> {
  const session = (await houstonJson(["session", "status"]))?.session;
  const me = session?.actor?.id;
  if (!me) return [];
  const list = await houstonJson(["thread", "list", "--status", "all"]);
  const threads = await Promise.all(
    (list?.threads ?? []).map((t: any) => houstonJson(["thread", "read", t.id])),
  );
  return threads.flatMap((d: any) =>
    (d?.messages ?? [])
      .filter(
        (m: any, i: number, all: any[]) =>
          m.tracking?.some(
            (t: any) =>
              t.holder?.sessionId === session.id && t.ackedAt && Date.parse(t.ackedAt) > since,
          ) &&
          !m.reactions?.some((g: any) => g.actors.some((a: any) => a.id === me)) &&
          !all.slice(i + 1).some((r: any) => r.author.id === me),
      )
      .map((m: any) => `${m.id} (thread ${m.threadId})`),
  );
}

async function hookStop(input: HookInput, dir: string, s: RunState | null) {
  const msg: string = input.last_assistant_message ?? "";
  const codex = typeof input.turn_id === "string";
  const tasks: number | undefined = input.background_tasks?.length ?? (codex ? undefined : 0);
  const crons: number | undefined = input.session_crons?.length ?? (codex ? undefined : 0);
  const allow = () => {
    if (codex) console.log("{}");
  };
  const block = (reason: string) => {
    if (codex && input.stop_hook_active) {
      console.log(JSON.stringify({ systemMessage: reason }));
      return;
    }
    console.log(JSON.stringify({ decision: "block", reason }));
  };
  const line = [...msg.matchAll(/^\*\*State:\*\* *(.+?) *(?:·.*)?$/gm)].at(-1);
  const said = line?.[1];
  if (said === "not started") return allow();

  const f = files(dir);
  if (!s)
    return block(
      `No Run state at ${f.state}. Publish it with the orchestrate skill's run.js state publish, then end the turn per End of turn.`,
    );
  const lastStop = Number(read(f.stopMark)) || 0;
  if (Date.parse(s.updatedAt) <= lastStop)
    return block(
      "The Run state was not published this turn. Publish the current state with run.js state publish, then end the turn per End of turn.",
    );
  if (said !== s.state || (s.missionUrl && !line?.[0].includes(`](${s.missionUrl})`)))
    return block(`End the turn with the line ${stateLine(s)}, matching the published state.`);
  if (s.state !== "complete" && tasks === 0)
    return block(
      "No answer wait is in flight. Start houston inbox wait in the background, then end the turn.",
    );
  if (s.state === "running" && tasks !== undefined && tasks < s.workers.length + 1)
    return block(
      "State is running but fewer background tasks than workers plus the answer wait are in flight. Start every ready task, or publish the state that holds.",
    );
  if (s.state === "scheduled" && crons === 0)
    return block(
      "State is scheduled but no measurement is scheduled. Schedule each open monitor task's next measurement, or publish the state that holds.",
    );
  const silent = await acksWithoutSign(lastStop);
  if (silent.length)
    return block(
      `Messages acked with no reaction or reply from you: ${silent.join(", ")}. Show your decision on each: houston thread react <message> <emoji>, or houston thread reply <thread>.`,
    );
  writeFileSync(f.stopMark, String(Date.now()));
  allow();
}

function hookSessionStart(dir: string) {
  const f = files(dir);
  if (!existsSync(f.state)) return;
  console.log(`orchestrate Run state, as last published (${f.state}):\n${read(f.state)}`);
  const r = spawnSync("houston", ["thread", "list", "--kind", "request"], { encoding: "utf8" });
  console.log(
    r.status === 0
      ? `\nOpen Requests of the Run's Houston Mission:\n${r.stdout.trim()}`
      : "\nThe open Requests could not be read. Run houston thread list --kind request before acting.",
  );
  const t = spawnSync("houston", ["task", "list"], { encoding: "utf8" });
  console.log(
    t.status === 0
      ? `\nTasks of the Run's Houston Mission:\n${t.stdout.trim()}`
      : "\nThe tasks could not be read. Run houston task list before acting.",
  );
}

type HookInput = {
  cwd: string;
  session_id?: string;
  hook_event_name: string;
  turn_id?: string;
  stop_hook_active?: boolean;
  last_assistant_message?: string | null;
  background_tasks?: unknown[];
  session_crons?: unknown[];
};

async function runHook(command: string) {
  const input: HookInput = JSON.parse(await Bun.stdin.text());
  const dir = runDir(input.cwd);
  const state = readState(dir);
  if (command === "hook-codex") {
    if (
      !state?.codexThreadId ||
      input.session_id !== state.codexThreadId ||
      (state.state === "complete" &&
        Date.parse(state.updatedAt) <= Number(read(files(dir).stopMark)))
    ) {
      console.log("{}");
      return;
    }
    if (input.hook_event_name === "SessionStart") return hookSessionStart(dir);
    if (input.hook_event_name !== "Stop") return;
  }
  if (command === "hook-session-start") return hookSessionStart(dir);
  await hookStop(input, dir, state);
}

function fail(msg: string): never {
  console.error(msg);
  process.exit(1);
}

const [cmd, arg, ...rest] = process.argv.slice(2);
switch (cmd) {
  case "dir":
    console.log(runDir(arg));
    break;
  case "state":
    if (arg !== "publish") fail("usage: run.js state publish [worktree]");
    await publishState(rest[0]);
    break;
  case "hook-stop":
  case "hook-session-start":
  case "hook-codex":
    await runHook(cmd);
    break;
  default:
    fail("usage: run.js dir|state publish|hook-stop|hook-session-start|hook-codex [arg]");
}
