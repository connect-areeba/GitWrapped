import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/inter/index.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

export const metadata = {
  appleWebApp: {
    capable: true,
    title: "GitWrapped",
    statusBarStyle: "black-translucent",
  },
  title: "GitWrapped — Your year in code",
  description:
    "Turn your public GitHub activity into a year of stories and a downloadable trading card.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B0B0F",
};
