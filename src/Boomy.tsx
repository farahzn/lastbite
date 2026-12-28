import { useId } from "react";
let audio: AudioContext | undefined;
export function play(
  enabled: boolean,
  sound: "pop" | "snap" | "win" | "grow" | "soft",
) {
  if (!enabled || !window.AudioContext) return;
  const ctx = (audio ??= new AudioContext());
  void ctx.resume();
  const tones = {
    pop: [520],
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
  | "happy"
  | "excited"
  | "curious"
  | "thinking"
  | "surprised"
  | "proud"
  | "grateful"
  | "sleepy"
  | "concerned"
  | "reassuring"
  | "celebrating";
export function Boomy({
  level,
  mood = "idle",
}: {
  level: number;
  mood?: Mood;
}) {
  const id = useId(),
    closed = ["sleepy", "grateful", "proud", "reassuring"].includes(mood),
    joy = ["excited", "celebrating", "happy"].includes(mood);
  return (
    <svg
      viewBox="0 0 140 144"
      role="img"
      aria-label={"Boomy feels " + mood}
      className={"boomy " + mood}
    >
      <defs>
        <radialGradient id={id} cx=".35" cy=".25" r=".78">
          <stop stopColor="#9df5ff" />
          <stop offset=".75" stopColor="#52c0ff" />
          <stop offset="1" stopColor="#3284df" />
        </radialGradient>
        <clipPath id={id + "c"}>
          <ellipse cx="70" cy="82" rx="54" ry="50" />
        </clipPath>
      </defs>
      <ellipse cx="70" cy="137" rx="40" ry="5" fill="#152824" opacity=".14" />
      <g className="float">
        {[1, -1].map((s) => (
          <g
            key={s}
            transform={s === 1 ? "" : "translate(140) scale(-1 1)"}
            fill="#429fe9"
          >
            <ellipse cx="45" cy="126" rx="13" ry="10" />
            <ellipse
              cx="16"
              cy="91"
              rx="9"
              ry="17"
              transform={
                joy || mood === "grateful"
                  ? "rotate(-38 10 92) translate(6 -11)"
                  : "rotate(32 16 91)"
              }
            />
          </g>
        ))}
        <ellipse cx="70" cy="82" rx="54" ry="50" fill={"url(#" + id + ")"} />
        <g clipPath={"url(#" + id + "c)"} fill="#8bd956">
          <path d="M12 73Q27 80 32 65T50 53Q67 54 62 28H14M88 30Q77 48 94 52T112 69Q120 81 133 74V28M12 93Q34 95 35 108T57 120Q73 123 67 140H12M88 135Q77 116 98 114T114 100L129 94V135" />
          <ellipse
            cx="70"
            cy="70"
            rx="56"
            ry="59"
            stroke="#154989"
            strokeOpacity=".16"
            strokeWidth="7"
            fill="none"
          />
        </g>
        {level > 0 && (
          <g className="sprout">
            <path
              d="M70 37Q74 22 64 16"
              stroke="#38752c"
              strokeWidth="4"
              fill="none"
            />
            <path fill="#66bb34" d="M70 26Q49 29 49 10Q69 9 70 26" />
            {level > 1 && (
              <path fill="#a4e642" d="M71 29Q71 9 94 9Q93 30 71 29" />
            )}
          </g>
        )}
        {level > 2 && (
          <g fill="#fff6ec">
            {[0, 72, 144, 216, 288].map((a) => (
              <circle
                key={a}
                transform={"rotate(" + a + " 44 38)"}
                cx="44"
                cy="31"
                r="5"
              />
            ))}
            <circle cx="44" cy="38" r="5" fill="#ffb332" />
          </g>
        )}
        {level > 3 && (
          <>
            <path d="M101 48V29" stroke="#865d31" strokeWidth="5" />
            <path fill="#39984b" d="M85 34Q102 -5 117 34Z" />
          </>
        )}
        {level > 4 && (
          <text x="5" y="46" fontSize="21">
            🦋
          </text>
        )}
        {level > 5 && (
          <text x="107" y="63" fontSize="18">
            🌼
          </text>
        )}
        {[46, 94].map((x) => (
          <g
            key={x}
            transform={
              "translate(" +
              x +
              " " +
              (mood === "curious" && x === 46 ? 72 : 79) +
              ")"
            }
          >
            <ellipse
              cx={x < 70 ? -8 : 8}
              cy="14"
              rx="10"
              ry="6"
              fill="#ff999a"
            />
            {closed ? (
              <path
                d={mood === "sleepy" ? "M-8 0Q0 9 8 0" : "M-8 1Q0 -10 8 1"}
                fill="none"
                stroke="#172943"
                strokeLinecap="round"
                strokeWidth="4"
              />
            ) : (
              <>
                <ellipse
                  rx={mood === "surprised" ? 13 : 11}
                  ry="14"
                  fill="#162844"
                />
                <circle
                  cx={mood === "thinking" ? 3 : -3}
                  cy="-5"
                  r="4.6"
                  fill="white"
                />
                <circle cx="4" cy="5" r="2" fill="white" />
              </>
            )}
          </g>
        ))}
        {mood === "surprised" ? (
          <circle cx="70" cy="95" r="6" fill="#162844" />
        ) : (
          <path
            d={
              joy
                ? "M59 91Q70 115 81 91Z"
                : mood === "concerned"
                  ? "M64 96Q70 90 76 96"
                  : "M63 92Q70 101 77 92"
            }
            fill={joy ? "#ec627a" : "none"}
            stroke="#162844"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        )}
      </g>
    </svg>
  );
}
