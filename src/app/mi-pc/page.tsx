import { pageMeta } from "@/lib/meta";
import { Builds } from "@/components/Builds";

export const metadata = {
  robots: { index: false },
  ...pageMeta(
    "Mi PC",
    "Tu selección de piezas y precios en este dispositivo.",
    "/mi-pc",
  ),
};
export default function Page() {
  return (
    <>
      <Builds saved />
    </>
  );
}
