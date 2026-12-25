"use client";
import { useEffect, useState, useRef } from "react";
import type { Recap } from "../lib/types";
import type { Scene } from "../lib/scenes";
import {
  type Mode,
  type Hide,
  type Side,
  recapURL,
  formats,
  themes,
  loadArt,
  print,
} from "../lib/print";
import { videoType, memoryLimited, record } from "../lib/reel";
import { cue } from "./Sound";
import { recordEvent } from "../lib/metrics-client";
import { styles, design } from "../lib/design";
import type { RoastMode } from "../lib/identity";
import "./studio.css";

const privacy: Record<Hide, string> = {
  avatar: "Hide avatar",
  displayName: "Hide display name",
  roast: "Hide roast",
  repo: "Hide repository names",
  qr: "Hide QR code",
  stats: "Hide award statistics",
  cover: "Use generated award art",
};

type Props = {
  data: Recap;
  demo: boolean;
  initial: Mode | "video";
  scene: Scene;
  scenes: Scene[];
  roastMode?: RoastMode;
};
type Format = keyof typeof formats;
type Asset = { file: File; url: string };

export default function Studio({
  data,
  demo,
  scene,
  initial,
  scenes,
  roastMode,
}: Props) {
  const [mode, setMode] = useState<Mode | "video">(initial);
  const [format, setFormat] = useState<Format>(
    initial === "card"
      ? "Standalone card"
      : initial === "scene"
        ? "Story"
        : "Phone wallpaper",
  );
  const [side, setSide] = useState<Side>("Front");
  const [hide, setHide] = useState<Hide[]>([]);
  const [style, setStyle] = useState<number | undefined>();
  const [music, setMusic] = useState(false);
  const [theme, setTheme] = useState(0);
  const [sceneId, setSceneId] = useState(scene.id);
  const [asset, setAsset] = useState<Asset>();
  const [message, setMessage] = useState("");
  const [fallback, setFallback] = useState("");
  const [hd, setHD] = useState(false),
    [long, setLong] = useState(false),
    [audio, setAudio] = useState(false);
  const [pct, setPct] = useState<number | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null),
    active = useRef<AbortController | null>(null);
  const current = scenes.find((s) => s.id === sceneId) ?? scene;

  const dimensions = (name: Format) =>
    name === "Standalone card" && side === "Both"
      ? [2304, 1800]
      : formats[name];
  const [width, height] = dimensions(format);
  const prefix = "GitWrapped-" + data.username + "-" + data.year;
  const url = recapURL(data, demo);
  function turn(to: Side) {
    if (to === side) return;
    cue("flip");
    setAsset(undefined);
    setSide(to);
  }
  const canFlip = mode === "card" && side !== "Both";
  const flip = () => turn(side === "Front" ? "Back" : "Front");
  const isAward = mode === "scene" && current.id === 5;
  const shareAward = isAward && !hide.includes("repo") && data.award;
  const caption = shareAward
    ? (demo ? "Demo · " : "") +
      shareAward.title +
      " / " +
      shareAward.winner.fullName +
      " in my " +
      data.year +
      " GitWrapped. #GitWrapped"
    : isAward
      ? "My " + data.year + " GitWrapped."
      : (demo ? "Demo · " : "") +
        "@" +
        data.username +
        " wrapped " +
        data.year +
        " with " +
        data.commits.toLocaleString("en-US") +
        " public commits and " +
        data.activeDays +
        " active days. #GitWrapped";
  const badge =
    "[![GitWrapped " +
    data.year +
    "](https://img.shields.io/badge/GitWrapped-" +
    data.year +
    "-7047FF)](" +
    url +
    ")";
  const running = pct !== null;
  const video = mode === "video";

  function publish(blob: Blob, name: string) {
    const file = new File([blob], name, { type: blob.type });
    setAsset({ file, url: URL.createObjectURL(file) });
  }

  useEffect(
    () => () => {
      if (asset) URL.revokeObjectURL(asset.url);
    },
    [asset],
  );
  useEffect(() => {
    const el = canvas.current;
    function cancelHidden() {
      if (document.hidden) active.current?.abort();
    }
    document.addEventListener("visibilitychange", cancelHidden);
    return () => {
      document.removeEventListener("visibilitychange", cancelHidden);
      active.current?.abort();
      active.current = null;
      if (el) el.width = el.height = 0;
    };
  }, []);
  useEffect(() => {
    if (mode === "video") {
      setAsset(undefined);
      setMessage("");
      setFallback("");
    }
  }, [mode, music, hd, audio, long]);
  useEffect(() => {
    let disposed = false;
    if (mode === "video") return;
    setAsset(undefined);
    setMessage("");
    setFallback("");
    async function generate(kind: Mode) {
      const art = await loadArt(data, { hide, roastMode, style });
      if (disposed) return;
      const target = canvas.current!;
      target.width = width;
      target.height = height;
      print(
        target.getContext("2d")!,
        data,
        art,
        kind,
        theme,
        current,
        demo,
        side,
      );
      target.toBlob((blob) => {
        if (disposed) return;
        if (!blob) {
          setMessage("This device could not create the PNG. Try Square.");
          return;
        }
        const id =
          kind === "scene"
            ? current.id
            : kind === "card"
              ? theme + 1 + "-" + side
              : "art";
        publish(
          blob,
          prefix + "-" + kind + "-" + id + "-" + width + "x" + height + ".png",
        );
      });
    }
    generate(mode).catch(() => {
      if (!disposed)
        setMessage(
          "Preview unavailable. Try a smaller format or another browser.",
        );
    });
    return () => {
      disposed = true;
    };
  }, [
    mode,
    width,
    height,
    current,
    data,
    demo,
    theme,
    prefix,
    side,
    hide,
    roastMode,
    style,
  ]);
  async function movie() {
    const request = (active.current = new AbortController());
    setAsset(undefined);
    setMessage("");
    setPct(0);
    try {
      const blob = await record(
        {
          ...data,
          avatar: hide.includes("avatar") ? undefined : data.avatar,
          displayName: hide.includes("displayName")
            ? undefined
            : data.displayName,
          repo: hide.includes("repo") ? null : data.repo,
        },
        demo,
        scenes,
        hd,
        long,
        audio,
        request.signal,
        setPct,
        music,
        { hide, roastMode, style },
      );
      if (!request.signal.aborted)
        publish(
          blob,
          prefix + "." + (blob.type.includes("mp4") ? "mp4" : "webm"),
        );
    } catch {
      if (active.current)
        setMessage(
          request.signal.aborted
            ? "Recording cancelled. Keep this tab open to finish."
            : "Could not record on this device. Try 720p or save a PNG.",
        );
    } finally {
      if (active.current === request) {
        active.current = null;
        setPct(null);
      }
    }
  }
  async function copy(value: string) {
    setFallback("");
    try {
      await navigator.clipboard.writeText(value);
      setMessage("Copied.");
    } catch {
      setFallback(value);
      setMessage("Select and copy the text below.");
    }
  }
  async function share() {
    if (!asset) return;
    recordEvent("share_initiated", "studio:" + asset.url);
    try {
      if (navigator.share && navigator.canShare?.({ files: [asset.file] }))
        await navigator.share({ files: [asset.file], text: caption });
      else if (navigator.share) await navigator.share({ text: caption, url });
      else {
        await copy(url);
        setMessage(
          "Native sharing unavailable. Save the file and share the recap link.",
        );
      }
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError"))
        setMessage("Use Save and Copy link to share manually.");
    }
  }
  return (
    <article className="studio">
      {isAward && <p className="studio-prize">★ Award poster · {data.year}</p>}
      <div className="studio-modes">
        {(["card", "aura", "scene", "video"] as const).map((m) => (
          <button
            key={m}
            disabled={running}
            aria-pressed={mode === m}
            onClick={() => {
              if (m === mode) return;
              setMode(m);
              setFormat(
                m === "card"
                  ? "Standalone card"
                  : m === "aura"
                    ? "Phone wallpaper"
                    : "Story",
              );
            }}
          >
            {m[0].toUpperCase() + m.slice(1)}
          </button>
        ))}
      </div>
      <div className="studio-body">
        {!video ? (
          <div className="studio-preview" aria-busy={!asset && !message}>
            <canvas
              ref={canvas}
              role={canFlip ? "button" : "img"}
              tabIndex={canFlip ? 0 : undefined}
              onPointerMove={
                canFlip
                  ? (e) => {
                      if (
                        matchMedia("(prefers-reduced-motion: reduce)").matches
                      )
                        return;
                      const el = e.currentTarget;
                      const r = el.getBoundingClientRect();
                      const x = (e.clientX - r.left) / r.width - 0.5;
                      const y = (e.clientY - r.top) / r.height - 0.5;
                      el.style.transform =
                        "perspective(900px) rotateY(" +
                        x * 14 +
                        "deg) rotateX(" +
                        -y * 12 +
                        "deg)";
                      el.parentElement!.style.setProperty(
                        "--light",
                        50 + 95 * x + "%",
                      );
                    }
                  : undefined
              }
              onPointerLeave={(e) =>
                e.currentTarget.style.removeProperty("transform")
              }
              onPointerCancel={(e) =>
                e.currentTarget.style.removeProperty("transform")
              }
              onClick={canFlip ? flip : undefined}
              onKeyDown={
                canFlip
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        flip();
                      }
                    }
                  : undefined
              }
              aria-label={
                (canFlip ? "Flip " + side + " of " : "") +
                mode +
                " preview for @" +
                data.username
              }
              style={{ visibility: asset ? "visible" : "hidden" }}
            />
            {!asset && (
              <span>{message ? "Preview unavailable" : "Preparing PNG…"}</span>
            )}
          </div>
        ) : asset ? (
          <video
            className="studio-video"
            controls
            playsInline
            src={asset.url}
          />
        ) : null}
        <div className="studio-fields">
          {mode === "card" && (
            <>
              <div className="card-sides" role="group" aria-label="Card sides">
                {(["Front", "Back", "Both"] as const).map((item) => (
                  <button
                    key={item}
                    aria-pressed={side === item}
                    onClick={() => turn(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <label>
                Card theme
                <select
                  value={theme}
                  onChange={(e) => setTheme(+e.target.value)}
                >
                  {themes.map((name, i) => (
                    <option key={name} value={i}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
          {(mode === "aura" || mode === "card") && (
            <label>
              Contribution artwork
              <select
                value={style ?? ""}
                onChange={(e) =>
                  setStyle(e.target.value === "" ? undefined : +e.target.value)
                }
              >
                <option value="">
                  Personalized · {styles[design(data).style]}
                </option>
                {styles.map((name, i) => (
                  <option key={name} value={i}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {mode === "scene" && (
            <label>
              Scene to save
              <select
                value={sceneId}
                onChange={(e) => setSceneId(+e.target.value)}
              >
                {scenes.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!video ? (
            <label>
              PNG format
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as Format)}
              >
                {(Object.keys(formats) as Format[])
                  .filter(
                    (name) => mode === "card" || name !== "Standalone card",
                  )
                  .map((name) => (
                    <option key={name} value={name}>
                      {name} · {dimensions(name).join(" × ")}
                    </option>
                  ))}
              </select>
            </label>
          ) : !videoType() ? (
            <p>
              Video recording is unavailable in this browser. Select Card, Aura
              or Scene to save a PNG.
            </p>
          ) : (
            <>
              <p>
                Vertical reel · target 24 fps ·{" "}
                {hd ? "1080 × 1920" : "720 × 1280"} ·{" "}
                {long ? Math.max(30, scenes.length * 2.8).toFixed(0) : 18}s.
                Stay on this tab while recording.
              </p>
              <label>
                <input
                  type="checkbox"
                  disabled={running || memoryLimited()}
                  checked={hd}
                  onChange={(e) => setHD(e.target.checked)}
                />{" "}
                1080p HD {memoryLimited() ? "(limited memory)" : ""}
              </label>
              <label>
                <input
                  type="checkbox"
                  disabled={running}
                  checked={long}
                  onChange={(e) => setLong(e.target.checked)}
                />{" "}
                Include every scene
              </label>
              <label>
                <input
                  type="checkbox"
                  disabled={
                    running ||
                    !videoType(true) ||
                    typeof AudioContext === "undefined"
                  }
                  checked={audio}
                  onChange={(e) => setAudio(e.target.checked)}
                />{" "}
                Add synth sounds
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={music}
                  disabled={
                    running ||
                    !videoType(true) ||
                    typeof AudioContext === "undefined"
                  }
                  onChange={(e) => setMusic(e.target.checked)}
                />{" "}
                Add personalized music
              </label>
              {running ? (
                <>
                  <progress aria-label="Recording" value={pct} max="100" />
                  <button onClick={() => active.current?.abort()}>
                    Cancel export · {pct}%
                  </button>
                </>
              ) : (
                <button className="studio-primary" onClick={movie}>
                  Create video
                </button>
              )}
            </>
          )}
          {mode !== "aura" && (
            <details>
              <summary>Export privacy</summary>
              {(Object.keys(privacy) as Hide[])
                .filter((key) =>
                  key === "stats"
                    ? isAward || video
                    : key === "cover"
                      ? !!data.award && (isAward || video || mode === "card")
                      : key === "qr"
                        ? mode === "card" || isAward
                        : key === "roast"
                          ? mode === "card" || video
                          : true,
                )
                .map((key) => (
                  <label key={key}>
                    <input
                      type="checkbox"
                      disabled={running}
                      checked={hide.includes(key)}
                      onChange={(e) => {
                        setAsset(undefined);
                        setHide(
                          e.target.checked
                            ? [...hide, key]
                            : hide.filter((k) => k !== key),
                        );
                      }}
                    />
                    {privacy[key]}
                  </label>
                ))}
              <p>
                These settings affect downloads. Links and QR codes open the
                public recap.
              </p>
            </details>
          )}
          {asset && (
            <>
              <a
                className="studio-primary"
                href={asset.url}
                download={asset.file.name}
                onClick={() =>
                  recordEvent(
                    video ? "video_exported" : "card_downloaded",
                    "studio:" + asset.url,
                  )
                }
              >
                Save {video ? "video" : "PNG"} ↓
              </a>
              <button onClick={share}>Share ↗</button>
              <a target="_blank" rel="noopener" href={asset.url}>
                Open file in new tab ↗
              </a>
            </>
          )}
          <p role="status">{message}</p>
          {fallback && (
            <textarea
              aria-label="Copy manually"
              readOnly
              value={fallback}
              autoFocus
              onFocus={(e) => e.target.select()}
            />
          )}
        </div>
      </div>
      {!running && (
        <div className="studio-links">
          <button onClick={() => copy(url)}>Copy link</button>
          <button onClick={() => copy(caption)}>Copy caption</button>
          <button onClick={() => copy(badge)}>README badge</button>
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={
              "https://www.linkedin.com/sharing/share-offsite/?url=" +
              encodeURIComponent(url)
            }
          >
            LinkedIn ↗
          </a>
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={
              "https://twitter.com/intent/tweet?text=" +
              encodeURIComponent(caption) +
              "&url=" +
              encodeURIComponent(url)
            }
          >
            X ↗
          </a>
        </div>
      )}
    </article>
  );
}
