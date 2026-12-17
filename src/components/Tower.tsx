import { useId } from "react";

export function Tower({
  label = "NEXO LAB",
  tier = 1,
}: {
  label?: string;
  tier?: number;
}) {
  const id = useId().replaceAll(":", ""),
    paint = (n: string) => "url(#" + id + n + ")";
  return (
    <svg
      className="tower"
      role="img"
      aria-label={"Ilustración del equipo · " + label}
      viewBox="0 0 435 335"
    >
      <defs>
        <linearGradient id={id + "metal"} x2=".9" y2="1">
          <stop stopColor="#56616c" />
          <stop offset=".28" stopColor="#212933" />
          <stop offset="1" stopColor="#070a0e" />
        </linearGradient>
        <linearGradient id={id + "glass"} x2=".92" y2=".3">
          <stop stopColor="#adefff" stopOpacity=".12" />
          <stop offset=".53" stopColor="#def" stopOpacity=".02" />
          <stop offset=".54" stopColor="#aaffea" stopOpacity=".09" />
          <stop offset="1" stopColor="#83ffe3" stopOpacity=".02" />
        </linearGradient>
        <radialGradient id={id + "fan"}>
          <stop stopColor="#0d1c22" />
          <stop offset=".64" stopColor="#124d48" />
          <stop offset=".91" stopColor="#72ffe1" />
          <stop offset="1" stopColor="#087862" />
        </radialGradient>
        <pattern
          id={id + "mesh"}
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1.5" cy="1.5" r="1.1" fill="#010305" />
        </pattern>
        <g id={id + "rotor"}>
          <circle r="40" fill="#090e12" stroke="#445458" />
          <circle r="36" fill={paint("fan")} />
          {Array.from({ length: 9 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + i * 40 + ")"}
              d="M-6 -7Q-25 -24 -7 -33Q6 -33 11 -27Q-1 -25 5 -8Z"
              fill="#08202b"
              opacity=".74"
            />
          ))}
          <circle r="34" stroke="#cafff3" fill="none" strokeWidth="1.6" />
          <circle r="11" fill={paint("metal")} stroke="#448e8a" />
          <circle r="4" fill="#141d22" />
        </g>
      </defs>
      <ellipse cx="225" cy="303" rx="167" ry="13" fill="#000" opacity=".55" />
      <path
        d="M55 44L160 8L385 29L293 69Z"
        fill={paint("metal")}
        stroke="#74868e"
      />
      <path d="M82 40L162 14L357 31L285 58Z" fill={paint("mesh")} />
      <g transform="matrix(1 .109 0 1 55 44)">
        <rect width="238" height="241" rx="3" fill="#070b0f" stroke="#52636a" />
        <rect
          x="13"
          y="12"
          width="169"
          height="169"
          fill="#10171c"
          stroke="#405056"
        />
        {Array.from({ length: 15 }, (_, i) => (
          <path
            key={i}
            d={"M14 " + (25 + i * 5) + " h55 l26 26 h75"}
            fill="none"
            stroke="#35414a"
          />
        ))}
        <use
          href={"#" + id + "rotor"}
          transform="translate(47 62) scale(.78)"
        />
        {[126, 137, 148, 159].map((x) => (
          <rect
            key={x}
            x={x}
            y="34"
            width="6"
            height="61"
            fill={x % 2 ? "#72ffcd" : "#39484b"}
          />
        ))}
        <path
          d="M100 67 C131 42 64 0 176 13 M99 74 C149 46 78 7 190 20"
          stroke="#414951"
          strokeWidth="6"
          fill="none"
        />
        <circle
          cx="99"
          cy="68"
          r="25"
          fill={paint("metal")}
          stroke="#6effd5"
          strokeWidth="3"
        />
        <circle cx="99" cy="68" r="17" fill="#101519" />
        <text
          x="99"
          y="72"
          fill="white"
          fontSize="10"
          textAnchor="middle"
          fontWeight="700"
        >
          NX.
        </text>
        <g
          transform={"translate(12 112) scale(" + (0.85 + tier * 0.06) + " 1)"}
        >
          <rect
            width="210"
            height="41"
            rx="5"
            fill={paint("metal")}
            stroke="#79838b"
          />
          <rect y="3" x="5" width="198" height="11" fill={paint("mesh")} />
          <path
            d="M3 38H156L170 25H209"
            stroke="#56ffc6"
            strokeWidth="2"
            fill="none"
          />
          <text x="13" y="29" fontSize="11" fontWeight="700" fill="#fff">
            {label}
          </text>
        </g>
        {[0, 6, 12, 18].map((x) => (
          <path
            key={x}
            d={"M" + (155 + x) + " 146 q0 32 25 39"}
            stroke="#48565c"
            strokeWidth="4"
            fill="none"
          />
        ))}
        <rect x="6" y="185" width="226" height="49" fill={paint("metal")} />
        <rect x="12" y="192" width="123" height="36" fill={paint("mesh")} />
        <rect
          x="4"
          y="4"
          width="229"
          height="231"
          fill={paint("glass")}
          stroke="#687f84"
        />
        <path d="M14 241v8h34v-8M185 241v8h34v-8" fill="#171c22" />
      </g>
      <g transform="matrix(1 -.435 0 1 293 70)">
        <rect width="92" height="241" fill="#101820" stroke="#586473" />
        {[43, 121, 199].map((y) => (
          <use
            key={y}
            href={"#" + id + "rotor"}
            transform={"translate(46 " + y + ") scale(.94)"}
          />
        ))}
        <rect width="92" height="241" fill={paint("mesh")} opacity=".65" />
        <rect width="92" height="241" fill={paint("glass")} />
        <path d="M3 6V234" stroke="#75f0cf" />
      </g>
    </svg>
  );
}
