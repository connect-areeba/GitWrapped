import { spawnSync, spawn } from "node:child_process";
import fs from "node:fs";
import sharp from "sharp";
import assert from "node:assert/strict";
const dir = process.env.SCREENSHOT_DIR || "docs/phase6",
  tmp = ".cache/encore",
  ff = process.env.FFMPEG || ".cache/videoqa/package/ffmpeg.exe";
const { rows, end } = JSON.parse(fs.readFileSync(dir + "/timing.json"));
const input = [
  "-hide_banner",
  "-loglevel",
  "error",
  "-y",
  "-i",
  tmp + "/take.webm",
];
function run(args) {
  const r = spawnSync(ff, args, { maxBuffer: 1024 * 1024 * 10 });
  if (r.status) throw Error(String(r.stderr));
  return r.stdout;
}
const marker = run([
  ...input,
  "-t",
  "30",
  "-vf",
  "fps=25,scale=1:1",
  "-f",
  "rawvideo",
  "-pix_fmt",
  "rgb24",
  "pipe:1",
]);
let green = -1;
for (let i = 0; i < marker.length; i += 3)
  if (marker[i + 1] > 203 && marker[i] < 60 && marker[i + 2] < 60)
    green = i / 3;
assert(green > 0, "Sync marker not detected");
const offset = (green + 1) / 25;
const requests = [];
const stats = [];
for (const [i, row] of rows.entries()) {
  if (row.phase !== "exit") continue;
  const [cut, enter, rest] = rows.slice(i + 1, i + 4);
  assert.deepEqual(
    [cut.phase, enter.phase, rest.phase],
    ["cut", "enter", "rest"],
  );
  const duration = rest.time - row.time;
  stats.push({
    pair: row.slide + "-" + rest.slide,
    exit: cut.time - row.time,
    cut: enter.time - cut.time,
    entry: rest.time - enter.time,
    total: duration,
  });
  for (const p of [0, 0.25, 0.5, 0.75, 1])
    requests.push(Math.round(25 * (offset + row.time + duration * p)));
}
console.log({ offset, end, transitions: stats.length });
const w = 140,
  h = 304,
  size = w * h * 3;
const proc = spawn(
  ff,
  [
    ...input,
    "-vf",
    "fps=25,scale=" + w + ":" + h,
    "-an",
    "-pix_fmt",
    "rgb24",
    "-f",
    "rawvideo",
    "pipe:1",
  ],
  { windowsHide: true },
);
let part = Buffer.alloc(0),
  index = 0;
const shots = [];
for await (const buf of proc.stdout) {
  part = Buffer.concat([part, buf]);
  while (part.length >= size) {
    if (requests[shots.length] === index)
      shots.push(Buffer.from(part.subarray(0, size)));
    part = part.subarray(size);
    index++;
  }
}
assert.equal(shots.length, 180);
for (const reverse of [0, 1]) {
  const tiles = shots
    .slice(reverse * 90, reverse * 90 + 90)
    .map((input, i) => ({
      input,
      raw: { width: w, height: h, channels: 3 },
      left: (i % 5) * w,
      top: Math.floor(i / 5) * h,
    }));
  await sharp({
    create: { width: 5 * w, height: 18 * h, channels: 3, background: "#000" },
  })
    .composite(tiles)
    .webp({ quality: 90 })
    .toFile(dir + (reverse ? "/reverse.webp" : "/forward.webp"));
}
fs.writeFileSync(dir + "/pairs.json", JSON.stringify(stats, null, 2));
const mux = [
  "-analyzeduration",
  "10000000",
  "-hide_banner",
  "-loglevel",
  "error",
  "-y",
  "-ss",
  String(offset),
  "-i",
  tmp + "/take.webm",
  "-i",
  tmp + "/track.webm",
  "-map",
  "0:v",
  "-map",
  "1:a",
  "-t",
  String(end),
  "-threads",
  "3",
  "-c:v",
  "libx264",
  "-preset",
  "veryfast",
  "-crf",
  "19",
  "-pix_fmt",
  "yuv420p",
  "-c:a",
  "aac",
  "-b:a",
  "128k",
  "-movflags",
  "+faststart",
  dir + "/walkthrough.mp4",
];
run(mux);
run([
  ...input,
  "-ss",
  String(
    offset + stats[0].exit + rows.find((r) => r.phase === "exit").time - 0.85,
  ),
  "-t",
  "19",
  "-vf",
  "setpts=1.45*PTS",
  "-an",
  "-threads",
  "2",
  "-c:v",
  "libx264",
  "-pix_fmt",
  "yuv420p",
  "-preset",
  "veryfast",
  dir + "/slow.mp4",
]);
console.log("Walkthrough, 180 sampled frames and slower showcase saved");
