import { pageMeta } from "@/lib/meta";
import { Translator } from "@/components/Academy";

export const metadata = pageMeta(
  "Traductor",
  "Decodifica modelos de CPU y GPU.",
  "/traductor",
);
export default function Page() {
  return (
    <>
      <Translator />
    </>
  );
}
