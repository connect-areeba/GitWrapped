import { useEffect, useRef } from "react";
export default function Star({ stopped }: { stopped: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    if (
      stopped ||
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
        const r = new T.WebGLRenderer({ canvas, context, alpha: true });
        const size = Math.min(
          640,
          Math.round(
            (canvas.parentElement?.clientWidth || 300) *
              Math.min(devicePixelRatio, 1.5),
          ),
        );
        r.setSize(size, size, false);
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
        const mesh = new T.Mesh(geo, mat);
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
        const draw = (t: number) => {
          mesh.rotation.set(
            0.21,
            Math.sin(t * 0.001) * 0.7 + angle,
            t * 0.00025,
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
          geo.dispose();
          mat.dispose();
          r.dispose();
          r.forceContextLoss();
        };
      })
      .catch(() => {
        canvas.hidden = true;
      });
    return () => {
      done = true;
      cleanup();
    };
  }, [stopped]);
  return <canvas hidden ref={ref} />;
}
