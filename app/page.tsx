import Home from "./Home";

export default function Page() {
  return (
    <Home
      year={Number(process.env.WRAPPED_YEAR) || new Date().getUTCFullYear()}
    />
  );
}
