import { useId } from "react";
import { norm } from "./kitchen";
export function Ingredient({
  name,
  face = false,
}: {
  name: string;
  face?: boolean;
}) {
  const id = useId(),
    n = norm(name);
  const kind = /tomato/.test(n)
    ? "red"
    : /spinach|lettuce|broccoli/.test(n)
      ? "green"
      : /cheese|potato|bread|pasta|pizza|banana/.test(n)
        ? "gold"
        : /egg/.test(n)
          ? "egg"
          : /milk|drink/.test(n)
            ? "blue"
            : /cream|yogurt|pudding/.test(n)
              ? "purple"
              : "bag";
  const shades = {
    red: ["#ffac72", "#f04b31", "#a91f27"],
    green: ["#ccec65", "#5db745", "#106749"],
    gold: ["#fff1a0", "#ffc44c", "#e68a30"],
    egg: ["#fffdf3", "#ffebc8", "#cb895b"],
    blue: ["#d4f9ff", "#71c6eb", "#4183bd"],
    purple: ["#f5eeff", "#bd9bee", "#795ac1"],
    bag: ["#ffe6ad", "#eda761", "#bc6529"],
  }[kind];
  const fill = "url(#" + id + ")";
  return (
    <svg viewBox="0 0 64 64" aria-hidden className="foodArt">
      <defs>
        <radialGradient id={id} cx=".35" cy=".2" r=".83">
          {shades.map((c, i) => (
            <stop key={c} offset={i * 0.5} stopColor={c} />
          ))}
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="57" rx="22" ry="4" fill="#53301e" opacity=".13" />
      {kind === "red" ? (
        <>
          <path d="M31 14C0 3 -5 54 28 57C63 63 72 8 40 12Z" fill={fill} />
          <path
            d="M31 14L19 6L30 9L34 2L36 11L48 7L42 15L51 20L36 18L28 25L28 18L14 18Z"
            fill="#398244"
          />
          <ellipse cx="16" cy="27" rx="4" ry="6" fill="white" opacity=".44" />
        </>
      ) : n === "broccoli" ? (
        <>
          <path d="M28 56L21 23H45L37 56Z" fill="#92c646" />
          {[17, 45, 31].map((x) => (
            <circle key={x} cx={x} cy={x === 31 ? 19 : 28} r="15" fill={fill} />
          ))}
        </>
      ) : kind === "green" ? (
        <>
          {[-32, 34, 4].map((a) => (
            <g key={a} transform={"rotate(" + a + " 31 51)"}>
              <ellipse cx="31" cy="29" rx="14" ry="23" fill={fill} />
              <path
                d="M31 56V22"
                stroke="#226b34"
                strokeWidth="2"
                opacity=".45"
              />
            </g>
          ))}
        </>
      ) : kind === "egg" ? (
        <path
          fill={fill}
          d="M12 37C12 23 22 5 32 5S52 24 52 37A20 21 0 1 1 12 37"
        />
      ) : n === "cheese" ? (
        <>
          <path d="M5 32L39 10Q55 15 59 26V50L5 55Z" fill={fill} />
          <path d="M5 32L39 10Q55 15 59 26Z" fill="#fff194" />
          {[14, 33, 49].map((x) => (
            <circle
              key={x}
              cx={x}
              cy={x === 33 ? 38 : 44}
              r="5"
              fill="#da822b"
            />
          ))}
        </>
      ) : kind === "gold" && n === "potato" ? (
        <ellipse
          rx="26"
          ry="20"
          cx="32"
          cy="34"
          transform="rotate(-32 32 34)"
          fill={fill}
        />
      ) : kind === "blue" ? (
        <>
          <path fill={fill} d="M13 21L21 9V4H46V10L51 21V56H13Z" />
          <path fill="#fff" d="M13 21H51V44H13ZM21 9H46L39 21H13Z" />
          <path fill="#243967" opacity=".22" d="M40 21L46 10L51 21V56H40Z" />
          <path d="M26 24Q14 39 26 39T26 24" fill={fill} />
        </>
      ) : kind === "purple" ? (
        <>
          <path d="M9 17H55L49 54Q31 62 15 54Z" fill={fill} />
          <path fill="white" d="M12 28H52L50 42H14Z" />
          <ellipse
            cx="32"
            cy="17"
            rx="25"
            ry="8"
            fill="#fff"
            stroke="#ac8bcb"
            strokeWidth="3"
          />
        </>
      ) : (
        <>
          <path
            d="M10 10L17 14L24 9L32 14L40 9L47 14L54 10V56H10Z"
            fill={fill}
          />
          <circle cx="32" cy="34" r="13" fill="#fff7df" />
          <text
            x="32"
            y="40"
            fontSize="18"
            fontWeight="800"
            textAnchor="middle"
            fill="#77471b"
          >
            {name[0]?.toUpperCase()}
          </text>
        </>
      )}
      {face && kind !== "bag" && (
        <g fill="#283242">
          <circle cx="24" cy="35" r="2.8" />
          <circle cx="39" cy="35" r="2.8" />
          <path
            d="M28 40Q32 45 36 40"
            fill="none"
            stroke="#283242"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}
