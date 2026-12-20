import type { Recap } from "../lib/types";
import { type Scene, days, peak, months } from "../lib/scenes";
import { earned, badge, mascot, personality } from "../lib/identity";
import { aura } from "../lib/aura";
import Reveal from "./Reveal";
import dynamic from "next/dynamic";
const Star = dynamic(() => import("./Star"), { ssr: false });
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
// Three columns of five cells for each decimal digit.
const digits = [
  "111101101101111",
  "010110010010111",
  "111001111100111",
  "111001111001111",
  "101101111001001",
  "111100111001111",
  "111100111101111",
  "111001010010010",
  "111101111101111",
  "111101111001111",
];
function Matrix({ value }: { value: string }) {
  const chars = value.replaceAll(",", "").split("");
  return (
    <div className="numberGrid">
      {chars.map((char, index) => (
        <div key={index}>
          {digits[Number(char)].split("").map((pixel, n) => (
            <i
              key={n}
              style={{
                animationDelay: ((index * 7 + n * 13) % 25) * 28 + "ms",
                background: pixel === "1" ? "var(--lime)" : "#143fab",
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
function graphic(s: Scene, d: Recap, stopped: boolean) {
  switch (s.id) {
    case 1:
      return (
        <div className="console">
          <div>
            {d.avatar &&
            d.avatar.startsWith("https://avatars.githubusercontent.com/") ? (
              <img src={d.avatar} referrerPolicy="no-referrer" alt="" />
            ) : (
              <img src="/computer.webp" alt="" />
            )}
          </div>
          <code>$ git log --oneline ▋</code>
        </div>
      );
    case 2:
      return <Matrix value={s.value} />;
    case 3:
    case 11:
      return (
        <svg viewBox="0 0 360 275">
          {seq(100).map((i) => {
            const x = i % 10,
              y = Math.floor(i / 10),
              h =
                3 +
                (s.id === 3
                  ? d.months[i % 12] / Math.max(...d.months, 1)
                  : d.created
                    ? 1
                    : 0) *
                  (s.id === 11
                    ? (i * 37 + (d.created || 0) * 13) % 101
                    : (i * 37) % 101);
            return (
              <g
                key={i}
                transform={
                  "translate(" +
                  (180 + (x - y) * 17) +
                  " " +
                  (115 + (x + y) * 8) +
                  ")"
                }
              >
                <g className="tower" style={{ animationDelay: i * 8 + "ms" }}>
                  <path
                    d={`M-16 0v-${h}l16 -8 16 8v${h}l-16 8Z`}
                    stroke="#0B0B0F"
                    fill={s.id === 3 ? "#0B0B0F" : "#155BFF"}
                  />
                  <path d={`M0 8v-${h}l16 -8v${h}Z`} fill="#fff7" />
                  <path
                    d="M-16 0L0 -8 16 0 0 8Z"
                    transform={"translate(0 -" + h + ")"}
                    stroke="black"
                    fill={s.id === 3 ? "#ceff00" : "#ff541c"}
                  />
                </g>
              </g>
            );
          })}
        </svg>
      );
    case 4:
      return (
        <div className="ribbons">
          {Object.entries(d.languages || {})
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([k, n], i) => (
              <div
                key={k}
                style={{
                  rotate: (i % 2 ? 5 : -5) + "deg",
                  animationDelay: i * 0.09 + "s",
                }}
              >
                {k} · {n}
              </div>
            ))}
        </div>
      );
    case 5:
      return (
        <div className="repoBox">
          <b>{"{ / }"}</b>
          <small>{d.language}</small>
        </div>
      );
    case 6:
    case 10: {
      const values = s.id === 6 ? d.months : d.weekdays!;
      return (
        <div className="chart">
          {values.map((n, i) => (
            <div key={i}>
              <i
                style={{
                  height: 2 + (80 * n) / Math.max(...values) + "%",
                  background: peak(values) === i ? "var(--orange)" : undefined,
                  animationDelay: i * 0.06 + "s",
                }}
              />
              {(s.id === 6 ? months : days)[i].slice(0, s.id === 6 ? 1 : 2)}
            </div>
          ))}
        </div>
      );
    }
    case 7:
      return (
        <div className="chain">
          {seq(Math.min(d.streak, 30)).map((i) => (
            <i key={i} style={{ animationDelay: i * 0.04 + "s" }} />
          ))}
        </div>
      );
    case 8:
      return (
        <div className="flower">
          {seq(10).map((i) => (
            <i key={i} style={{ rotate: i * 36 + "deg" }} />
          ))}
          <b>◡</b>
        </div>
      );
    case 9:
      return (
        <div className="clock">
          <img src="/owl.webp" alt="" />
          <b>✦</b>
          <div className="dial">
            <i style={{ rotate: (d.hour || 0) * 30 + "deg" }} />
          </div>
        </div>
      );
    case 12:
      return (
        <svg viewBox="0 0 320 220">
          <path
            className="branch"
            d="M40 30V190 M40 50C40 130 270 45 270 125S40 115 40 190"
            stroke="black"
            strokeWidth="14"
            fill="none"
          />
          {[
            [40, 30],
            [270, 125],
            [40, 190],
          ].map(([x, y]) => (
            <circle
              key={y}
              cx={x}
              cy={y}
              r="22"
              fill="var(--lime)"
              stroke="#000"
              strokeWidth="7"
            />
          ))}
        </svg>
      );
    case 13:
      return (
        <div className="stars">
          <span>★</span>
          {seq(16).map((i) => (
            <i
              key={i}
              style={{
                left: ((i * 27) % 98) + "%",
                top: ((i * 39) % 95) + "%",
                animationDelay: i * 0.1 + "s",
              }}
            >
              ✦
            </i>
          ))}
          <Star stopped={stopped} />
        </div>
      );
    case 14:
      return (
        <div className="terminal">
          <code>
            $ git log
            <br />+ {d.pattern}
            <br />+ repeat<span>_</span>
          </code>
        </div>
      );
    case 15:
      return (
        <div className="years">
          <b>{d.year - 1}</b>
          <b>{d.year}</b>
        </div>
      );
    case 16:
      return (
        <div className="pins">
          {earned(d)
            .slice(0, 6)
            .map((a, i) => (
              <div
                key={a.id}
                style={{ animationDelay: i * 0.1 + "s" }}
                dangerouslySetInnerHTML={{ __html: badge(a.id) }}
              />
            ))}
        </div>
      );
    case 17:
      return (
        <div className="mascot">
          <div dangerouslySetInnerHTML={{ __html: aura(d) }} />
          <div
            dangerouslySetInnerHTML={{ __html: mascot(personality(d).id) }}
          />
        </div>
      );
  }
}
export default function Art({
  scene,
  data,
  demo,
  stopped,
}: {
  scene: Scene;
  data: Recap;
  demo: boolean;
  stopped: boolean;
}) {
  return scene.id === 18 ? (
    <div className="trading">
      <Reveal data={data} demo={demo} />
    </div>
  ) : (
    <div className="sceneArt" aria-hidden>
      {graphic(scene, data, stopped)}
    </div>
  );
}
