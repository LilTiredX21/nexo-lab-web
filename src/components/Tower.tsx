import Image from "next/image";
export function Tower({
  label = "NEXO LAB",
  tier = 1,
  hero = false,
}: {
  label?: string;
  tier?: number;
  hero?: boolean;
}) {
  return (
    <picture className="tower">
      {hero && (
        <source
          media="(prefers-reduced-motion: no-preference)"
          srcSet={"/towers/" + tier + "-spin.webp"}
        />
      )}
      <Image
        unoptimized
        src={"/towers/" + tier + ".webp"}
        loading={hero ? "eager" : "lazy"}
        width={960}
        height={800}
        alt={"Ilustración del equipo · " + label}
      />
    </picture>
  );
}
