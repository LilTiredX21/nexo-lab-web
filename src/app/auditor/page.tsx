import { pageMeta } from "@/lib/meta";
import { Audit } from "@/components/Tools";

export const metadata = pageMeta(
  "Auditor de PC",
  "Estima rendimiento y revisa el reparto de tu presupuesto.",
  "/auditor",
);
export default function Page() {
  return (
    <>
      <Audit />
    </>
  );
}
