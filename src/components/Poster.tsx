"use client";
import Image from "next/image";
import { useState } from "react";
export function Poster({ id, index }: { id: string; index: number }) {
  const [step, set] = useState(0);
  const [loaded, ready] = useState(false);
  const fallback =
    "/parts/" +
    ["rx-9070-xt.png", "corsair-rm750e.png", "ryzen-7-9800x3d.png"][index];
  return (
    <span className={"poster " + (step === 2 ? "fallback" : "")}>
      <Image
        alt=""
        className="localArt"
        width={400}
        height={240}
        src={fallback}
      />
      {step < 2 && (
        <Image
          alt=""
          width={640}
          height={360}
          style={{ opacity: loaded ? 1 : 0 }}
          unoptimized
          src={
            "https://i.ytimg.com/vi/" +
            id +
            "/" +
            (step === 0 ? "maxresdefault" : "hqdefault") +
            ".jpg"
          }
          onError={() => set((x) => Math.min(2, x + 1))}
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth <= 120) set(step + 1);
            else ready(true);
          }}
        />
      )}
      <i aria-hidden="true">▶</i>
    </span>
  );
}
