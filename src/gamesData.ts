/**
 * Games & Updates domain data.
 *
 * This module is intentionally dependency-free so the deployment kit can be
 * rendered both on the dashboard and inside generated batch files.
 *
 * IMPORTANT: robocopy and Kestrel cannot execute inside a static GitHub Pages
 * build. Everything here generates a real, copyable deployment kit; execution
 * in the UI is simulated and clearly labelled as such.
 */

export type UpdateScope = "all" | "zone" | "selected" | "single";

export interface GameTitle {
  id: string;
  name: string;
  short: string;
  publisher: string;
  genre: string;
  accent: string;
  accent2: string;
  installGb: number;
  currentVersion: string;
  latestVersion: string;
  updateGb: number;
  lastUpdated: string;
  featured?: boolean;
  tags: string[];
  executable: string;
  folder: string;
  popularity: number;
  players: number;
  antiCheat: string;
  platforms: string[];
}

export interface RobocopySettings {
  sourceRoot: string;
  destinationRoot: string;
  arguments: string;
  batchName: string;
  kestrelUrl: string;
  kestrelPort: number;
  apiKey: string;
  autoStart: boolean;
  verify: boolean;
  restartClient: boolean;
  pauseIfInUse: boolean;
  sequential: boolean;
  mirror: boolean;
  excludeDirs: string;
}

export type TargetStatus = "queued" | "running" | "done" | "failed" | "paused";
export type JobStatus = "queued" | "running" | "paused" | "done" | "failed" | "cancelled";

export interface UpdateTargetState {
  id: string;
  status: TargetStatus;
  progress: number;
}

export interface UpdateJob {
  id: string;
  gameId: string;
  gameName: string;
  version: string;
  scope: UpdateScope;
  scopeLabel: string;
  targetIds: string[];
  targets: UpdateTargetState[];
  status: JobStatus;
  progress: number;
  mode: "parallel" | "sequential";
  startedAt: number;
  finishedAt?: number;
  bytesGb: number;
  robocopy: string;
  kestrelUrl: string;
  batch: string;
  log: string[];
}

export const GAME_LIBRARY: GameTitle[] = [
  {
    id: "dota2",
    name: "Dota 2",
    short: "DOTA",
    publisher: "Valve",
    genre: "MOBA",
    accent: "#c23c2a",
    accent2: "#5e1710",
    installGb: 48,
    currentVersion: "7.39c",
    latestVersion: "7.40",
    updateGb: 2.4,
    lastUpdated: "6d ago",
    featured: true,
    tags: ["5v5", "Ranked", "Free to play"],
    executable: "dota2.exe",
    folder: "Dota 2",
    popularity: 92,
    players: 612,
    antiCheat: "VAC",
    platforms: ["Steam"],
  },
  {
    id: "cs2",
    name: "Counter-Strike 2",
    short: "CS2",
    publisher: "Valve",
    genre: "Tactical FPS",
    accent: "#e8b341",
    accent2: "#7c5310",
    installGb: 36,
    currentVersion: "1.40.7.1",
    latestVersion: "1.40.8.3",
    updateGb: 1.8,
    lastUpdated: "2d ago",
    featured: true,
    tags: ["5v5", "Premier", "Free to play"],
    executable: "cs2.exe",
    folder: "Counter-Strike 2",
    popularity: 96,
    players: 884,
    antiCheat: "VAC Live",
    platforms: ["Steam"],
  },
  {
    id: "pubg",
    name: "PUBG: BATTLEGROUNDS",
    short: "PUBG",
    publisher: "KRAFTON",
    genre: "Battle Royale",
    accent: "#f2a33c",
    accent2: "#6b3a08",
    installGb: 50,
    currentVersion: "34.2",
    latestVersion: "35.1",
    updateGb: 3.1,
    lastUpdated: "9d ago",
    tags: ["BR", "Squad", "Ranked"],
    executable: "TslGame.exe",
    folder: "PUBG",
    popularity: 78,
    players: 344,
    antiCheat: "BattlEye",
    platforms: ["Steam"],
  },
  {
    id: "lol",
    name: "League of Legends",
    short: "LoL",
    publisher: "Riot Games",
    genre: "MOBA",
    accent: "#0bc6e3",
    accent2: "#07506b",
    installGb: 32,
    currentVersion: "15.8",
    latestVersion: "15.9",
    updateGb: 1.2,
    lastUpdated: "4d ago",
    featured: true,
    tags: ["5v5", "Ranked", "Free to play"],
    executable: "LeagueClient.exe",
    folder: "League of Legends",
    popularity: 89,
    players: 526,
    antiCheat: "Vanguard",
    platforms: ["Riot Client"],
  },
  {
    id: "apex",
    name: "Apex Legends",
    short: "APEX",
    publisher: "Respawn / EA",
    genre: "Battle Royale",
    accent: "#d64545",
    accent2: "#5f1717",
    installGb: 75,
    currentVersion: "23.0",
    latestVersion: "24.1",
    updateGb: 6.8,
    lastUpdated: "12d ago",
    tags: ["BR", "Trios", "Ranked"],
    executable: "r5apex.exe",
    folder: "Apex Legends",
    popularity: 72,
    players: 298,
    antiCheat: "EAC",
    platforms: ["EA app", "Steam"],
  },
  {
    id: "fortnite",
    name: "Fortnite",
    short: "FN",
    publisher: "Epic Games",
    genre: "Battle Royale",
    accent: "#7b5cff",
    accent2: "#2d1e83",
    installGb: 42,
    currentVersion: "33.20",
    latestVersion: "34.00",
    updateGb: 4.2,
    lastUpdated: "5d ago",
    tags: ["BR", "Build", "Zero build"],
    executable: "FortniteClient-Win64-Shipping.exe",
    folder: "Fortnite",
    popularity: 84,
    players: 468,
    antiCheat: "EAC",
    platforms: ["Epic Games"],
  },
  {
    id: "rocketleague",
    name: "Rocket League",
    short: "RL",
    publisher: "Psyonix",
    genre: "Sports",
    accent: "#2f86ff",
    accent2: "#123c7c",
    installGb: 24,
    currentVersion: "2.46",
    latestVersion: "2.47",
    updateGb: 1.1,
    lastUpdated: "8d ago",
    tags: ["3v3", "Ranked", "Free to play"],
    executable: "RocketLeague.exe",
    folder: "Rocket League",
    popularity: 61,
    players: 187,
    antiCheat: "EAC",
    platforms: ["Epic Games", "Steam"],
  },
  {
    id: "overwatch",
    name: "Overwatch 2",
    short: "OW2",
    publisher: "Blizzard",
    genre: "Hero Shooter",
    accent: "#f99e1a",
    accent2: "#7a4305",
    installGb: 40,
    currentVersion: "2.14",
    latestVersion: "2.15",
    updateGb: 2.0,
    lastUpdated: "7d ago",
    tags: ["5v5", "Role queue", "Free to play"],
    executable: "Overwatch.exe",
    folder: "Overwatch",
    popularity: 66,
    players: 214,
    antiCheat: "Warden",
    platforms: ["Battle.net"],
  },
  {
    id: "warzone",
    name: "Call of Duty: Warzone",
    short: "WZ",
    publisher: "Activision",
    genre: "Battle Royale",
    accent: "#9aa7b2",
    accent2: "#3b444d",
    installGb: 120,
    currentVersion: "1.72",
    latestVersion: "1.73",
    updateGb: 8.4,
    lastUpdated: "14d ago",
    tags: ["BR", "Resurgence", "Squad"],
    executable: "cod.exe",
    folder: "Call of Duty",
    popularity: 75,
    players: 356,
    antiCheat: "Ricochet",
    platforms: ["Battle.net", "Steam"],
  },
  {
    id: "valorant",
    name: "Valorant",
    short: "VAL",
    publisher: "Riot Games",
    genre: "Tactical FPS",
    accent: "#ff4655",
    accent2: "#78141d",
    installGb: 30,
    currentVersion: "10.10",
    latestVersion: "10.11",
    updateGb: 1.6,
    lastUpdated: "3d ago",
    tags: ["5v5", "Ranked", "Free to play"],
    executable: "VALORANT.exe",
    folder: "VALORANT",
    popularity: 95,
    players: 798,
    antiCheat: "Vanguard",
    platforms: ["Riot Client"],
  },
  {
    id: "r6",
    name: "Rainbow Six Siege X",
    short: "R6",
    publisher: "Ubisoft",
    genre: "Tactical FPS",
    accent: "#5a8fd6",
    accent2: "#233f66",
    installGb: 60,
    currentVersion: "Y9S4",
    latestVersion: "Y10S1",
    updateGb: 3.3,
    lastUpdated: "21d ago",
    tags: ["5v5", "Ranked", "Tactical"],
    executable: "RainbowSix.exe",
    folder: "Rainbow Six Siege",
    popularity: 58,
    players: 142,
    antiCheat: "BattlEye",
    platforms: ["Ubisoft Connect", "Steam"],
  },
  {
    id: "rivals",
    name: "Marvel Rivals",
    short: "MR",
    publisher: "NetEase",
    genre: "Hero Shooter",
    accent: "#e23b4e",
    accent2: "#651621",
    installGb: 70,
    currentVersion: "202503",
    latestVersion: "202504",
    updateGb: 5.2,
    lastUpdated: "11d ago",
    tags: ["6v6", "Ranked", "Free to play"],
    executable: "MarvelRivals.exe",
    folder: "Marvel Rivals",
    popularity: 81,
    players: 403,
    antiCheat: "ACE",
    platforms: ["Steam"],
  },
];

export function gameById(id: string | null | undefined): GameTitle {
  return GAME_LIBRARY.find((game) => game.id === id) ?? GAME_LIBRARY[0];
}

export const DEFAULT_ROBOCOPY_SETTINGS: RobocopySettings = {
  sourceRoot: "D:\\NexusLibrary",
  destinationRoot: "\\\\%PC%\\D$\\Games",
  arguments: "/MIR /MT:16 /R:2 /W:2 /NP /TEE /XJ /FFT",
  batchName: "nexus-push-games.cmd",
  kestrelUrl: "http://192.168.10.20",
  kestrelPort: 5099,
  apiKey: "nexus-lan-key",
  autoStart: false,
  verify: true,
  restartClient: false,
  pauseIfInUse: true,
  sequential: false,
  mirror: true,
  excludeDirs: "$RECYCLE.BIN,System Volume Information",
};

const pad = (value: number) => String(value).padStart(2, "0");

export function kestrelBase(settings: RobocopySettings) {
  const base = settings.kestrelUrl.trim().replace(/\/+$/, "");
  if (!base) return `http://127.0.0.1:${settings.kestrelPort}`;
  const withPort = /:\d+$/.test(base) ? base : `${base}:${settings.kestrelPort}`;
  return withPort;
}

export function gameSource(game: GameTitle, settings: RobocopySettings) {
  return `${settings.sourceRoot.replace(/[\\/]+$/, "")}\\${game.folder}`;
}

export function gameDestination(game: GameTitle, settings: RobocopySettings, pc: string) {
  return `${settings.destinationRoot.replace(/[\\/]+$/, "").replace(/%PC%/gi, pc)}\\${game.folder}`;
}

export function robocopyFlags(settings: RobocopySettings) {
  const flags = settings.arguments.trim() || "/MIR /MT:16 /R:2 /W:2 /NP /TEE";
  const extra = [
    settings.mirror && !/\/MIR\b/i.test(flags) ? "/MIR" : "",
    settings.verify && !/\/V\b/i.test(flags) ? "/V" : "",
    settings.excludeDirs.trim() ? `/XD ${settings.excludeDirs.trim()}` : "",
  ]
    .filter(Boolean)
    .join(" ");
  return extra ? `${flags} ${extra}` : flags;
}

export function buildRobocopyCommand(
  game: GameTitle,
  settings: RobocopySettings,
  pc = "%PC%",
) {
  return `robocopy "${gameSource(game, settings)}" "${gameDestination(game, settings, pc)}" ${robocopyFlags(settings)}`;
}

export function buildBatchScript(
  game: GameTitle,
  targetIds: string[],
  settings: RobocopySettings,
) {
  const base = kestrelBase(settings);
  const flags = robocopyFlags(settings);
  const source = gameSource(game, settings);
  const lines: string[] = [
    "@echo off",
    "setlocal EnableExtensions EnableDelayedExpansion",
    `title Nexus OS - push ${game.name} ${game.latestVersion}`,
    ":: ------------------------------------------------------------------",
    ":: Generated by Nexus Lounge OS - Games & Updates deployment kit.",
    ":: Run this on the LAN controller. It copies from the local library to",
    ":: each client over SMB and reports progress to the Kestrel agent.",
    ":: ------------------------------------------------------------------",
    `set "GAME=${game.name}"`,
    `set "VERSION=${game.latestVersion}"`,
    `set "SRC=${source}"`,
    `set "DESTROOT=${settings.destinationRoot}"`,
    `set "KESTREL=${base}"`,
    `set "API_KEY=${settings.apiKey}"`,
    `set "FLAGS=${flags}"`,
    'set "LOGDIR=%ProgramData%\\NexusOS\\updates"',
    'if not exist "%LOGDIR%" mkdir "%LOGDIR%"',
    "",
    "echo ============================================================",
    "echo  Nexus OS game push",
    'echo  Game   : %GAME%',
    'echo  Version: %VERSION%',
    'echo  Source : %SRC%',
    `echo  Targets: ${targetIds.join(" ")}`,
    "echo ============================================================",
    "",
  ];

  if (settings.pauseIfInUse) {
    lines.push(
      'curl -s -m 3 -X POST "%KESTREL%/api/updates/preflight" -H "X-Api-Key: %API_KEY%" -H "Content-Type: application/json" -d "{\\"game\\":\\"%GAME%\\",\\"version\\":\\"%VERSION%\\",\\"pauseIfInUse\\":true}" >nul 2>&1',
      "",
    );
  }

  targetIds.forEach((pc) => {
    const destination = gameDestination(game, settings, pc);
    const log = `%LOGDIR%\\${pc}-${game.id}.log`;
    lines.push(
      `echo.`,
      `echo --- ${pc} ------------------------------------------------`,
      `robocopy "%SRC%" "${destination}" %FLAGS% /LOG+:"${log}"`,
      "set \"RC=!ERRORLEVEL!\"",
      "if !RC! GEQ 8 (",
      `  echo [FAIL] ${pc} - robocopy exit !RC!`,
      `  curl -s -m 5 -X POST "%KESTREL%/api/updates/station" -H "X-Api-Key: %API_KEY%" -H "Content-Type: application/json" -d "{\\"station\\":\\"${pc}\\",\\"game\\":\\"%GAME%\\",\\"version\\":\\"%VERSION%\\",\\"status\\":\\"failed\\",\\"code\\":!RC!}" >nul 2>&1`,
      ") else (",
      `  echo [ OK ] ${pc}`,
      `  curl -s -m 5 -X POST "%KESTREL%/api/updates/station" -H "X-Api-Key: %API_KEY%" -H "Content-Type: application/json" -d "{\\"station\\":\\"${pc}\\",\\"game\\":\\"%GAME%\\",\\"version\\":\\"%VERSION%\\",\\"status\\":\\"done\\",\\"code\\":!RC!}" >nul 2>&1`,
      ")",
    );
    if (settings.restartClient) {
      lines.push(
        `shutdown /r /t 20 /m \\\\${pc} /c "Nexus OS: ${game.name} update installed" >nul 2>&1`,
      );
    }
    lines.push("");
  });

  lines.push(
    `curl -s -m 5 -X POST "%KESTREL%/api/updates/complete" -H "X-Api-Key: %API_KEY%" -H "Content-Type: application/json" -d "{\\"game\\":\\"%GAME%\\",\\"version\\":\\"%VERSION%\\",\\"stations\\":${targetIds.length}}" >nul 2>&1`,
    "",
    "echo.",
    "echo [Nexus] Push finished. Logs in %LOGDIR%.",
    "echo.",
    "pause",
  );

  return lines.join("\r\n");
}

export const KESTREL_SNIPPET = `// Nexus LAN agent - minimal Kestrel update reporter (net9.0)
var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls("http://0.0.0.0:5099");
var app = builder.Build();

var key = Environment.GetEnvironmentVariable("NEXUS_API_KEY") ?? "nexus-lan-key";
var events = new List<object>();

app.MapGet("/health", () => Results.Ok(new { ok = true, service = "nexus-kestrel" }));

app.MapPost("/api/updates/station", (HttpRequest req, StationEvent evt) =>
{
    if (req.Headers["X-Api-Key"] != key) return Results.Unauthorized();
    events.Add(evt);
    Console.WriteLine($"[{evt.Station}] {evt.Game} {evt.Status}");
    return Results.Ok(new { received = true, at = DateTimeOffset.UtcNow });
});

app.MapPost("/api/updates/preflight", (HttpRequest req, Preflight reqBody) =>
    req.Headers["X-Api-Key"] != key
        ? Results.Unauthorized()
        : Results.Ok(new { safe = true, paused = reqBody.PauseIfInUse }));

app.MapPost("/api/updates/complete", (HttpRequest req, Complete evt) =>
    req.Headers["X-Api-Key"] != key
        ? Results.Unauthorized()
        : Results.Ok(new { fanout = evt.Stations }));

app.MapGet("/api/updates/events", () => Results.Ok(events));
app.Run();

record StationEvent(string Station, string Game, string Version, string Status, int Code);
record Preflight(string Game, string Version, bool PauseIfInUse);
record Complete(string Game, string Version, int Stations);`;

export const UPDATE_LOG_STEPS = [
  "Kestrel preflight acknowledged · LAN reachable · 1.2 ms",
  "Robocopy /MIR started · catalog diff calculated",
  "Scanning destination tree · excluded $RECYCLE.BIN, System Volume Information",
  "Copying new and changed files · multithreaded /MT:16",
  "Verifying file hashes · /V",
  "Cleaning extra destination files · mirror mode",
  "Robocopy exit 1 · files copied successfully",
  "Client agent reported OK · update recorded under current version",
];

export function generatedAtLabel() {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
    now.getHours(),
  )}:${pad(now.getMinutes())}`;
}
