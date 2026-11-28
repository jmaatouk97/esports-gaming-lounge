import { useEffect, useMemo, useState } from "react";
import { Button as HeroButton, Chip, ProgressBar, Tabs } from "@heroui/react";
import { Button, useToast } from "open-glass-ui";
import { Check, Copy, ExternalLink, Palette } from "lucide-react";
import { useThemePreset } from "../theme";

interface Token {
  label: string;
  variable: string;
  group: "Status" | "Surfaces" | "Content";
  hint?: string;
}

const TOKENS: Token[] = [
  { label: "Accent", variable: "--accent", group: "Status", hint: "Primary interactive hue" },
  { label: "Success", variable: "--success", group: "Status", hint: "Positive state" },
  { label: "Warning", variable: "--warning", group: "Status", hint: "Caution state" },
  { label: "Danger", variable: "--danger", group: "Status", hint: "Destructive state" },
  { label: "Default", variable: "--default", group: "Status", hint: "Neutral surfaces" },
  { label: "Background", variable: "--background", group: "Surfaces", hint: "App canvas" },
  { label: "Surface", variable: "--surface", group: "Surfaces", hint: "Cards" },
  { label: "Surface 2", variable: "--surface-secondary", group: "Surfaces", hint: "Nested panels" },
  { label: "Overlay", variable: "--overlay", group: "Surfaces", hint: "Popovers & modals" },
  { label: "Field", variable: "--field-background", group: "Surfaces", hint: "Inputs" },
  { label: "Foreground", variable: "--foreground", group: "Content", hint: "Primary text" },
  { label: "Muted", variable: "--muted", group: "Content", hint: "Secondary text" },
  { label: "Border", variable: "--border", group: "Content" },
  { label: "Separator", variable: "--separator", group: "Content" },
  { label: "Focus", variable: "--focus", group: "Content" },
  { label: "Link", variable: "--link", group: "Content" },
];

const PRIMITIVES = [
  { label: "White", variable: "--white", value: "oklch(100% 0 0)" },
  { label: "Snow", variable: "--snow", value: "oklch(0.9911 0 0)" },
  { label: "Eclipse", variable: "--eclipse", value: "oklch(0.2103 0.0059 285.89)" },
  { label: "Black", variable: "--black", value: "oklch(0% 0 0)" },
];

export default function HeroPalette() {
  const { mode } = useThemePreset();
  const { toast } = useToast();
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const root = getComputedStyle(document.documentElement);
    const resolved: Record<string, string> = {};
    [...TOKENS, ...PRIMITIVES].forEach((token) => {
      resolved[token.variable] = root.getPropertyValue(token.variable).trim();
    });
    setValues(resolved);
  }, [mode]);

  const cssBlock = useMemo(
    () =>
      `:root {\n${TOKENS.map(
        (token) => `  ${token.variable}: ${values[token.variable] || token.variable};`,
      ).join("\n")}\n}`,
    [values],
  );

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      toast({ title: "Clipboard unavailable", description: "Select the token value manually." });
    }
  };

  const groups = ["Status", "Surfaces", "Content"] as const;

  return (
    <section className="hero-ui-root">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="eyebrow flex items-center gap-1.5">
          <Palette size={11} /> HeroUI colors
          <span className="rail-label">{mode}</span>
        </p>
        <a
          href="https://heroui.com/en/docs/react/getting-started/colors"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-[9.5px] text-[rgb(var(--ink-rgb)/0.42)] transition hover:text-[rgb(var(--ink-rgb)/0.85)]"
        >
          Docs <ExternalLink size={9} />
        </a>
      </div>
      <p className="mb-2.5 text-[10px] leading-relaxed text-[rgb(var(--ink-rgb)/0.4)]">
        HeroUI semantic tokens, mapped live to this theme. Click a swatch to copy its CSS variable.
      </p>

      <Tabs className="hero-tabs" aria-label="HeroUI color groups">
        <Tabs.ListContainer>
          <Tabs.List aria-label="Color categories">
            <Tabs.Tab id="semantic">
              Semantic
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="primitive">
              Primitive
              <Tabs.Indicator />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
        <Tabs.Panel id="semantic" className="pt-3">
          <div className="space-y-3">
            {groups.map((group) => (
              <div key={group}>
                <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-[rgb(var(--ink-rgb)/0.38)]">
                  {group}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {TOKENS.filter((token) => token.group === group).map((token) => {
                    const value = values[token.variable] || token.variable;
                    const isCopied = copied === token.variable;
                    return (
                      <button
                        key={token.variable}
                        type="button"
                        className="group rounded-lg border border-[color:var(--hairline)] p-1.5 text-left transition hover:border-[color:var(--hairline-strong)] hover:bg-[rgb(var(--ink-rgb)/0.04)]"
                        onClick={() => copy(`${token.variable}: ${value};`, token.variable)}
                        aria-label={`Copy ${token.label} token`}
                        title={token.hint ?? token.variable}
                      >
                        <span
                          className="hero-color-swatch block"
                          style={{ background: value, ["--token-color" as string]: value }}
                        />
                        <span className="mt-1.5 flex items-center justify-between gap-1">
                          <span className="truncate text-[10px] font-medium text-[rgb(var(--ink-rgb)/0.8)]">
                            {token.label}
                          </span>
                          {isCopied ? (
                            <Check size={10} className="text-emerald-400" />
                          ) : (
                            <Copy size={9} className="opacity-0 transition group-hover:opacity-60" />
                          )}
                        </span>
                        <span className="block truncate font-mono text-[8.5px] text-[rgb(var(--ink-rgb)/0.36)]">
                          {token.variable}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="rounded-xl border border-[color:var(--hairline)] p-2.5">
              <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-[rgb(var(--ink-rgb)/0.38)]">
                Component preview
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <HeroButton size="sm" className="!h-7 !rounded-lg !px-2.5 !text-[10px]">
                  Accent
                </HeroButton>
                <HeroButton size="sm" variant="secondary" className="!h-7 !rounded-lg !px-2.5 !text-[10px]">
                  Secondary
                </HeroButton>
                <Chip color="success" variant="soft" size="sm">Success</Chip>
                <Chip color="warning" variant="soft" size="sm">Warning</Chip>
                <Chip color="danger" variant="soft" size="sm">Danger</Chip>
              </div>
              <div className="mt-2.5">
                <ProgressBar aria-label="HeroUI token sample" value={72}>
                  <ProgressBar.Track>
                    <ProgressBar.Fill />
                  </ProgressBar.Track>
                  <ProgressBar.Output />
                </ProgressBar>
              </div>
            </div>

            <Button variant="quiet" size="small" className="w-full" onClick={() => copy(cssBlock, "HeroUI CSS tokens")}>
              {copied === "HeroUI CSS tokens" ? <Check size={11} /> : <Copy size={11} />}
              Copy all CSS variables
            </Button>
          </div>
        </Tabs.Panel>
        <Tabs.Panel id="primitive" className="pt-3">
          <div className="grid grid-cols-2 gap-1.5">
            {PRIMITIVES.map((token) => (
              <button
                key={token.variable}
                type="button"
                className="rounded-lg border border-[color:var(--hairline)] p-2 text-left transition hover:bg-[rgb(var(--ink-rgb)/0.04)]"
                onClick={() => copy(`${token.variable}: ${values[token.variable] || token.value};`, token.variable)}
              >
                <span
                  className="hero-color-swatch block"
                  style={{ background: values[token.variable] || token.value }}
                />
                <span className="mt-1.5 block text-[10px] font-medium text-[rgb(var(--ink-rgb)/0.8)]">
                  {token.label}
                </span>
                <span className="block truncate font-mono text-[8.5px] text-[rgb(var(--ink-rgb)/0.36)]">
                  {values[token.variable] || token.value}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-[9.5px] leading-relaxed text-[rgb(var(--ink-rgb)/0.35)]">
            Primitives stay constant between light and dark; semantic tokens resolve differently in each mode.
          </p>
        </Tabs.Panel>
      </Tabs>
    </section>
  );
}
