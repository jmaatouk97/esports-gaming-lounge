import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useSearchParams } from "react-router-dom";
import { Button as HeroButton, Card, Chip, ProgressBar, Tabs } from "@heroui/react";
import { Button, Switch, useToast } from "open-glass-ui";
import {
  Activity,
  ArrowDownToLine,
  ArrowUpFromLine,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleStop,
  Clipboard,
  Copy,
  Cpu,
  Download,
  Gamepad2,
  HardDrive,
  LoaderCircle,
  Monitor,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  ShieldCheck,
  Terminal,
  Trash2,
  UploadCloud,
  Users,
  Wifi,
  Zap,
} from "lucide-react";
import { PageHeader } from "../components/Bits";
import { useApp } from "../store";
import {
  GAME_LIBRARY,
  KESTREL_SNIPPET,
  buildBatchScript,
  buildRobocopyCommand,
  gameById,
  generatedAtLabel,
  kestrelBase,
  robocopyFlags,
  type GameTitle,
  type UpdateJob,
  type UpdateScope,
} from "../gamesData";

const ZONES = ["Main Hall", "VIP Room", "Console Zone", "Esports Arena"] as const;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const normalize = (deg: number) => ((deg % 360) + 360) % 360;
const signedDelta = (deg: number) => {
  const value = normalize(deg);
  return value > 180 ? value - 360 : value;
};

function statusTone(status: UpdateJob["status"]) {
  if (status === "done") return "success" as const;
  if (status === "running") return "accent" as const;
  if (status === "paused") return "warning" as const;
  if (status === "cancelled" || status === "failed") return "danger" as const;
  return "default" as const;
}

function downloadFile(name: string, content: string) {
  try {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = name;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    /* downloading can be blocked in sandboxed frames */
  }
}

function HaloShowcase({
  games,
  selected,
  onSelect,
  onPush,
  onConfigure,
}: {
  games: GameTitle[];
  selected: GameTitle;
  onSelect: (game: GameTitle) => void;
  onPush: (game: GameTitle) => void;
  onConfigure: (game: GameTitle) => void;
}) {
  const [rotation, setRotation] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [auto, setAuto] = useState(true);
  const dragRef = useRef({ active: false, startX: 0, startRotation: 0, moved: false });
  const step = 360 / Math.max(1, games.length);
  const reduced = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    if (!auto || dragging || reduced.current) return;
    const id = window.setInterval(() => setRotation((value) => value - step), 3400);
    return () => window.clearInterval(id);
  }, [auto, dragging, step]);

  const faceIndex = useMemo(() => {
    let best = 0;
    let bestDistance = Number.POSITIVE_INFINITY;
    games.forEach((game, index) => {
      const distance = Math.abs(signedDelta(index * step + rotation));
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    });
    return best;
  }, [games, rotation, step]);

  useEffect(() => {
    const game = games[faceIndex];
    if (game && game.id !== selected.id) onSelect(game);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [faceIndex]);

  const focus = (index: number) => {
    const game = games[index];
    if (!game) return;
    onSelect(game);
    setRotation((value) => value - signedDelta(index * step + value));
  };

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)]">
      <div
        className="halo-viewport"
        data-dragging={dragging}
        onPointerDown={(event) => {
          if ((event.target as HTMLElement).closest("button")) return;
          dragRef.current = {
            active: true,
            startX: event.clientX,
            startRotation: rotation,
            moved: false,
          };
          setDragging(true);
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!dragRef.current.active) return;
          const delta = event.clientX - dragRef.current.startX;
          if (Math.abs(delta) > 4) dragRef.current.moved = true;
          setRotation(dragRef.current.startRotation + delta * 0.28);
        }}
        onPointerUp={(event) => {
          dragRef.current.active = false;
          setDragging(false);
          try {
            event.currentTarget.releasePointerCapture(event.pointerId);
          } catch {
            /* capture may already be released */
          }
        }}
        onPointerCancel={() => {
          dragRef.current.active = false;
          setDragging(false);
        }}
        aria-label="Drag to spin the game ring"
      >
        <div className="halo-ring" data-animated={!dragging} style={{ transform: `rotateY(${rotation}deg)` }}>
          {games.map((game, index) => {
            const angle = index * step + rotation;
            const depth = Math.cos((angle * Math.PI) / 180);
            const active = game.id === selected.id;
            return (
              <button
                key={game.id}
                type="button"
                className="halo-node"
                data-active={active}
                onClick={() => focus(index)}
                aria-label={`Show ${game.name}`}
                style={
                  {
                    "--angle": `${index * step}deg`,
                    "--halo-accent": game.accent,
                    opacity: clamp(0.42 + Math.max(0, depth) * 0.58, 0.42, 1),
                    filter: depth < -0.2 ? `blur(${Math.min(2.4, -depth * 2)}px)` : "none",
                  } as CSSProperties
                }
              >
                <span className="flex h-full flex-col justify-between p-3">
                  <span className="flex items-center justify-between">
                    <span className="font-mono text-[9px] font-semibold tracking-[0.14em] text-white/60">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {game.latestVersion !== game.currentVersion && (
                      <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                    )}
                  </span>
                  <span className="font-mono text-[30px] font-bold leading-none tracking-[-0.08em] text-white/95">
                    {game.short}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[11px] font-medium text-white/90">
                      {game.name}
                    </span>
                    <span className="block truncate text-[9px] text-white/50">
                      {game.genre} · {game.installGb} GB
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div
          className="halo-core"
          style={{ ["--theme-primary" as string]: selected.accent }}
          aria-hidden="true"
        >
          <div className="grid size-14 place-items-center rounded-full border border-white/10 bg-black/25 backdrop-blur-md">
            <Gamepad2 size={20} className="text-white/85" />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-4 flex items-center justify-center gap-2">
          <button
            type="button"
            className="pointer-events-auto grid size-7 place-items-center rounded-lg border border-[color:var(--hairline)] bg-[rgb(var(--ink-rgb)/0.06)] text-[rgb(var(--ink-rgb)/0.7)] transition hover:bg-[rgb(var(--ink-rgb)/0.12)]"
            onClick={() => focus((faceIndex - 1 + games.length) % games.length)}
            aria-label="Previous game"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            className="pointer-events-auto flex h-7 items-center gap-1.5 rounded-lg border border-[color:var(--hairline)] bg-[rgb(var(--ink-rgb)/0.06)] px-2.5 text-[9.5px] text-[rgb(var(--ink-rgb)/0.65)] transition hover:bg-[rgb(var(--ink-rgb)/0.12)]"
            onClick={() => setAuto((value) => !value)}
            aria-label={auto ? "Pause ring rotation" : "Resume ring rotation"}
          >
            {auto ? <Pause size={10} /> : <Play size={10} />}
            {auto ? "Auto" : "Paused"}
          </button>
          <button
            type="button"
            className="pointer-events-auto grid size-7 place-items-center rounded-lg border border-[color:var(--hairline)] bg-[rgb(var(--ink-rgb)/0.06)] text-[rgb(var(--ink-rgb)/0.7)] transition hover:bg-[rgb(var(--ink-rgb)/0.12)]"
            onClick={() => focus((faceIndex + 1) % games.length)}
            aria-label="Next game"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div
        className="halo-detail hero-ui-root"
        style={{ ["--halo-accent" as string]: selected.accent }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="halo-letter">{selected.short}</div>
          <Chip color={selected.latestVersion !== selected.currentVersion ? "warning" : "success"} variant="soft" size="sm">
            {selected.latestVersion !== selected.currentVersion ? "Update ready" : "Up to date"}
          </Chip>
        </div>
        <div className="mt-3 min-w-0">
          <h3 className="truncate text-[20px] font-semibold tracking-[-0.03em] text-[rgb(var(--ink-rgb)/0.95)]">
            {selected.name}
          </h3>
          <p className="mt-0.5 text-[11px] text-[rgb(var(--ink-rgb)/0.48)]">
            {selected.publisher} · {selected.genre}
          </p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {[
            { label: "Installed", value: `${selected.installGb} GB`, icon: HardDrive },
            { label: "Active players", value: selected.players.toLocaleString(), icon: Users },
            { label: "Current", value: `v${selected.currentVersion}`, icon: ShieldCheck },
            { label: "Latest", value: `v${selected.latestVersion}`, icon: ArrowUpFromLine },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[color:var(--hairline)] bg-[rgb(var(--ink-rgb)/0.03)] p-2.5"
            >
              <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.11em] text-[rgb(var(--ink-rgb)/0.4)]">
                <item.icon size={10} /> {item.label}
              </div>
              <p className="num mt-1 text-[13px] font-medium text-[rgb(var(--ink-rgb)/0.88)]">
                {item.value}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {selected.tags.map((tag) => (
            <span key={tag} className="chip !h-5 !text-[9.5px]">
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          <HeroButton
            variant="primary"
            size="sm"
            className="h-9 flex-1 rounded-lg px-3 text-[11.5px] font-semibold"
            style={{ background: "var(--theme-primary)", color: "#fff" }}
            onPress={() => onPush(selected)}
          >
            <UploadCloud size={13} /> Push update
          </HeroButton>
          <Button variant="secondary" size="small" className="h-9" onClick={() => onConfigure(selected)}>
            Configure
          </Button>
        </div>
        <p className="mt-2 text-[9px] leading-relaxed text-[rgb(var(--ink-rgb)/0.35)]">
          Drag the ring to spin · click a game to inspect · pushes are simulated on this static build
        </p>
      </div>
    </div>
  );
}

function GamesList({ onConfigure }: { onConfigure: (game: GameTitle) => void }) {
  const { toast } = useToast();
  const stations = useApp((s) => s.stations);
  const updateGameId = useApp((s) => s.updateGameId);
  const quickPushUpdate = useApp((s) => s.quickPushUpdate);
  const prepareGameUpdate = useApp((s) => s.prepareGameUpdate);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "updates" | "installed" | "popular">("all");
  const [sort, setSort] = useState<"popular" | "name" | "update">("popular");
  const [selectedId, setSelectedId] = useState(updateGameId);
  const selected = gameById(selectedId);

  const installCount = (game: GameTitle) =>
    stations.filter((station) => station.game === game.name).length;

  const games = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = GAME_LIBRARY.filter((game) => {
      const matches = !needle || `${game.name} ${game.genre} ${game.publisher} ${game.tags.join(" ")}`.toLowerCase().includes(needle);
      if (!matches) return false;
      if (filter === "updates") return game.latestVersion !== game.currentVersion;
      if (filter === "installed") return installCount(game) > 0;
      if (filter === "popular") return game.popularity >= 80;
      return true;
    });
    return [...list].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "update") return b.updateGb - a.updateGb;
      return b.popularity - a.popularity;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, filter, sort, stations]);

  const pushAll = (game: GameTitle) => {
    const ids = stations.filter((station) => station.status !== "maintenance").map((station) => station.id);
    if (!ids.length) return;
    quickPushUpdate(ids, game.id);
    toast({
      title: `Push started · ${game.name}`,
      description: `${game.latestVersion} · ${ids.length} stations · simulated deploy kit generated`,
      duration: 4200,
    });
  };

  const configure = (game: GameTitle) => {
    prepareGameUpdate(stations.map((station) => station.id), game.id);
    onConfigure(game);
  };

  const pending = GAME_LIBRARY.filter((game) => game.latestVersion !== game.currentVersion);
  const totalSize = GAME_LIBRARY.reduce((sum, game) => sum + game.installGb, 0);

  return (
    <div className="space-y-5">
      <HaloShowcase
        games={GAME_LIBRARY}
        selected={selected}
        onSelect={(game) => setSelectedId(game.id)}
        onPush={pushAll}
        onConfigure={configure}
      />

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { label: "Games in library", value: String(GAME_LIBRARY.length), hint: "across 4 zones", icon: Gamepad2 },
          { label: "Updates available", value: String(pending.length), hint: `${pending.reduce((n, g) => n + g.updateGb, 0).toFixed(1)} GB payload`, icon: ArrowUpFromLine },
          { label: "Installed footprint", value: `${totalSize} GB`, hint: "per reference image", icon: HardDrive },
          { label: "Concurrent players", value: GAME_LIBRARY.reduce((n, g) => n + g.players, 0).toLocaleString(), hint: "global live estimate", icon: Activity },
        ].map((item) => (
          <Card key={item.label} className="glass-card hero-ui-root !rounded-2xl !p-3.5 !shadow-none">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[10px] font-medium text-[rgb(var(--ink-rgb)/0.48)]">{item.label}</p>
              <item.icon size={14} className="text-[rgb(var(--ink-rgb)/0.35)]" />
            </div>
            <p className="num mt-2 text-[22px] font-medium leading-none text-[rgb(var(--ink-rgb)/0.93)]">{item.value}</p>
            <p className="mt-1.5 text-[9.5px] text-[rgb(var(--ink-rgb)/0.38)]">{item.hint}</p>
          </Card>
        ))}
      </div>

      <div className="glass-card p-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[190px] flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[rgb(var(--ink-rgb)/0.35)]" />
            <input
              className="hero-field !pl-9"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search games, genre, publisher…"
              aria-label="Search game library"
            />
          </div>
          <div className="segmented" role="group" aria-label="Library filter">
            {(
              [
                ["all", "All"],
                ["updates", "Updates"],
                ["installed", "Installed"],
                ["popular", "Popular"],
              ] as const
            ).map(([id, label]) => (
              <button key={id} type="button" data-active={filter === id} onClick={() => setFilter(id)}>
                {label}
              </button>
            ))}
          </div>
          <select
            className="hero-field !w-[130px]"
            value={sort}
            onChange={(event) => setSort(event.target.value as typeof sort)}
            aria-label="Sort games"
          >
            <option value="popular">Most popular</option>
            <option value="name">Name A–Z</option>
            <option value="update">Largest update</option>
          </select>
        </div>
      </div>

      {games.length === 0 ? (
        <div className="glass-card grid place-items-center px-6 py-14 text-center">
          <Search size={22} className="text-[rgb(var(--ink-rgb)/0.25)]" />
          <p className="mt-3 text-[13px] font-medium text-[rgb(var(--ink-rgb)/0.7)]">No games match that filter</p>
          <p className="mt-1 text-[11px] text-[rgb(var(--ink-rgb)/0.38)]">Try another search or choose “All”.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {games.map((game) => {
            const installs = installCount(game);
            const hasUpdate = game.latestVersion !== game.currentVersion;
            return (
              <div
                key={game.id}
                className="game-tile hero-ui-root"
                data-active={game.id === selected.id}
                style={{ ["--game-accent" as string]: game.accent }}
              >
                <div className="game-tile-art">
                  <span className="absolute bottom-2 left-3 font-mono text-[26px] font-bold tracking-[-0.08em] text-white/90">
                    {game.short}
                  </span>
                  <span className="absolute right-2 top-2 rounded-md border border-white/15 bg-black/25 px-1.5 py-0.5 font-mono text-[8px] text-white/70 backdrop-blur-sm">
                    {game.genre}
                  </span>
                </div>
                <div className="mt-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-[13px] font-semibold text-[rgb(var(--ink-rgb)/0.92)]">{game.name}</h3>
                    <p className="mt-0.5 truncate text-[10px] text-[rgb(var(--ink-rgb)/0.4)]">{game.publisher}</p>
                  </div>
                  {hasUpdate ? (
                    <Chip color="warning" variant="soft" size="sm">New</Chip>
                  ) : (
                    <Chip color="success" variant="soft" size="sm">Ready</Chip>
                  )}
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[color:var(--hairline)] pt-3">
                  <div>
                    <p className="text-[9px] text-[rgb(var(--ink-rgb)/0.38)]">Version</p>
                    <p className="num mt-0.5 text-[10.5px] text-[rgb(var(--ink-rgb)/0.78)]">v{game.currentVersion}</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-[rgb(var(--ink-rgb)/0.38)]">Size</p>
                    <p className="num mt-0.5 text-[10.5px] text-[rgb(var(--ink-rgb)/0.78)]">{game.installGb} GB</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-[rgb(var(--ink-rgb)/0.38)]">Stations</p>
                    <p className="num mt-0.5 text-[10.5px] text-[rgb(var(--ink-rgb)/0.78)]">{installs || "—"}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Button
                    variant="quiet"
                    size="small"
                    className="flex-1 !text-[10.5px]"
                    onClick={() => configure(game)}
                  >
                    Manage
                  </Button>
                  <Button
                    variant="primary"
                    size="small"
                    className="!text-[10.5px]"
                    disabled={!hasUpdate}
                    onClick={() => pushAll(game)}
                  >
                    <UploadCloud size={12} /> Push
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function UpdateLog({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLPreElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [lines.length]);
  return (
    <pre ref={ref} className="code-block !max-h-[150px] !text-[10px]">
      {lines.slice(-16).join("\n")}
    </pre>
  );
}

function JobCard({ job }: { job: UpdateJob }) {
  const { toast } = useToast();
  const pauseUpdateJob = useApp((s) => s.pauseUpdateJob);
  const resumeUpdateJob = useApp((s) => s.resumeUpdateJob);
  const cancelUpdateJob = useApp((s) => s.cancelUpdateJob);
  const retryUpdateJob = useApp((s) => s.retryUpdateJob);
  const removeUpdateJob = useApp((s) => s.removeUpdateJob);
  const game = gameById(job.gameId);

  const copy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).then(
      () => toast({ title: `Copied ${label}` }),
      () => toast({ title: "Clipboard unavailable", description: "Select the text and copy manually." }),
    );
  };

  return (
    <div className="job-card hero-ui-root" data-status={job.status}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="grid size-9 shrink-0 place-items-center rounded-lg font-mono text-[11px] font-bold text-white"
            style={{ background: `linear-gradient(145deg, ${game.accent}, ${game.accent2})` }}
          >
            {game.short}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-[13px] font-semibold text-[rgb(var(--ink-rgb)/0.9)]">
                {job.gameName}
              </h3>
              <Chip color={statusTone(job.status)} variant="soft" size="sm">
                {job.status}
              </Chip>
            </div>
            <p className="mt-0.5 truncate font-mono text-[10px] text-[rgb(var(--ink-rgb)/0.42)]">
              {job.id} · v{job.version} · {job.scopeLabel} · {job.mode}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {job.status === "running" && (
            <Button variant="quiet" size="small" onClick={() => pauseUpdateJob(job.id)}>
              <Pause size={12} /> Pause
            </Button>
          )}
          {job.status === "paused" && (
            <Button variant="primary" size="small" onClick={() => resumeUpdateJob(job.id)}>
              <Play size={12} /> Resume
            </Button>
          )}
          {["done", "cancelled", "failed"].includes(job.status) && (
            <Button variant="secondary" size="small" onClick={() => retryUpdateJob(job.id)}>
              <RotateCcw size={12} /> Retry
            </Button>
          )}
          {["running", "paused", "queued"].includes(job.status) && (
            <Button variant="quiet" size="small" onClick={() => cancelUpdateJob(job.id)}>
              <CircleStop size={12} /> Cancel
            </Button>
          )}
          <Button variant="quiet" size="small" onClick={() => copy(job.batch, "batch script")}>
            <Copy size={12} /> Batch
          </Button>
          <Button
            variant="quiet"
            size="small"
            aria-label="Remove job"
            onClick={() => removeUpdateJob(job.id)}
          >
            <Trash2 size={12} />
          </Button>
        </div>
      </div>

      <div className="mt-3.5 flex items-center gap-3">
        <ProgressBar
          aria-label={`Deployment progress for ${job.gameName}`}
          className="flex-1"
          value={Math.round(job.progress)}
        >
          <ProgressBar.Track>
            <ProgressBar.Fill />
          </ProgressBar.Track>
          <ProgressBar.Output />
        </ProgressBar>
        <span className="num w-10 text-right text-[11px] text-[rgb(var(--ink-rgb)/0.7)]">
          {Math.round(job.progress)}%
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {job.targets.map((target) => (
          <span
            key={target.id}
            className="chip !h-6 !gap-1.5 !text-[9.5px]"
            style={
              target.status === "done"
                ? { borderColor: "rgb(52 211 153 / 0.3)", color: "#34d399" }
                : target.status === "running"
                  ? { borderColor: "color-mix(in srgb, var(--theme-primary) 40%, transparent)", color: "var(--theme-primary)" }
                  : target.status === "failed"
                    ? { borderColor: "rgb(248 113 113 / 0.3)", color: "#fb7185" }
                    : undefined
            }
          >
            {target.status === "done" ? (
              <Check size={9} />
            ) : target.status === "running" ? (
              <LoaderCircle size={9} className="animate-spin" />
            ) : (
              <span className="size-1 rounded-full bg-current opacity-50" />
            )}
            {target.id}
            {target.status === "running" && <span className="num opacity-60">{target.progress}%</span>}
          </span>
        ))}
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_auto]">
        <UpdateLog lines={job.log} />
        <div className="flex flex-col justify-end gap-1.5 text-[9.5px] text-[rgb(var(--ink-rgb)/0.4)]">
          <span className="flex items-center gap-1.5"><Wifi size={10} /> {job.kestrelUrl}</span>
          <span className="flex items-center gap-1.5"><HardDrive size={10} /> {job.bytesGb.toFixed(1)} GB total</span>
          <span className="flex items-center gap-1.5"><Terminal size={10} /> robocopy + Kestrel</span>
          <Button
            variant="quiet"
            size="small"
            onClick={() =>
              downloadFile(`${job.id}-${job.gameId}.cmd`, job.batch)
            }
          >
            <Download size={11} /> Download .cmd
          </Button>
        </div>
      </div>
      <p className="mt-2 text-[9px] text-[rgb(var(--ink-rgb)/0.3)]">
        Simulated job · no files are copied by this browser. Download the generated .cmd for the real Windows workflow.
      </p>
    </div>
  );
}

function UpdatesPanel() {
  const { toast } = useToast();
  const stations = useApp((s) => s.stations);
  const settings = useApp((s) => s.updateSettings);
  const setUpdateSettings = useApp((s) => s.setUpdateSettings);
  const resetUpdateSettings = useApp((s) => s.resetUpdateSettings);
  const updateJobs = useApp((s) => s.updateJobs);
  const updateTargets = useApp((s) => s.updateTargets);
  const updateGameId = useApp((s) => s.updateGameId);
  const updateScope = useApp((s) => s.updateScope);
  const updateMode = useApp((s) => s.updateMode);
  const setUpdateGame = useApp((s) => s.setUpdateGame);
  const setUpdateScope = useApp((s) => s.setUpdateScope);
  const setUpdateMode = useApp((s) => s.setUpdateMode);
  const setUpdateTargets = useApp((s) => s.setUpdateTargets);
  const queueUpdateJob = useApp((s) => s.queueUpdateJob);
  const selectedIds = useApp((s) => s.selectedIds);

  const [zone, setZone] = useState<string>(stations[0]?.zone ?? ZONES[0]);
  const [singleId, setSingleId] = useState(stations[0]?.id ?? "");
  const [kestrelOnline, setKestrelOnline] = useState(true);
  const [healthChecked, setHealthChecked] = useState<string | null>(null);
  const [showKestrelCode, setShowKestrelCode] = useState(false);
  const jobsRef = useRef<HTMLDivElement>(null);

  const game = gameById(updateGameId);
  const targets = useMemo(() => {
    if (updateScope === "all") return stations.map((station) => station.id);
    if (updateScope === "zone") return stations.filter((station) => station.zone === zone).map((station) => station.id);
    if (updateScope === "single") return singleId ? [singleId] : [];
    return updateTargets.length ? updateTargets : selectedIds;
  }, [updateScope, stations, zone, singleId, updateTargets, selectedIds]);

  const robocopy = buildRobocopyCommand(game, settings, "%PC%");
  const batch = buildBatchScript(game, targets.length ? targets : ["MH-01"], settings);
  const scopeLabel =
    updateScope === "all"
      ? `All stations (${targets.length})`
      : updateScope === "zone"
        ? `${zone} (${targets.length})`
        : updateScope === "single"
          ? singleId || "No station selected"
          : `Selected stations (${targets.length})`;

  const copy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).then(
      () => toast({ title: `Copied ${label}`, description: "Ready to paste into your tooling." }),
      () => toast({ title: "Clipboard unavailable", description: "Select the text and copy manually." }),
    );
  };

  const deploy = () => {
    if (!targets.length) {
      toast({ title: "No target stations", description: "Choose a scope with at least one station.", duration: 3600 });
      return;
    }
    queueUpdateJob({
      gameId: game.id,
      targetIds: targets,
      scope: updateScope,
      scopeLabel,
      mode: updateMode,
      robocopy,
      batch,
    });
    setUpdateTargets(targets);
    toast({
      title: `Push started · ${game.name}`,
      description: `${targets.length} station(s) · ${updateMode} rollout · simulated`,
      duration: 4200,
    });
    window.setTimeout(() => jobsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
  };

  const estSeconds = Math.round(targets.length * (updateMode === "sequential" ? 9 : 3) + game.updateGb * 1.5);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-3">
          <div className="glass-card p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="eyebrow">Deployment plan</p>
                <h3 className="mt-1 text-[15px] font-semibold tracking-[-0.02em] text-[rgb(var(--ink-rgb)/0.92)]">
                  Push game update to client PCs
                </h3>
              </div>
              <span className="chip !text-[9.5px]">
                <span className="dot dot-live" /> Kestrel {kestrelOnline ? "online" : "offline"}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="field-label">Target scope</span>
                <div className="segmented mt-1.5 flex-wrap" role="group" aria-label="Update scope">
                  {(
                    [
                      ["all", "All PCs"],
                      ["zone", "Zone"],
                      ["selected", "Selected"],
                      ["single", "Single"],
                    ] as const
                  ).map(([id, label]) => (
                    <button key={id} type="button" data-active={updateScope === id} onClick={() => setUpdateScope(id)}>
                      {label}
                    </button>
                  ))}
                </div>
              </label>
              <label className="block">
                <span className="field-label">Game</span>
                <select
                  className="hero-field mt-1.5"
                  value={game.id}
                  onChange={(event) => setUpdateGame(event.target.value)}
                  aria-label="Game to update"
                >
                  {GAME_LIBRARY.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} · v{item.latestVersion}
                    </option>
                  ))}
                </select>
              </label>
              {updateScope === "zone" && (
                <label className="block">
                  <span className="field-label">Zone</span>
                  <select className="hero-field mt-1.5" value={zone} onChange={(event) => setZone(event.target.value)}>
                    {ZONES.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </label>
              )}
              {updateScope === "single" && (
                <label className="block">
                  <span className="field-label">Station</span>
                  <select className="hero-field mt-1.5" value={singleId} onChange={(event) => setSingleId(event.target.value)}>
                    {stations.map((station) => (
                      <option key={station.id} value={station.id}>
                        {station.id} · {station.zone}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="block">
                <span className="field-label">Rollout</span>
                <div className="segmented mt-1.5" role="group" aria-label="Rollout mode">
                  <button type="button" data-active={updateMode === "parallel"} onClick={() => setUpdateMode("parallel")}>
                    <Zap size={10} className="mr-1 inline" /> Batch
                  </button>
                  <button type="button" data-active={updateMode === "sequential"} onClick={() => setUpdateMode("sequential")}>
                    <ArrowDownToLine size={10} className="mr-1 inline" /> One by one
                  </button>
                </div>
              </label>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { label: "Stations", value: String(targets.length), icon: Monitor },
                { label: "Payload", value: `${(game.updateGb * Math.max(1, targets.length)).toFixed(1)} GB`, icon: HardDrive },
                { label: "Estimated", value: `~${estSeconds}s`, icon: Activity },
                { label: "Protocol", value: "SMB / HTTP", icon: Wifi },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-[color:var(--hairline)] bg-[rgb(var(--ink-rgb)/0.03)] p-2.5">
                  <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.1em] text-[rgb(var(--ink-rgb)/0.4)]">
                    <item.icon size={10} /> {item.label}
                  </div>
                  <p className="num mt-1 text-[13px] text-[rgb(var(--ink-rgb)/0.86)]">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[color:var(--hairline)] pt-3.5">
              <HeroButton
                variant="primary"
                size="sm"
                className="h-10 rounded-lg px-5 text-[12px] font-semibold"
                style={{ background: "var(--theme-primary)", color: "#fff" }}
                onPress={deploy}
              >
                <UploadCloud size={14} /> Deploy update
              </HeroButton>
              <Button variant="secondary" size="small" className="h-10" onClick={() => copy(batch, settings.batchName)}>
                <Clipboard size={13} /> Copy batch
              </Button>
              <Button
                variant="secondary"
                size="small"
                className="h-10"
                onClick={() => downloadFile(settings.batchName, batch)}
              >
                <Download size={13} /> Download .cmd
              </Button>
              <span className="ml-auto text-[9.5px] text-[rgb(var(--ink-rgb)/0.35)]">
                Scope: {scopeLabel}
              </span>
            </div>
            <p className="mt-2 text-[9.5px] leading-relaxed text-[rgb(var(--ink-rgb)/0.38)]">
              The dashboard generates a Windows batch file and a Kestrel job, then simulates the rollout locally.
              No files are copied or PCs contacted by this static build.
            </p>
          </div>

          <div className="glass-card p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Batch preview</p>
                <p className="mt-1 font-mono text-[10px] text-[rgb(var(--ink-rgb)/0.42)]">
                  {settings.batchName} · {targets.length || 1} station blocks · {generatedAtLabel()}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <Button variant="quiet" size="small" onClick={() => copy(batch, "batch script")}>
                  <Copy size={12} /> Copy
                </Button>
                <Button variant="quiet" size="small" onClick={() => copy(robocopy, "robocopy command")}>
                  <Terminal size={12} /> Command
                </Button>
              </div>
            </div>
            <pre className="code-block">{batch}</pre>
          </div>

          <div className="glass-card p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="eyebrow">Kestrel local agent</p>
                <p className="mt-1 font-mono text-[10px] text-[rgb(var(--ink-rgb)/0.42)]">
                  {kestrelBase(settings)} · /health · /api/updates/*
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`dot ${kestrelOnline ? "dot-live" : ""}`} style={!kestrelOnline ? { background: "#fb7185" } : undefined} />
                <Button
                  variant="quiet"
                  size="small"
                  onClick={() => {
                    setKestrelOnline((value) => !value);
                    toast({ title: `Kestrel agent ${kestrelOnline ? "stopped" : "started"}`, description: "Simulated service state." });
                  }}
                >
                  {kestrelOnline ? <Pause size={12} /> : <Play size={12} />}
                  {kestrelOnline ? "Stop" : "Start"}
                </Button>
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {[
                { path: "/health", hint: "Liveness probe" },
                { path: "/api/updates/station", hint: "Per-PC completion" },
                { path: "/api/updates/complete", hint: "Batch fan-in" },
              ].map((endpoint) => (
                <div key={endpoint.path} className="rounded-xl border border-[color:var(--hairline)] p-2.5">
                  <p className="truncate font-mono text-[10px] text-[rgb(var(--ink-rgb)/0.8)]">{endpoint.path}</p>
                  <p className="mt-1 text-[9px] text-[rgb(var(--ink-rgb)/0.38)]">{endpoint.hint}</p>
                  <button
                    type="button"
                    className="mt-2 text-[9.5px] text-[rgb(var(--ink-rgb)/0.5)] transition hover:text-[rgb(var(--ink-rgb)/0.9)]"
                    onClick={() => {
                      setHealthChecked(endpoint.path);
                      toast({
                        title: kestrelOnline ? `GET ${endpoint.path} · 200 OK` : "Connection refused",
                        description: kestrelOnline ? "Simulated health check." : "Start the simulated agent first.",
                      });
                    }}
                  >
                    Test endpoint →
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button variant="quiet" size="small" onClick={() => copy(KESTREL_SNIPPET, "Kestrel Program.cs")}>
                <Copy size={12} /> Copy Program.cs
              </Button>
              <Button variant="quiet" size="small" onClick={() => setShowKestrelCode((value) => !value)}>
                <Terminal size={12} /> {showKestrelCode ? "Hide" : "View"} server snippet
              </Button>
              {healthChecked && (
                <span className="num text-[9.5px] text-[rgb(var(--ink-rgb)/0.4)]">last check: {healthChecked}</span>
              )}
            </div>
            {showKestrelCode && <pre className="code-block mt-3 !max-h-[240px]">{KESTREL_SNIPPET}</pre>}
          </div>

          <div ref={jobsRef} className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Deployment queue</p>
                <p className="mt-1 text-[10.5px] text-[rgb(var(--ink-rgb)/0.4)]">
                  {updateJobs.length} job{updateJobs.length === 1 ? "" : "s"} · progress persisted locally
                </p>
              </div>
              {updateJobs.some((job) => job.status === "running") && (
                <span className="flex items-center gap-1.5 text-[10px] text-[rgb(var(--ink-rgb)/0.5)]">
                  <LoaderCircle size={11} className="animate-spin" /> deploying…
                </span>
              )}
            </div>
            {updateJobs.length === 0 ? (
              <div className="glass-card grid place-items-center px-6 py-12 text-center">
                <UploadCloud size={24} className="text-[rgb(var(--ink-rgb)/0.25)]" />
                <p className="mt-3 text-[13px] font-medium text-[rgb(var(--ink-rgb)/0.7)]">No update jobs yet</p>
                <p className="mt-1 max-w-[380px] text-[11px] text-[rgb(var(--ink-rgb)/0.38)]">
                  Configure a target scope above, then deploy. You can also right-click any PC on the floor map.
                </p>
              </div>
            ) : (
              updateJobs.map((job) => <JobCard key={job.id} job={job} />)
            )}
          </div>
        </div>

        <aside className="glass-card sticky top-4 h-fit p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="eyebrow">Side editor</p>
              <h3 className="mt-1 text-[14px] font-semibold text-[rgb(var(--ink-rgb)/0.9)]">Robocopy & paths</h3>
            </div>
            <Button variant="quiet" size="small" onClick={resetUpdateSettings}>
              <RotateCcw size={11} /> Reset
            </Button>
          </div>

          <div className="space-y-3">
            <label className="block">
              <span className="field-label">Source root (LAN controller)</span>
              <input
                className="hero-field mt-1.5"
                value={settings.sourceRoot}
                onChange={(event) => setUpdateSettings({ sourceRoot: event.target.value })}
                spellCheck={false}
              />
            </label>
            <label className="block">
              <span className="field-label">Destination root</span>
              <input
                className="hero-field mt-1.5"
                value={settings.destinationRoot}
                onChange={(event) => setUpdateSettings({ destinationRoot: event.target.value })}
                spellCheck={false}
              />
              <span className="mt-1 block text-[9px] text-[rgb(var(--ink-rgb)/0.35)]">
                Use <code className="font-mono">%PC%</code> as the station placeholder.
              </span>
            </label>
            <label className="block">
              <span className="field-label">Robocopy arguments</span>
              <textarea
                className="hero-field hero-textarea mt-1.5"
                value={settings.arguments}
                onChange={(event) => setUpdateSettings({ arguments: event.target.value })}
                spellCheck={false}
              />
            </label>
            <div className="rounded-lg border border-[color:var(--hairline)] bg-[rgb(var(--ink-rgb)/0.025)] p-2.5">
              <p className="field-label">Resolved command</p>
              <code className="mt-1.5 block break-all font-mono text-[9.5px] leading-relaxed text-[rgb(var(--ink-rgb)/0.62)]">
                {robocopy}
              </code>
              <p className="mt-1.5 font-mono text-[9px] text-[rgb(var(--ink-rgb)/0.38)]">
                flags: {robocopyFlags(settings)}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="field-label">Batch filename</span>
                <input
                  className="hero-field mt-1.5"
                  value={settings.batchName}
                  onChange={(event) => setUpdateSettings({ batchName: event.target.value })}
                  spellCheck={false}
                />
              </label>
              <label className="block">
                <span className="field-label">Exclude dirs</span>
                <input
                  className="hero-field mt-1.5"
                  value={settings.excludeDirs}
                  onChange={(event) => setUpdateSettings({ excludeDirs: event.target.value })}
                  spellCheck={false}
                />
              </label>
            </div>
          </div>

          <div className="mt-4 border-t border-[color:var(--hairline)] pt-3">
            <p className="field-label mb-2">Kestrel endpoint</p>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="field-label">Base URL</span>
                <input
                  className="hero-field mt-1.5"
                  value={settings.kestrelUrl}
                  onChange={(event) => setUpdateSettings({ kestrelUrl: event.target.value })}
                  spellCheck={false}
                />
              </label>
              <label className="block">
                <span className="field-label">Port</span>
                <input
                  className="hero-field mt-1.5"
                  type="number"
                  value={settings.kestrelPort}
                  onChange={(event) => setUpdateSettings({ kestrelPort: Number(event.target.value) })}
                />
              </label>
            </div>
            <label className="mt-2 block">
              <span className="field-label">API key</span>
              <input
                className="hero-field mt-1.5"
                value={settings.apiKey}
                onChange={(event) => setUpdateSettings({ apiKey: event.target.value })}
                spellCheck={false}
              />
            </label>
          </div>

          <div className="mt-4 space-y-2 border-t border-[color:var(--hairline)] pt-3">
            {(
              [
                ["mirror", "Mirror mode", "Remove files no longer in source"],
                ["verify", "Verify file hashes", "robocopy /V validation pass"],
                ["pauseIfInUse", "Pause if station in use", "Kestrel preflight checks sessions"],
                ["restartClient", "Restart client after copy", "shutdown /r on each station"],
                ["autoStart", "Auto-start agent", "Launch Kestrel during batch run"],
                ["sequential", "One PC at a time", "Stagger stations sequentially"],
              ] as const
            ).map(([key, label, hint]) => (
              <Switch
                key={key}
                label={label}
                description={hint}
                checked={settings[key]}
                onCheckedChange={(checked) => setUpdateSettings({ [key]: checked })}
              />
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button variant="primary" size="small" onClick={() => copy(batch, "batch script")}>
              <Clipboard size={12} /> Copy batch
            </Button>
            <Button variant="secondary" size="small" onClick={() => downloadFile(settings.batchName, batch)}>
              <Download size={12} /> Download
            </Button>
          </div>
          <p className="mt-3 text-[9px] leading-relaxed text-[rgb(var(--ink-rgb)/0.34)]">
            Settings are stored in this browser (nexus-games-v1). Generated scripts run only on a Windows LAN controller.
          </p>
        </aside>
      </div>
    </div>
  );
}

export default function Games() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") === "updates" ? "updates" : "list";
  const stationParam = searchParams.get("station");
  const prepareGameUpdate = useApp((s) => s.prepareGameUpdate);

  useEffect(() => {
    if (!stationParam) return;
    prepareGameUpdate([stationParam]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stationParam]);

  const changeTab = (next: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("tab", next === "updates" ? "updates" : "list");
    setSearchParams(params, { replace: true });
  };

  return (
    <div className="hero-ui-root">
      <PageHeader
        eyebrow="Library & deployment"
        title="Games & Updates"
        meta="Client game library, halo showcase and robocopy / Kestrel rollout console"
        actions={
          <>
            <Button
              variant="quiet"
              size="small"
              onClick={() => {
                toast({
                  title: "Library inventory refreshed",
                  description: "12 titles · simulated LAN discovery over Kestrel.",
                });
              }}
            >
              <RefreshCw size={12} /> Sync library
            </Button>
            <Button variant="primary" size="small" onClick={() => changeTab("updates")}>
              <UploadCloud size={12} /> Push update
            </Button>
          </>
        }
      />

      <Tabs
        className="hero-tabs mb-5"
        selectedKey={tab}
        onSelectionChange={(key) => changeTab(String(key ?? "list"))}
      >
        <Tabs.ListContainer>
          <Tabs.List aria-label="Games and updates sections">
            <Tabs.Tab id="list">
              Games List
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="updates">
              Updates
              <Tabs.Indicator />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
        <Tabs.Panel id="list" className="pt-4">
          <GamesList onConfigure={() => changeTab("updates")} />
        </Tabs.Panel>
        <Tabs.Panel id="updates" className="pt-4">
          <UpdatesPanel />
        </Tabs.Panel>
      </Tabs>
    </div>
  );
}
