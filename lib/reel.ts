import { drawScene, loadArt } from "./print";
import type { Recap } from "./types";
import type { Scene } from "./scenes";
import { paintTravel, transitionDuration } from "./transitions";

export function selectCodec(
  supported: (mime: string) => boolean,
  audio = false,
) {
  return [
    'video/mp4;codecs="avc1.42E028' + (audio ? ",mp4a.40.2" : "") + '"',
    "video/mp4",
    "video/webm;codecs=vp8" + (audio ? ",opus" : ""),
    "video/webm",
  ].find(supported);
}
export function videoType(audio = false) {
  if (
    typeof MediaRecorder === "undefined" ||
    !MediaRecorder.isTypeSupported ||
    typeof HTMLCanvasElement === "undefined" ||
    !HTMLCanvasElement.prototype.captureStream
  )
    return;
  return selectCodec((type) => MediaRecorder.isTypeSupported(type), audio);
}
export function memoryLimited() {
  return (
    ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <=
    3
  );
}

export async function record(
  d: Recap,
  demo: boolean,
  scenes: Scene[],
  hd: boolean,
  long: boolean,
  sound: boolean,
  signal: AbortSignal,
  progress: (pct: number) => void,
  includeMusic = false,
  options: Parameters<typeof loadArt>[1] = {},
) {
  const mimeType = videoType(sound || includeMusic);
  if (!mimeType || !scenes.length) throw new Error("Recording unavailable");
  const canvas = document.createElement("canvas");
  canvas.width = hd ? 1080 : 720;
  canvas.height = hd ? 1920 : 1280;
  const c = canvas.getContext("2d", { alpha: false, willReadFrequently: true });
  if (!c) throw new Error();
  const audio = sound || includeMusic ? new AudioContext() : null;
  const stream = canvas.captureStream(24);
  let frame = 0,
    startTimer = 0,
    stopTimer = 0;
  try {
    const bus = audio?.createMediaStreamDestination();
    if (audio && bus) {
      stream.addTrack(bus.stream.getAudioTracks()[0]);
      await audio.resume();
    }
    const art = await loadArt(d, options);
    signal.throwIfAborted();
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: hd ? 6200000 : 3100000,
    });
    const list = long
      ? scenes
      : scenes.filter((s) =>
          [1, 2, 3, 4, 7, 8, 5, 16, 19, 17, 18].includes(s.id),
        );
    const duration = long ? Math.max(30000, list.length * 2800) : 18000;
    const synth = includeMusic && audio ? await import("./music") : null;
    const bed =
      synth && audio
        ? synth.musicSourceStereo(
            audio,
            await synth.cutMusicStereo(
              d,
              list.map((s) => s.id),
              duration / 1000,
              signal,
            ),
          )
        : null;
    signal.throwIfAborted();
    const chunks: Blob[] = [];
    return await new Promise<Blob>((resolve, reject) => {
      let last = -1,
        lastPaint = -Infinity;
      const cancel = () => reject(new Error("Recording cancelled"));
      signal.addEventListener("abort", cancel, { once: true });
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      recorder.onerror = () => reject(new Error("Encoder failed"));
      recorder.onstop = () => {
        signal.removeEventListener("abort", cancel);
        if (!chunks.length) return reject(new Error("Empty recording"));
        resolve(new Blob(chunks, { type: recorder.mimeType.split(";")[0] }));
      };
      let start = 0,
        audioStart = 0;
      function tick(now: number) {
        if (signal.aborted) return;
        try {
          const elapsed = Math.max(
            0,
            audio ? (audio.currentTime - audioStart) * 1000 : now - start,
          );
          if (elapsed >= duration) {
            // Let the encoder drain its last frame before closing the track.
            stopTimer = window.setTimeout(() => {
              if (recorder.state === "recording") recorder.stop();
            }, 120);
            return;
          }
          if (elapsed - lastPaint < 1000 / 24 - 2) {
            frame = requestAnimationFrame(tick);
            return;
          }
          lastPaint = elapsed;
          const position = (elapsed / duration) * list.length;
          const index = Math.floor(position);
          const local = position - index;
          if (last !== index && sound && audio && bus) {
            const oscillator = audio.createOscillator(),
              gain = audio.createGain();
            const time = audio.currentTime;
            oscillator.type = index % 2 ? "triangle" : "sine";
            oscillator.frequency.value = [330, 392, 493, 659][index % 4];
            oscillator.frequency.exponentialRampToValueAtTime(
              list[index].id === 5 ? 62 : index % 2 ? 130 : 790,
              time + 0.09,
            );
            gain.gain.setValueAtTime(0.07, time);
            gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);
            oscillator.connect(gain).connect(bus);
            oscillator.start();
            oscillator.stop(time + 0.3);
          }
          last = index;
          drawScene(c!, d, art, list[index], demo, local);
          const width = canvas.width,
            height = canvas.height;
          // Center each bridge on the actual scene cut. Accommodate shorter highlight slots.
          const slot = duration / list.length;
          const edge = local < 0.5 ? index : index + 1;
          if (edge > 0 && edge < list.length) {
            const a = list[edge - 1],
              b = list[edge];
            const span = Math.min(transitionDuration(a.id, b.id), slot * 0.46);
            const t = 0.5 + ((position - edge) * slot) / span;
            if (t > 0 && t < 1) {
              const fade = Math.sin(Math.PI * t);
              c!.save();
              c!.globalAlpha = Math.min(1, fade * 1.32);
              c!.fillStyle =
                t < 0.5
                  ? (a.direction?.base ?? a.color)
                  : (b.direction?.base ?? b.color);
              c!.fillRect(0, 0, width, height);
              c!.restore();
            }
            paintTravel(c!, a, b, d, t, art, hd ? "medium" : "low");
          }
          c!.fillStyle = list[index].color;
          c!.fillRect(0, height - 14, (width * elapsed) / duration, 14);
          progress(Math.floor((100 * elapsed) / duration));
          frame = requestAnimationFrame(tick);
        } catch (error) {
          reject(error);
        }
      }
      // Warm up the canvas and wait for encoder startup before advancing the cut.
      // The first painting can be expensive on devices with software rendering.
      drawScene(c!, d, art, list[0], demo, 0.14);
      c!.getImageData(0, 0, 1, 1);
      const begin = () => {
        clearTimeout(startTimer);
        if (signal.aborted || start || recorder.state !== "recording") return;
        cancelAnimationFrame(frame);
        start = performance.now();
        audioStart = audio?.currentTime ?? 0;
        if (bed && audio && bus) {
          const gain = audio.createGain(),
            end = audio.currentTime + duration / 1000;
          bed.connect(gain).connect(bus);
          gain.gain.setValueAtTime(0.75, audio.currentTime);
          gain.gain.setValueAtTime(0.75, end - 1);
          gain.gain.linearRampToValueAtTime(0, end);
          bed.loop = false;
          bed.start();
        }
        tick(start);
      };
      // Some encoders need fresh frames before firing the start event.
      function prime() {
        if (signal.aborted || start || recorder.state !== "recording") return;
        c!.fillStyle = list[0].color;
        c!.fillRect(0, 0, 1, 1);
        frame = requestAnimationFrame(prime);
      }
      recorder.onstart = begin;
      recorder.start();
      // Browsers may defer start until audio samples arrive.
      startTimer = window.setTimeout(begin, 60);
      prime();
    });
  } finally {
    clearTimeout(startTimer);
    clearTimeout(stopTimer);
    cancelAnimationFrame(frame);
    stream.getTracks().forEach((t) => t.stop());
    if (audio) void audio.close();
    canvas.width = canvas.height = 0;
  }
}
