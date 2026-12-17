import { pageMeta } from "@/lib/meta";
import { Builds } from "@/components/Builds";

export const metadata = pageMeta(
  "Presupuestos de PC",
  "Compara tres niveles y ocho configuraciones de PC por país.",
  "/presupuestos",
);
export default function Page() {
  return (
    <>
      <Builds />
    </>
  );
}
