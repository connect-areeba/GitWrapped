import type { Recap } from "../lib/types";
import { useState, type CSSProperties } from "react";
import { type Scene, days, peak, months, fmt } from "../lib/scenes";
import { earned, badge, roast, type RoastMode } from "../lib/identity";
import { aura } from "../lib/aura";
import { dressed } from "../lib/design";
import { cue } from "./Sound";
import Star from "./Star";
const list = (n: number) => Array.from({ length: n }, (_, i) => i);
const delay = (i: number) => ({ animationDelay: i + "ms" });
const color = [
  "#ceff00",
  "#ff48b0",
  "#00e5ff",
  "#ffd447",
  "#ff541c",
  "#f7f5ed",
];
const bits = [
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
function Matrix({ d }: { d: Recap }) {
  const str = String(d.contributions ?? 0);
  const cells = Array.from(str).flatMap((c, j) =>
    Array.from(bits[+c]).flatMap((v, i) =>
      v === "1" ? [[j * 4 + (i % 3), Math.floor(i / 3)]] : [],
    ),
  );
  const daily = d.daily || [],
    count = Math.max(cells.length, daily.length),
    width = 480 / (str.length * 4 - 1);
  const size = Math.min(88, width);
  const offset = (500 - (str.length * 4 - 1) * size) / 2;
  return (
    <svg className="matrixDots" viewBox="0 0 500 346" aria-hidden>
      {list(count).map((i) => {
        const [x, y] = cells[i % cells.length],
          n = daily[i] || 0;
        const amount = Math.ceil((count - (i % cells.length)) / cells.length),
          cols = Math.ceil(Math.sqrt(amount)),
          side = size / cols;
        const j = Math.floor(i / cells.length);
        return (
          <rect
            key={i}
            rx={side * 0.1}
            width={side * 0.88}
            height={side * 0.88}
            fill={n ? "#ceff00" : "#a2dc34"}
            style={
              {
                "--x": 11 + (i % 26) * 18.5 + "px",
                "--y": 42 + Math.floor(i / 26) * 18.5 + "px",
                "--alpha": 0.18 + Math.min(0.82, n * 0.15),
                "--k": 16 / side,
                transform:
                  "translate(" +
                  (offset + x * size + (j % cols) * side) +
                  "px," +
                  (173 - 2.5 * size + y * size + Math.floor(j / cols) * side) +
                  "px)",
                ...delay((i % 26) * 10),
              } as CSSProperties
            }
          />
        );
      })}
    </svg>
  );
}
function Clock({ d }: { d: Recap }) {
  const hour = d.hour!,
    values = d.hourly ?? [],
    max = Math.max(...values, 1);
  return (
    <svg viewBox="0 0 400 400" className="watch">
      <circle
        cx="200"
        cy="200"
        r="181"
        fill="#07062199"
        stroke="currentColor"
      />
      {list(24).map((i) => (
        <g key={i} transform={"rotate(" + i * 15 + " 200 200)"}>
          <path
            stroke={hour === i ? "#ffd447" : "#f7f5ed"}
            strokeWidth={10}
            d={"M200 40v" + (8 + (50 * (values[i] || 0)) / max)}
            style={delay(40 * i)}
          />
          <text
            x="200"
            y="27"
            fontSize="11"
            fill="white"
            textAnchor="middle"
            transform={"rotate(" + -i * 15 + " 200 23)"}
          >
            {i}
          </text>
        </g>
      ))}
      <g transform={"rotate(" + hour * 15 + " 200 200)"}>
        <path
          className="hand"
          d="M200 29L209 198L200 240L191 198Z"
          fill="#ffd447"
        />
      </g>
      <circle cx="200" cy="200" r="13" fill="#ff541c" />
    </svg>
  );
}
function City({ d }: { d: Recap }) {
  const [at, choose] = useState(0),
    items = d.projects || [];
  const max = Math.max(1, ...items.map((p) => p.commits)),
    n = Math.min(9, items.length);
  const k = Math.max(1, Math.ceil(Math.sqrt(n)));
  const block = 260 / k;
  return (
    <div className="district" data-interactive>
      <svg viewBox="0 0 540 410" aria-hidden>
        {list(k * k).map((i) => {
          const x = i % k,
            y = Math.floor(i / k),
            a = 270 + (x - y) * block,
            b = 272 + (x + y - k + 1) * block * 0.48;
          const height =
            i < n ? 18 + 175 * Math.sqrt(items[i].commits / max) : 4;
          return (
            <g
              key={i}
              transform={
                "translate(" +
                a +
                " " +
                b +
                ") scale(" +
                block * 0.0093 +
                " " +
                block * 0.0046 +
                ")"
              }
              stroke="#0b0b0f"
              strokeWidth="3"
            >
              <g className="rise" style={delay(35 * i)}>
                <path
                  d={
                    "M-100 0v-" +
                    height / (block * 0.0046) +
                    "l100 -100 100 100v" +
                    height / (block * 0.0046) +
                    "l-100 100Z"
                  }
                  fill={i === at ? "#ff48b0" : i < n ? "#155bff" : "#f7f5ed"}
                />
                <path
                  d={
                    "M0 100v-" +
                    height / (block * 0.0046) +
                    "l100 -100v" +
                    height / (block * 0.0046) +
                    "Z"
                  }
                  fill="#0b0b0f"
                />
                <path
                  transform={"translate(0 -" + height / (block * 0.0046) + ")"}
                  d="M-100 0L0 -100 100 0 0 100Z"
                  fill={i === at ? "#ff48b0" : "#fffbea"}
                />
                {list(Math.floor(height / 14)).map((j) => (
                  <path
                    key={j}
                    d={"M-82 " + (-j * 14) / (block * 0.0046) + "l64 64"}
                    stroke="#f7f5ed"
                    strokeWidth="10"
                    strokeDasharray="14 7"
                  />
                ))}
              </g>
            </g>
          );
        })}
      </svg>
      {items.slice(0, n).map((p, i) => (
        <button
          key={p.fullName}
          aria-label={"Inspect " + p.fullName}
          aria-pressed={at === i}
          style={{
            left: (270 + ((i % k) - Math.floor(i / k)) * block) / 5.4 + "%",
            top:
              (272 +
                ((i % k) + Math.floor(i / k) - k + 1) * block * 0.48 -
                18 -
                175 * Math.sqrt(p.commits / max)) /
                4.1 +
              "%",
          }}
          onClick={() => choose(i)}
        >
          {i + 1}
        </button>
      ))}
      {n > 0 && (
        <output>
          <button onClick={() => choose((at + 1) % items.length)}>
            {items[at].fullName} · {fmt(items[at].commits)} commits ↻
          </button>
        </output>
      )}
    </div>
  );
}
function Meadow() {
  return (
    <svg
      className="meadow"
      viewBox="0 0 500 350"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
    >
      <g fill="#fff" className="drift">
        {[30, 345].map((n, i) => (
          <g key={n} transform={"translate(" + n + " " + (40 + i * 47) + ")"}>
            <circle r="19" cx="34" />
            <circle r="28" cx="65" />
            <rect width="125" height="20" rx="10" />
          </g>
        ))}
      </g>
      <path d="M0 175L104 135 250 225 345 145 500 191V350H0" fill="#78bb47" />
      <path d="M0 135L104 135 194 211 354 267 500 178V350H0" fill="#b1db31" />
      <path d="M0 260L133 198 296 252 500 128V350H0" fill="#4f9b35" />
      <path d="M0 242L245 269 500 205V350H0" fill="#ceff00" />
      <path
        d="M250 279Q240 228 264 163"
        fill="none"
        stroke="#143414"
        strokeWidth="10"
      />
      <path
        fill="#198135"
        d="M250 251Q248 193 188 201Q191 245 250 251M250 244Q264 194 326 215Q312 245 250 244"
      />
      <g className="bloom" transform="translate(262 136)">
        {list(10).map((i) => (
          <ellipse
            key={i}
            cy="-47"
            rx="22"
            ry="36"
            fill="#ff48b0"
            stroke="#120819"
            strokeWidth="3"
            transform={"rotate(" + i * 36 + ")"}
          />
        ))}
        <circle r="43" fill="#ffd447" stroke="#100812" strokeWidth="3" />
        <path
          stroke="#111"
          strokeWidth="6"
          d="M-15 -13v14M13 -13v14M-14 12Q0 30 14 12"
          fill="none"
        />
      </g>
      {list(72).map((i) => (
        <path
          key={i}
          transform={"translate(" + i * 7 + " " + (293 + ((i * 47) % 60)) + ")"}
          fill={i % 2 ? "#198135" : "#84c131"}
          d="M0 0l-5 -26 11 17 9 -22 -3 31Z"
        />
      ))}
    </svg>
  );
}
function Network({ d }: { d: Recap }) {
  const events = [
    ["Pull requests", d.prs],
    ["Reviews", d.reviews],
    ["Issues", d.issues],
    ["External commits", d.external],
  ] as const;
  return (
    <svg viewBox="0 0 430 328">
      {events.map(([k, n], i) =>
        n === undefined ? null : (
          <g key={k}>
            <path
              className="branch"
              d={
                "M20 168 C95 168 47 " +
                (42 + 80 * i) +
                " 120 " +
                (42 + i * 80) +
                " H325 C380 " +
                (42 + i * 80) +
                " 339 168 407 168"
              }
              fill="none"
              stroke={color[i]}
              strokeWidth={n ? 6 : 1}
              style={delay(i * 180)}
            />
            <circle
              cx="115"
              cy={42 + 80 * i}
              r="16"
              fill={n ? color[i] : "#161621"}
              stroke={color[i]}
              strokeWidth="4"
            />
            <text x="147" y={31 + i * 80} fontSize="17" fill="white">
              {k} · {fmt(n)}
            </text>
          </g>
        ),
      )}
    </svg>
  );
}
function Constellation({ d }: { d: Recap }) {
  const dots =
    d.projects?.filter((p) => p.stars !== undefined).slice(0, 18) ?? [];
  const pos = dots.map((_, i) => [
    200 + Math.cos(i * 2.41) * 164,
    200 + Math.sin(i * 2.41) * 160,
  ]);
  return (
    <svg className="skyMap" viewBox="0 0 400 400">
      <polyline
        points={pos.join(" ")}
        fill="none"
        stroke="#8adaff"
        opacity=".38"
      />
      {dots.map((p, i) => (
        <circle
          key={p.fullName}
          cx={pos[i][0]}
          cy={pos[i][1]}
          r={2 + Math.min(10, Math.log1p(p.stars!))}
          fill="white"
        >
          <title>
            {p.fullName} · {p.stars} stars
          </title>
        </circle>
      ))}
    </svg>
  );
}
function Court() {
  return (
    <svg viewBox="0 0 420 310">
      <g transform="rotate(-10 210 155)">
        <rect width="207" height="250" x="95" y="26" fill="#ffd447" />
        <rect
          width="200"
          height="250"
          x="109"
          y="33"
          fill="#fff6db"
          stroke="black"
          strokeWidth="4"
        />
        <text x="127" y="70" fontFamily="Anton" fontSize="25">
          GIT LOG / EXHIBIT A
        </text>
        {list(9).map((i) => (
          <path
            key={i}
            d={"M126 " + (89 + i * 18) + "h" + (100 + ((i * 17) % 70))}
            stroke="#30091d"
            strokeWidth="8"
          />
        ))}
      </g>
      <g
        className="mallet"
        stroke="#11081d"
        strokeWidth="4"
        transform="rotate(29 175 210)"
      >
        <rect x="113" y="172" width="304" height="25" rx="10" fill="#d68747" />
        <rect x="55" y="105" width="97" height="151" rx="9" fill="#873742" />
        {[107, 222].map((n) => (
          <rect
            key={n}
            x="40"
            y={n}
            width="125"
            height="34"
            rx="7"
            fill="#ff541c"
          />
        ))}
        <rect x="55" y="158" width="97" height="44" fill="#ffd447" />
      </g>
      <g className="stamp" transform="rotate(-13 270 190)">
        <rect
          x="170"
          y="157"
          width="209"
          height="61"
          fill="#ff541c"
          stroke="#30091d"
          strokeWidth="5"
        />
        <text x="183" y="204" fontFamily="Anton" fontSize="45">
          ON RECORD
        </text>
      </g>
    </svg>
  );
}
type Props = {
  scene: Scene;
  data: Recap;
  frozen: boolean;
  motion: boolean;
  mode: RoastMode;
  prize: (i: number) => void;
};
export default function Art({
  scene: s,
  data: d,
  frozen,
  motion,
  mode,
  prize,
}: Props) {
  const [which, select] = useState(0);
  const shot = s.direction!,
    id = s.id;
  let title = s.value,
    detail = s.caption,
    setup = shot.setup;
  let image: React.ReactNode;
  switch (id) {
    case 2:
      title =
        fmt(d.contributions!) +
        (d.contributions === 1 ? " contribution" : " contributions");
      detail = "Public commits, PRs, reviews and issues";
      image = <Matrix d={d} />;
      break;
    case 3:
      title = "Public commits";
      detail =
        d.commits > 1000
          ? "Your keyboard has asked for an understudy."
          : d.commits > 100
            ? "The push key earned its keep."
            : d.commits
              ? "Every push leaves a mark."
              : "No public commit credits this year.";
      image = (
        <div className="press">
          <span>GIT / PUSH　 № {d.year}</span>
          <div>
            {Array.from(String(d.commits)).map((n, i) => (
              <b
                key={i}
                style={{
                  fontSize: Math.min(14, 45 / String(d.commits).length) + "em",
                }}
              >
                <i style={delay(i * 55)}>
                  {list(10).map((j) => (
                    <span key={j}>{(+n + j + 1) % 10}</span>
                  ))}
                </i>
              </b>
            ))}
          </div>
          <div className="belt">
            {list(14).map((i) => (
              <i key={i} />
            ))}
          </div>
        </div>
      );
      break;
    case 4: {
      const langs = Object.entries(d.languages!)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
      const [lang, total] = langs[which];
      title = lang;
      detail = fmt(total) + " public commits by current repo language";
      image = (
        <div className="silks">
          {langs.map(([l, n], i) => (
            <button
              key={l}
              aria-pressed={which === i}
              onClick={() => {
                cue("ribbon");
                select(i);
              }}
              style={{
                fontSize: Math.min(4.5, 47 / (l.length + 4)) + "em",
                background: color[(i + 2) % 6],
                flexGrow: Math.sqrt(n),
                rotate: (i % 2 ? 7 : -8) + "deg",
                ...delay(i * 90),
              }}
            >
              {l}
              <span>{fmt(n)}</span>
            </button>
          ))}
        </div>
      );
      break;
    }
    case 6: {
      const winner = peak(d.months);
      image = (
        <div className="calendar">
          <b>
            {d.year} / {winner + 1}
          </b>
          <strong>{months[winner].slice(0, 3)}</strong>
          <div>
            {list(new Date(Date.UTC(d.year, winner + 1, 0)).getUTCDate()).map(
              (i) => (
                <span
                  key={i}
                  data-on={
                    !!d.daily?.[
                      (Date.UTC(d.year, winner, i + 1) -
                        Date.UTC(d.year, 0, 1)) /
                        86400000
                    ]
                  }
                >
                  {i + 1}
                </span>
              ),
            )}
          </div>
          {list(5).map((i) => (
            <em key={i} style={delay(i * 160 - i * i * 10)}>
              {months[(winner + i + 7) % 12].slice(0, 3)}
            </em>
          ))}
        </div>
      );
      break;
    }
    case 7: {
      const n = Math.min(84, d.streak),
        cols = Math.ceil(Math.sqrt(n * 1.5));
      image = (
        <div
          className="dominoes"
          style={{
            width: Math.min(92, cols * 15) + "%",
            height: Math.min(83, Math.ceil(n / cols) * 15) + "%",
            gridTemplateColumns: "repeat(" + cols + ",1fr)",
          }}
        >
          {list(n).map((i) => (
            <i key={i} style={delay((1250 * i) / n)} />
          ))}
        </div>
      );
      if (d.streakRange)
        detail =
          d.streakRange
            .map((v) =>
              new Date(v + "T00:00:00Z").toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                timeZone: "UTC",
              }),
            )
            .join(" – ") +
          " UTC · " +
          d.activeDays +
          " active days";
      break;
    }
    case 8:
      image = <Meadow />;
      detail = "Days without visible commits so far this year.";
      break;
    case 9:
      image = <Clock d={d} />;
      detail =
        "Peak UTC hour · " + d.sampleSize + " sampled commits in your top repo";
      break;
    case 10: {
      const ranked = d
        .weekdays!.map((n, i) => ({ n, name: days[i] }))
        .sort((a, b) => b.n - a.n);
      image = (
        <div className="lineup">
          <strong>✦　PUSH FEST　/　{d.year}　✦</strong>
          {ranked.slice(1).map(({ name, n }, i) => (
            <div
              key={name}
              style={{
                fontSize: 2.7 + (2.9 * n) / ranked[0].n + "em",
                ...delay(i * 95),
              }}
            >
              {name}
              <small>{n}</small>
            </div>
          ))}
        </div>
      );
      break;
    }
    case 11:
      image = <City d={d} />;
      detail =
        "Public repos created in " +
        d.year +
        (d.projects?.length
          ? " · Tap a project to inspect commit activity."
          : "");
      break;
    case 12:
      image = <Network d={d} />;
      if (!d.prs && !d.issues && !d.reviews) {
        title = "Solo track";
        detail = "No visible pull requests, reviews or issues.";
      }
      break;
    case 13:
      image = (
        <div className="stars">
          <Constellation d={d} />
          <span>★</span>
          <Star stopped={frozen || motion} />
        </div>
      );
      if (!d.stars) setup = "Every sky starts dark.";
      break;
    case 14:
      image = <Court />;
      detail =
        "Theme in " +
        d.sampleSize +
        " sampled commits · " +
        s.caption.split(" · ").slice(1).join(" ");
      detail = detail.replace(/ · $/, "");
      break;
    case 15:
      image = (
        <div
          className="split"
          style={
            {
              "--scale": Math.min(
                1,
                4 / Math.max(fmt(d.previous!).length, fmt(d.commits).length),
              ),
            } as CSSProperties
          }
        >
          {[d.previous!, d.commits].map((n, i) => (
            <div key={i}>
              <span>{d.year - 1 + i}</span>
              <strong>{fmt(n)}</strong>
            </div>
          ))}
        </div>
      );
      title = "Same dates";
      detail = "Public commits across matching periods";
      break;
    case 16: {
      const items = earned(d)
        .map((a, i) => ({ ...a, i }))
        .sort(
          (a, b) =>
            ["Classic", "Shiny", "Legendary"].indexOf(b.rarity) -
            ["Classic", "Shiny", "Legendary"].indexOf(a.rarity),
        );
      image = (
        <div className="stickers">
          {items.slice(0, 6).map((a, i) => (
            <button
              key={a.id}
              aria-label={a.name}
              onClick={() => prize(a.i)}
              style={{ rotate: (i % 2 ? 9 : -8) + "deg", ...delay(i * 130) }}
            >
              <span dangerouslySetInnerHTML={{ __html: badge(a.id) }} />
              {a.name}
            </button>
          ))}
        </div>
      );
      detail = "Tap a sticker to see how you earned it.";
      break;
    }
    case 17:
      image = (
        <div className="mascot">
          <div dangerouslySetInnerHTML={{ __html: aura(d) }} />
          <div dangerouslySetInnerHTML={{ __html: dressed(d) }} />
        </div>
      );
      detail = roast(d, mode) || s.caption;
      setup = d.streak
        ? d.streak + " days in a row. " + d.activeDays + " active days."
        : shot.setup;
      break;
  }
  return (
    <div
      className={"take " + shot.poster}
      data-light={id === 9 ? Math.floor(d.hour! / 6) : undefined}
      aria-label={shot.description}
    >
      <div className="sceneText">
        <strong>{setup}</strong>
        <h1
          style={{
            fontSize:
              Math.min(
                16,
                ((id === 4 ? 54 : 65) / Math.max(4, title.length)) *
                  (title.length > 12 && id !== 4 ? 1.6 : 1),
              ) + "em",
          }}
        >
          {title}
        </h1>
        <p>{detail}</p>
      </div>
      <div className="visual">{image}</div>
    </div>
  );
}
