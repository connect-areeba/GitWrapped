import { useEffect, useRef } from "react";
// Only one 3D subject is on stage. Move its surface between the two scenes.
let shared: import("three").WebGLRenderer | undefined;
export function releaseStage() {
  shared?.dispose();
  shared?.forceContextLoss();
  shared = undefined;
}
export default function Star({
  stopped,
  trophy = false,
}: {
  stopped: boolean;
  trophy?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null),
    elapsed = useRef(0);
  useEffect(() => {
    const host = ref.current!;
    const stage = host.closest<HTMLElement>(".stage");
    const mode = stage?.dataset.quality;
    const canvas = shared?.domElement ?? document.createElement("canvas");
    canvas.hidden = true;
    host.replaceChildren(canvas);
    if (
      stopped ||
      mode === "low" ||
      !window.WebGL2RenderingContext ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      navigator.hardwareConcurrency < 4
    )
      return;
    let done = false,
      cleanup = () => {};
    import("three")
      .then((T) => {
        if (done) return;
        const context = canvas.getContext("webgl2", {
          alpha: true,
          antialias: true,
        });
        if (!context) return;
        const r = (shared ??= new T.WebGLRenderer({
          canvas,
          context,
          alpha: true,
        }));
        const resize = () => {
          const size = Math.min(
            640,
            Math.round(
              (host.parentElement?.clientWidth || 300) *
                Math.min(devicePixelRatio, mode === "medium" ? 1.1 : 1.5),
            ),
          );
          r.setSize(size, size, false);
        };
        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(host.parentElement!);
        const scene = new T.Scene(),
          camera = new T.PerspectiveCamera(38, 1, 0.1, 20);
        camera.position.z = 5;
        const shape = new T.Shape();
        for (let i = 0; i < 10; i++) {
          const a = (i * Math.PI) / 5,
            l = i % 2 ? 0.65 : 1.32;
          shape[i ? "lineTo" : "moveTo"](Math.sin(a) * l, Math.cos(a) * l);
        }
        shape.closePath();
        const geo = new T.ExtrudeGeometry(shape, {
          depth: 0.25,
          bevelThickness: 0.14,
          bevelSize: 0.12,
          bevelSegments: 5,
        });
        geo.center();
        const mat = new T.MeshStandardMaterial({
          metalness: 0.65,
          roughness: 0.24,
          color: 0xffd455,
        });
        const mesh = new T.Group();
        const quality = navigator.hardwareConcurrency < 7 ? 12 : 28;
        const piece = (
          geometry: import("three").BufferGeometry,
          y: number,
          material = mat,
        ) => {
          const m = new T.Mesh(geometry, material);
          m.position.y = y;
          mesh.add(m);
          return m;
        };
        if (!trophy) piece(geo, 0);
        else {
          const dark = mat.clone();
          dark.color.set(0x542218);
          piece(new T.CylinderGeometry(0.78, 0.92, 0.34, quality), -1.19, dark);
          piece(new T.CylinderGeometry(0.79, 0.84, 0.1, quality), -1.03);
          piece(new T.CylinderGeometry(0.17, 0.47, 0.63, quality), -0.72);
          piece(new T.CylinderGeometry(0.82, 0.18, 0.76, quality), -0.09);
          const rim = piece(new T.TorusGeometry(0.8, 0.065, 8, quality), 0.29);
          rim.rotation.x = Math.PI / 2;
          const gem = piece(new T.BoxGeometry(0.72, 0.72, 0.72), 0.87);
          gem.rotation.set(0.52, 0.71, 0.13);
          const mark = piece(new T.BoxGeometry(0.78, 0.18, 0.06), -1.19);
          mark.position.z = 0.845;
          for (const sign of [-1, 1]) {
            const curve = new T.CatmullRomCurve3(
              [
                [0.38, -0.32],
                [0.94, -0.1],
                [1, 0.24],
                [1.24, 0.44],
                [1.04, 0.61],
                [0.96, 1],
                [0.74, 1.02],
              ].map(([x, y]) => new T.Vector3(sign * x, y, 0)),
            );
            piece(new T.TubeGeometry(curve, quality * 2, 0.085, 8, false), 0);
          }
        }
        scene.add(mesh, new T.HemisphereLight(0xffeeff, 0xff4411, 2));
        for (const x of [-3, 2]) {
          const light = new T.DirectionalLight(x < 0 ? 0xff6699 : 0xffffcc, 5);
          light.position.set(x, 2, 3);
          scene.add(light);
        }
        let frame = 0,
          angle = 0;
        const pointer = (e: PointerEvent) => {
          angle = e.clientX / innerWidth - 0.5;
        };
        let lastTime = performance.now();
        const draw = (now: number) => {
          if (now - lastTime < (mode === "medium" ? 31 : 15)) {
            frame = requestAnimationFrame(draw);
            return;
          }
          const t = (elapsed.current += Math.min(now - lastTime, 80));
          lastTime = now;
          mesh.rotation.set(
            0.21,
            Math.sin(t * 0.001) * 0.7 + angle,
            trophy ? 0 : t * 0.00025,
          );
          r.render(scene, camera);
          frame = requestAnimationFrame(draw);
        };
        const lose = () => {
          canvas.hidden = true;
          cancelAnimationFrame(frame);
        };
        canvas.hidden = false;
        canvas.addEventListener("webglcontextlost", lose);
        window.addEventListener("pointermove", pointer);
        draw(0);
        cleanup = () => {
          canvas.hidden = true;
          cancelAnimationFrame(frame);
          window.removeEventListener("pointermove", pointer);
          canvas.removeEventListener("webglcontextlost", lose);
          for (const child of mesh.children) {
            if (child instanceof T.Mesh) {
              child.geometry.dispose();
              child.material.dispose();
            }
          }
          geo.dispose();
          mat.dispose();
          observer.disconnect();
          r.renderLists.dispose();
        };
      })
      .catch(() => {
        canvas.hidden = true;
      });
    return () => {
      done = true;
      cleanup();
    };
  }, [stopped, trophy]);
  return <div aria-hidden className="glSurface" ref={ref} />;
}
