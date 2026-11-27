import { useEffect, useRef, useState, type ReactNode } from "react";
import { INPUT_CLASS } from "../lib/format";
import {
  ClearGame,
  LoadGame,
  ReadRomTitle,
  SaveGame,
  type StoredGame,
} from "../services/romStore";
import { Loading } from "../components/common/Common";

const MAX_ROM_BYTES = 8 * 1024 * 1024;

interface Current {
  game: StoredGame;
  title: string;
}

function SaveName({ game, title }: Current): string {
  const base = title || game.rom.name.replace(/\.[^.]+$/, "");
  return game.patch
    ? `${base}-${game.patch.name.replace(/\.[^.]+$/, "")}`
    : base;
}

export function PlayPage({ active }: { active: boolean }) {
  const [current, setCurrent] = useState<Current | null>(null);
  const [ready, setReady] = useState(false);
  const [visited, setVisited] = useState(active);
  if (active && !visited) setVisited(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    LoadGame()
      .then(async game => {
        if (game) setCurrent({ game, title: await ReadRomTitle(game.rom) });
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!current) return;
    const onMessage = (e: MessageEvent) => {
      const frame = iframeRef.current?.contentWindow;
      if (!frame || e.origin !== window.location.origin || e.source !== frame)
        return;
      if (e.data?.type !== "emulator-ready") return;
      frame.postMessage(
        {
          type: "load",
          rom: current.game.rom,
          patch: current.game.patch,
          name: SaveName(current),
        },
        window.location.origin
      );
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [current]);

  useEffect(() => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: active ? "resume" : "pause" },
      window.location.origin
    );
  }, [active]);

  if (!ready) return <Loading />;

  if (!current) {
    return (
      <GamePicker
        onStart={async game => {
          await SaveGame(game).catch(() => undefined);
          setCurrent({ game, title: await ReadRomTitle(game.rom) });
        }}
      />
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-line bg-panel px-4 py-2 text-sm">
        <span>{current.title || current.game.rom.name}</span>
        {current.game.patch && (
          <span className="text-xs text-muted">
            patch: {current.game.patch.name}
          </span>
        )}
        <span className="hidden text-xs text-limit md:inline">
          keys and controller: gamepad icon in the emulator bar, saves stay in
          this browser
        </span>
        <button
          onClick={() => {
            void ClearGame().catch(() => undefined);
            setCurrent(null);
          }}
          className="ml-auto rounded-sm border border-grid px-2.5 py-1 text-xs text-muted hover:border-limit hover:text-text"
        >
          change rom
        </button>
      </div>
      {visited && (
        <iframe
          ref={iframeRef}
          key={SaveName(current)}
          src="/emulator.html"
          title="game boy emulator"
          allow="autoplay; fullscreen; gamepad"
          className="min-h-0 w-full flex-1 border-0 bg-bg"
        />
      )}
    </div>
  );
}

function GamePicker({ onStart }: { onStart: (game: StoredGame) => void }) {
  const [rom, setRom] = useState<File | null>(null);
  const [romTitle, setRomTitle] = useState("");
  const [patch, setPatch] = useState<File | null>(null);
  const [error, setError] = useState("");

  const pickRom = async (file: File | undefined) => {
    setError("");
    setRom(null);
    setRomTitle("");
    if (!file) return;
    if (file.size > MAX_ROM_BYTES || file.size < 0x150) {
      setError("that file is not a game boy rom");
      return;
    }
    setRom(file);
    setRomTitle(await ReadRomTitle(file));
  };

  return (
    <div className="flex flex-1 items-start justify-center overflow-y-auto p-6">
      <div className="w-full max-w-lg space-y-4 rounded-sm border border-line bg-panel p-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">emulator</h1>
          <p className="mt-1 text-sm text-muted">
            runs in the browser with a game boy emulator
          </p>
        </div>

        <FilePick
          label="rom"
          hint=".gb / .gbc"
          accept=".gb,.gbc"
          file={rom}
          onPick={file => void pickRom(file)}
        />
        {rom && romTitle && (
          <p className="text-xs text-muted">header: {romTitle}</p>
        )}
        {error && <p className="text-xs text-[#f0716b]">{error}</p>}

        <FilePick
          label="patch"
          hint="optional, .ips / .bps / .ups for rom hacks"
          accept=".ips,.bps,.ups"
          file={patch}
          onPick={file => setPatch(file ?? null)}
          onClear={patch ? () => setPatch(null) : undefined}
        />

        <button
          disabled={!rom}
          onClick={() => rom && onStart({ rom, patch })}
          className="w-full rounded-sm border border-accent bg-panel-2 px-3 py-2 text-sm text-accent hover:bg-accent hover:text-bg disabled:cursor-not-allowed disabled:border-grid disabled:bg-transparent disabled:text-limit"
        >
          start
        </button>

        <p className="text-xs leading-relaxed text-limit">
          the game is not included because of copyright reasons
        </p>
      </div>
    </div>
  );
}

function FilePick({
  label,
  hint,
  accept,
  file,
  onPick,
  onClear,
}: {
  label: string;
  hint: string;
  accept: string;
  file: File | null;
  onPick: (file: File | undefined) => void;
  onClear?: () => void;
}): ReactNode {
  return (
    <div className="space-y-1">
      <div className="text-xs uppercase tracking-wider text-muted">
        {label}{" "}
        <span className="normal-case tracking-normal text-limit">{hint}</span>
      </div>
      <div className="flex gap-2">
        <label
          className={`${INPUT_CLASS} flex-1 cursor-pointer truncate ${file ? "" : "text-muted"}`}
        >
          {file ? file.name : "choose file..."}
          <input
            type="file"
            accept={accept}
            className="hidden"
            onChange={e => {
              onPick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        {onClear && (
          <button
            onClick={onClear}
            className="rounded-sm border border-grid px-2.5 text-xs text-muted hover:border-limit hover:text-text"
          >
            clear
          </button>
        )}
      </div>
    </div>
  );
}
