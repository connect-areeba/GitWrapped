import type { RepositoryCandidate } from "./types";
const limit = 2 * 1024 * 1024;
export function approvedImage(raw: string | undefined) {
  if (!raw || raw.length > 800) return;
  try {
    const url = new URL(raw);
    if (
      url.protocol !== "https:" ||
      url.port ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    )
      return;
    if (
      url.hostname === "opengraph.githubassets.com" &&
      /^\/[a-z0-9-]+\/[\w.-]+\/[\w.-]+$/i.test(url.pathname)
    )
      return url.href;
    if (
      url.hostname === "repository-images.githubusercontent.com" &&
      /^\/\d+\/[\w.-]+$/.test(url.pathname)
    )
      return url.href;
  } catch {
    return;
  }
}
// Fetch only GitHub-hosted public previews. Opaque responses and redirects never reach canvas.
export async function loadPreview(
  candidate: RepositoryCandidate,
): Promise<HTMLImageElement | null> {
  const url = approvedImage(candidate.image);
  if (!url || candidate.visibility !== "PUBLIC") return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2800);
  let objectURL: string | undefined;
  try {
    const response = await fetch(url, {
      credentials: "omit",
      mode: "cors",
      referrerPolicy: "no-referrer",
      redirect: "error",
      signal: controller.signal,
    });
    const mime = response.headers.get("content-type")?.split(";")[0];
    if (
      !response.ok ||
      response.redirected ||
      !response.body ||
      !mime ||
      !["image/png", "image/jpeg", "image/webp"].includes(mime) ||
      Number(response.headers.get("content-length")) > limit
    )
      return null;
    const chunks: BlobPart[] = [];
    let size = 0;
    const reader = response.body.getReader();
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        return null;
      }
      chunks.push(new Uint8Array(value));
    }
    const image = new Image();
    objectURL = URL.createObjectURL(new Blob(chunks, { type: mime }));
    image.src = objectURL;
    await image.decode();
    const { naturalWidth: w, naturalHeight: h } = image;
    return !controller.signal.aborted &&
      w >= 300 &&
      h >= 140 &&
      w * h <= 8000000 &&
      w / h >= 1.2 &&
      w / h <= 2.8
      ? image
      : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    controller.abort();
    if (objectURL) URL.revokeObjectURL(objectURL);
  }
}
