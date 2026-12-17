import { pageMeta } from "@/lib/meta";
import { Audit } from "@/components/Tools";

export const metadata = pageMeta(
  "Combina CPU y GPU",
  "Revisa tu combinación según la resolución.",
  "/guias/procesador-y-grafica",
);
export default function Page() {
  return (
    <>
      <Audit />
    </>
  );
}
