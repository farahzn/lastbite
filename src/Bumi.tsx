import { useId, useEffect, useRef } from "react";
let audio: AudioContext | undefined;
export function play(
  enabled: boolean,
  sound: "pop" | "snap" | "win" | "grow" | "soft" | "streak",
) {
  if (!enabled || !window.AudioContext) return;
  const ctx = (audio ??= new AudioContext());
  void ctx.resume();
  const tones = {
    pop: [520],
    streak: [620, 820, 1100, 820],
    snap: [860, 640],
    win: [440, 660, 880],
    grow: [392, 494, 587, 784, 988],
    soft: [550, 660],
  }[sound];
  tones.forEach((freq, i) => {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      t = ctx.currentTime + i * (sound === "snap" ? 0.036 : 0.105);
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(0.07, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      t + (tones.length > 2 ? 0.4 : 0.11),
    );
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.42);
  });
}
type Mood =
  | "idle"
  | "greeting"
  | "thinking"
  | "encouraging"
  | "happy"
  | "excited"
  | "proud"
  | "curious"
  | "surprised"
  | "sleepy"
  | "relaxed"
  | "grateful"
  | "reassuring"
  | "celebrating"
  | "concerned"
  | "catch";
export function Bumi({
  level,
  mood = "idle",
  grow = false,
}: {
  level: number;
  mood?: Mood;
  grow?: boolean;
}) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const observer = new IntersectionObserver(([entry]) =>
      el.classList.toggle("paused", !entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const id = useId(),
    paint = (s: string) => "url(#" + id + s + ")";
  const calm = ["sleepy", "relaxed", "reassuring", "grateful"].includes(mood),
    joy = ["excited", "celebrating", "catch"].includes(mood),
    wow = mood === "surprised";
  const globe =
    "M32 113C32 55 68 33 111 33S190 60 190 113C190 162 156 185 111 185S32 162 32 113";
  const land =
    "M15 110Q47 113 48 90T66 68Q97 72 92 44T130 19L16 21ZM134 36Q116 52 138 61T160 76Q175 102 201 78L179 27ZM15 140Q56 130 63 148T87 164Q99 176 91 196H15ZM130 195Q114 164 145 161T175 146Q183 130 202 142L189 193Z";
  const bulb = (x: number, y: number, r: number, color = "leaf") => (
    <circle cx={x} cy={y} r={r} fill={paint(color)} />
  );
  const tree = (x: number, y: number) => (
    <g transform={"translate(" + x + " " + y + ")"}>
      <path
        stroke="#88522e"
        strokeWidth="7"
        strokeLinecap="round"
        d="M0 0v-17"
      />
      {bulb(-6, -17, 9)}
      {bulb(6, -17, 10)}
      {bulb(0, -26, 10)}
    </g>
  );
  const flower = (x: number, y: number) => (
    <g transform={"translate(" + x + " " + y + ")"}>
      {[0, 72, 144, 216, 288].map((a) => (
        <g key={a} transform={"rotate(" + a + ")"}>
          {bulb(0, -7, 5, "pink")}
        </g>
      ))}
      {bulb(0, 0, 5, "gold")}
    </g>
  );
  return (
    <svg
      ref={ref}
      className={"globe " + mood + (grow ? " evolve" : "")}
      viewBox="0 0 222 208"
      role="img"
      aria-label={"Bumi, " + (mood === "catch" ? "welcoming" : mood)}
    >
      <defs>
        {Object.entries({
          ocean: ["#ddffff", "#60d6fb", "#269ff1", "#2254b4"],
          leaf: ["#edffad", "#a4e955", "#67c940", "#208455"],
          eye: ["#41506c", "#17263b", "#111831", "#426691"],
          pink: ["#fff4ec", "#ffb8ac", "#ff8782", "#e76064"],
          gold: ["#fffaca", "#ffda50", "#ffab30", "#cb6527"],
        }).map(([name, cs]) => (
          <radialGradient key={name} id={id + name} cx=".34" cy=".2" r=".82">
            {cs.map((c, i) => (
              <stop key={c} offset={[0, 0.42, 0.8, 1][i]} stopColor={c} />
            ))}
          </radialGradient>
        ))}
        <radialGradient id={id + "shade"} cx=".46" cy=".35" r=".65">
          <stop offset=".62" stopColor="#104486" stopOpacity="0" />
          <stop offset=".96" stopColor="#07326d" stopOpacity=".33" />
          <stop offset="1" stopColor="#abffff" stopOpacity=".28" />
        </radialGradient>
        <radialGradient id={id + "blush"}>
          <stop stopColor="#ff8988" />
          <stop offset="1" stopColor="#ff98ad" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id + "clip"}>
          <path d={globe} />
        </clipPath>
      </defs>
      <ellipse cx="111" cy="195" rx="68" ry="8" fill="#204866" opacity=".14" />
      <g className="body">
        {[65, 157].map((x, i) => (
          <ellipse
            key={x}
            cx={x}
            cy="177"
            rx="21"
            ry="17"
            transform={"rotate(" + (i ? 18 : -18) + " " + x + " 177)"}
            fill={paint("ocean")}
          />
        ))}
        <path d={globe} fill={paint("ocean")} />
        <g clipPath={paint("clip")}>
          <path
            d={land}
            fill={paint("leaf")}
            stroke="#247467"
            strokeOpacity=".33"
            strokeWidth="5"
            paintOrder="stroke"
          />
          <path d={globe} fill={paint("shade")} />
          <path
            d="M58 67Q75 43 108 42"
            stroke="white"
            opacity=".32"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
        {[0, 1].map((i) => (
          <g key={i} transform={i ? "translate(222) scale(-1 1)" : ""}>
            <g
              className={"hand hand" + i}
              style={{ transformOrigin: "39px 128px" }}
            >
              <ellipse
                cx="29"
                cy="133"
                rx="14"
                ry="22"
                transform={"rotate(28 29 133)"}
                fill={paint("ocean")}
              />
            </g>
            <ellipse cx="64" cy="129" rx="21" ry="12" fill={paint("blush")} />
            <ellipse cx="62" cy="127" rx="9" ry="4" fill="#ffa1a7" />
          </g>
        ))}
        <g className="face">
          {[80, 142].map((x, i) => (
            <g
              key={x}
              transform={
                "translate(" +
                x +
                " " +
                (mood === "curious" && !i ? 97 : 105) +
                ")"
              }
            >
              <path
                d={
                  wow || mood === "concerned"
                    ? "M-9 -24Q-2 -31 8 -27"
                    : "M-7 -24Q0 -28 6 -25"
                }
                fill="none"
                stroke="#18416a"
                strokeLinecap="round"
                strokeWidth="3.6"
                transform={i ? "scale(-1 1)" : ""}
              />
              {calm || mood === "proud" ? (
                <path
                  d={
                    mood === "sleepy" ? "M-12 0Q0 14 12 0" : "M-11 3Q0 -11 11 3"
                  }
                  stroke="#172442"
                  fill="none"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              ) : (
                <g className="blink">
                  <ellipse
                    rx={wow ? 19 : 16}
                    ry={wow ? 21 : 19}
                    fill="#f3fdff"
                  />
                  <g className="gaze">
                    <ellipse cy="1" rx="14" ry="17" fill={paint("eye")} />
                    <circle cx="-5" cy="-6" r="5" fill="white" />
                    <circle cx="6" cy="5" r="2.5" fill="white" />
                  </g>
                </g>
              )}
            </g>
          ))}
          {wow ? (
            <ellipse cx="111" cy="129" rx="7" ry="9" fill="#162745" />
          ) : joy || mood === "happy" || mood === "greeting" ? (
            <>
              <path
                d="M94 124Q111 128 128 124C125 150 97 150 94 124"
                fill="#29223b"
              />
              <path
                d="M101 139Q110 130 121 139Q111 149 101 139"
                fill="#ff878e"
              />
            </>
          ) : (
            <path
              d={
                mood === "concerned"
                  ? "M103 130Q110 124 119 130"
                  : "M101 125Q111 137 121 125"
              }
              fill="none"
              stroke="#162745"
              strokeWidth="5"
              strokeLinecap="round"
            />
          )}
        </g>
        {Array.from({ length: level }, (_, i) => (
          <g key={i} className={i === level - 1 ? "newLife" : ""}>
            <g className="sway">
              {i === 0 ? (
                <>
                  <path
                    d="M110 38Q110 17 96 16"
                    stroke="#4c982d"
                    strokeWidth="5"
                    fill="none"
                  />
                  <path
                    d="M108 26Q84 31 79 7Q103 5 108 26"
                    fill={paint("leaf")}
                  />
                </>
              ) : i === 1 ? (
                <path
                  d="M110 31Q113 6 140 10Q133 33 110 31"
                  fill={paint("leaf")}
                />
              ) : i === 2 ? (
                flower(79, 44)
              ) : i === 3 ? (
                tree(151, 47)
              ) : i === 4 ? (
                <g className="flutter">
                  {bulb(37, 34, 10, "gold")}
                  {bulb(54, 27, 10, "gold")}
                  {bulb(41, 47, 6, "pink")}
                  {bulb(58, 40, 6, "pink")}
                  <path
                    stroke="#533458"
                    strokeWidth="5"
                    strokeLinecap="round"
                    d="M45 31l6 13"
                  />
                </g>
              ) : (
                <>
                  {tree(62, 59)}
                  {flower(168, 59)}
                  {flower(51, 67)}
                  {flower(127, 40)}
                </>
              )}
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
