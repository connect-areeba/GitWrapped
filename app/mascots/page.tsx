import { notFound } from "next/navigation";
import { mascot, personas } from "../../lib/identity";
export default function Gallery() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <main
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(min(200px,100%),1fr))",
        gap: 6,
      }}
    >
      {personas.map((p) => (
        <figure
          style={{
            padding: 12,
            margin: 0,
            background: p.color,
            color: "#0b0b0f",
            fontWeight: 850,
            textAlign: "center",
          }}
          key={p.id}
        >
          <img
            style={{ width: "100%", display: "block" }}
            alt={p.name}
            src={
              "data:image/svg+xml;charset=utf-8," +
              encodeURIComponent(mascot(p.id))
            }
          />
          <figcaption>{p.name}</figcaption>
        </figure>
      ))}
    </main>
  );
}
