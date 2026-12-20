import Compare from "./Compare";
import "./compare.css";

export const metadata = { title: "Compare your year in code · GitWrapped" };
export default function Page() {
  return (
    <Compare
      year={Number(process.env.WRAPPED_YEAR) || new Date().getUTCFullYear()}
    />
  );
}
