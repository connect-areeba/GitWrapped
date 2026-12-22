"use client";
import { useState, useEffect, useRef } from "react";
type Prompt = Event & { prompt: () => Promise<void> };
export default function Install() {
  const [prompt, save] = useState<Prompt | null>(null);
  const [installed, set] = useState(false);
  const help = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const capture = (e: Event) => {
      e.preventDefault();
      save(e as Prompt);
    };
    const hide = () => set(true);
    if (
      matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone
    )
      hide();
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", hide);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", hide);
    };
  }, []);
  if (installed) return null;
  return (
    <aside className="installApp">
      <button
        onClick={async () => {
          if (prompt) {
            save(null);
            try {
              await prompt.prompt();
              return;
            } catch {
              /* manual instructions below */
            }
          }
          help.current?.showModal();
        }}
      >
        ＋ Add GitWrapped to home screen
      </button>
      <dialog ref={help} aria-label="Install GitWrapped">
        <strong>Take GitWrapped with you</strong>
        <p>
          On iPhone, open this page in Safari. Tap Share, choose Add to Home
          Screen and tap Add. Enable Open as Web App if offered.
        </p>
        <p>
          On Android, open Chrome’s menu and choose Add to Home screen or
          Install app.
        </p>
        <p>
          Use a regular browser tab if you opened a link inside another app.
          You’ll need a connection to load your year.
        </p>
        <button onClick={() => help.current?.close()}>Done</button>
      </dialog>
    </aside>
  );
}
