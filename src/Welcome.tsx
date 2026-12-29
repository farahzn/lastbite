import { useEffect, useState } from "react";
import { Bumi, play } from "./Bumi";
import { Ingredient } from "./Ingredient";
import { stages } from "./kitchen";
import { useK } from "./World";

const stories = [
  [
    "Meet your little planet.",
    "Hi, I’m Bumi! Together, we can make more of what you already have.",
  ],
  [
    "More from what you have.",
    "Find something delicious, remember what’s at home and make every ingredient count.",
  ],
  [
    "Small actions. A growing world.",
    "Make the most of your food and watch our little world grow.",
  ],
];
function KitchenScene() {
  return (
    <div
      className="miniKitchen"
      role="img"
      aria-label="Spinach nearing its label date joins tomatoes in a salad. A second carton of milk stays on the shelf."
    >
      <div className="fridge">
        <div className="shelfMilk">
          <Ingredient name="Milk" face />
        </div>
        <div className="door" />
      </div>
      <div className="greens">
        <Ingredient name="Spinach" face />
        <span>Tomorrow</span>
      </div>
      <div className="ripe">
        <Ingredient name="Tomatoes" face />
      </div>
      <div className="salad">
        <Ingredient name="Spinach" face />
        <Ingredient name="Tomatoes" face />
      </div>
      <div className="duplicate">
        <Ingredient name="Milk" face />
        <small>Already home</small>
      </div>
      <Bumi level={0} mood="happy" />
    </div>
  );
}
function Landscape() {
  return (
    <svg className="valley" viewBox="0 0 360 310" aria-hidden>
      <rect x="3" y="12" width="354" height="288" rx="126" fill="#d9f3f5" />
      <circle cx="275" cy="73" r="36" fill="#ffda77" />
      <path
        fill="white"
        d="M37 89q-4-18 17-17a24 24 0 0 1 47 0q20-5 24 17ZM228 102q0-12 15-12a19 19 0 0 1 37-1q17 0 17 13Z"
      />
      <path
        fill="#a6d9ac"
        d="M4 184Q80 108 189 200Q275 115 356 167Q343 294 190 290Q19 279 4 184"
      />
      <path
        fill="#7abd85"
        d="M11 211Q84 142 193 225Q285 157 349 215Q324 310 171 296Q42 296 11 211"
      />
      <ellipse cx="180" cy="252" rx="145" ry="50" fill="#c6e785" />
      <ellipse cx="180" cy="256" rx="86" ry="11" fill="#a3d266" />
      {[46, 83, 268, 306, 117, 239].map((x, i) => (
        <g
          key={x}
          transform={"translate(" + x + " " + (250 + (i % 3) * 13) + ")"}
        >
          <g
            className="wildflower"
            style={{ animationDelay: 3 + i * 0.4 + "s" }}
          >
            <path stroke="#478449" strokeWidth="3" d="M0 5v-17" />
            <circle cy="-12" r="8" fill={i % 2 ? "#ff9b90" : "#fff"} />
            <circle cy="-12" r="3" fill="#ffbd36" />
          </g>
        </g>
      ))}
    </svg>
  );
}
export function Story({
  page,
  jump,
  replay,
}: {
  page: number;
  jump: (n: number, login?: boolean) => void;
  replay: boolean;
}) {
  const { world, patch } = useK();
  const [tap, setTap] = useState(0),
    [repeat, again] = useState(0),
    [tick, setTick] = useState(0);
  const growth = page === 2;
  const last = stages.length + 1;
  useEffect(() => {
    if (!growth) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function start() {
      setTick(media.matches ? last : 0);
    }
    start();
    media.addEventListener("change", start);
    return () => media.removeEventListener("change", start);
  }, [growth, repeat, last]);
  useEffect(() => {
    if (!growth || tick >= last) return;
    const t = setTimeout(() => setTick(tick + 1), tick === 1 ? 950 : 730);
    return () => clearTimeout(t);
  }, [growth, tick, last]);
  useEffect(() => {
    if (!tap) return;
    const t = setTimeout(() => setTap(0), 1900);
    return () => clearTimeout(t);
  }, [tap]);
  const [title, copy] = stories[page];
  const level = Math.max(0, tick - 2);
  return (
    <main className="story screen">
      <header>
        {page > 0 ? (
          <button aria-label="Previous" onClick={() => jump(page - 1)}>
            ←
          </button>
        ) : (
          <button
            aria-pressed={world.sound}
            onClick={() => {
              patch({ sound: !world.sound });
              play(!world.sound, "soft");
            }}
          >
            Sound {world.sound ? "on" : "off"}
          </button>
        )}
        <strong>
          LastBite<span>.</span>
        </strong>
        {replay ? <button onClick={() => jump(3)}>Exit</button> : <span />}
      </header>
      <section
        key={repeat}
        className={
          "storyScene " +
          (growth ? "growth" : page === 1 ? "kitchenStory" : "meeting")
        }
      >
        {page === 1 ? (
          <KitchenScene />
        ) : growth ? (
          <>
            <Landscape />
            <Bumi
              level={level}
              grow={level > 0}
              mood={
                tick === last
                  ? "celebrating"
                  : tick === 2
                    ? "excited"
                    : tick > 2
                      ? "happy"
                      : "curious"
              }
            />
            <div className={"floatFood " + (tick ? "rescued" : "")}>
              <Ingredient name="Tomatoes" face />
            </div>
            {tick === 1 && <div className="spark" />}
          </>
        ) : (
          <>
            <div className="sky" aria-hidden>
              <i>✦</i>
              <i>✦</i>
              <i>✧</i>
            </div>
            <button
              className="hello"
              aria-label="Say hello to Bumi"
              onClick={() => {
                setTap(tap + 1);
                play(world.sound, "pop");
              }}
            >
              <Bumi level={0} mood={tap ? "excited" : "greeting"} />
            </button>
            <div className="floatFood">
              <Ingredient name="Spinach" face />
            </div>
            <div className="floatFood right">
              <Ingredient name="Tomatoes" face />
            </div>
          </>
        )}
      </section>
      <div className="storyCopy" aria-live="polite">
        <div
          className="waypoints"
          aria-label={"Step " + (page + 1) + " of 3"}
          role="img"
        >
          {stories.map(([name], i) => (
            <i key={name} className={page === i ? "current" : ""} />
          ))}
        </div>
        <h1>{title}</h1>
        <p>{tap ? "Oh, hello there! Ready when you are." : copy}</p>
      </div>
      <footer>
        <button
          className="primary big"
          onClick={() => {
            if (!page) play(world.sound, "soft");
            jump(page + 1);
          }}
        >
          {growth
            ? replay
              ? "Back to profile"
              : "Let's go"
            : page === 0
              ? "Get started"
              : "Continue"}
        </button>
        {growth ? (
          <button onClick={() => again(repeat + 1)}>↻ Replay animation</button>
        ) : !page && !replay ? (
          <button onClick={() => jump(3, true)}>
            I already have an account
          </button>
        ) : (
          <span />
        )}
      </footer>
    </main>
  );
}
type Mode =
  "join" | "email" | "login" | "recover" | "sent" | "Google" | "Apple";
function Brand({ provider }: { provider: "Google" | "Apple" }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      {provider === "Apple" ? (
        <path
          fill="currentColor"
          d="M17 1q0 4-5 5 0-4 5-5M21 8q-5 4 1 9-3 7-6 6-4-2-7 0C5 24-1 12 4 8Q7 5 12 7q6-3 9 1"
        />
      ) : (
        <g fill="none" strokeWidth="4">
          <path stroke="#4285f4" d="M12 12h9q0 5-3 7" />
          <path stroke="#34a853" d="M18 19A9 9 0 0 1 4 16" />
          <path stroke="#fbbc05" d="M4 16a9 9 0 0 1 0-8" />
          <path stroke="#ea4335" d="M4 8a9 9 0 0 1 14-3" />
        </g>
      )}
    </svg>
  );
}
export function Account({
  login,
  back,
  enter,
}: {
  login: boolean;
  back: () => void;
  enter: (name?: string) => void;
}) {
  const [mode, set] = useState<Mode>(login ? "login" : "join"),
    [from, origin] = useState<Mode>("join");
  const [name, N] = useState(""),
    [email, E] = useState(""),
    [pass, P] = useState(""),
    [confirm, C] = useState(""),
    [show, S] = useState(false),
    [check, V] = useState(false);
  const signup = mode === "email",
    signin = mode === "login",
    provider = mode === "Apple" || mode === "Google";
  const move = (m: Mode) => {
    P("");
    C("");
    S(false);
    V(false);
    set(m);
    window.scrollTo(0, 0);
  };
  const errors = [
    signup && !name.trim() ? "Enter a demo name." : "",
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ? "Enter a valid example email."
      : "",
    mode !== "recover" && pass !== "Bumi1234"
      ? "Use the demo password Bumi1234."
      : "",
    signup && confirm !== pass ? "Passwords must match." : "",
  ];
  const field = (
    i: number,
    label: string,
    v: string,
    change: (v: string) => void,
  ) => (
    <label>
      {label}
      <input
        autoComplete="off"
        maxLength={i === 0 ? 40 : 100}
        placeholder={
          ["Lena", "lena@example.com", "Demo only", "Repeat demo password"][i]
        }
        type={i === 1 ? "email" : i >= 2 && !show ? "password" : "text"}
        value={v}
        onChange={(e) => change(e.target.value)}
        aria-invalid={!!(check && errors[i])}
      />
      {check && <em role="alert">{errors[i]}</em>}
    </label>
  );
  return (
    <main className="account screen">
      <button
        onClick={() =>
          provider
            ? move(from)
            : signup
              ? move("join")
              : mode === "recover" || mode === "sent"
                ? move("login")
                : back()
        }
      >
        ← Back
      </button>
      <Bumi level={0} mood={mode === "sent" ? "reassuring" : "curious"} />
      <h1>
        {provider
          ? "Choose a demo account"
          : (
              {
                join: "Create an account",
                email: "Create an account",
                login: "Welcome back",
                recover: "Forgot password?",
                sent: "Simulated recovery complete",
              } as Record<string, string>
            )[mode]}
      </h1>
      <p>
        {mode === "sent"
          ? "No email was sent. Use the demo password to sign in."
          : "Local simulation. No real account is created. Use fictional details only."}
      </p>
      {provider ? (
        <button className="provider" onClick={() => enter()}>
          <Brand provider={mode} /> Kitchen · kitchen@example.com
        </button>
      ) : mode === "sent" ? (
        <button className="primary big" onClick={() => move("login")}>
          Return to login
        </button>
      ) : (
        <>
          {(signup || signin || mode === "recover") && (
            <form
              noValidate
              autoComplete="off"
              onSubmit={(e) => {
                e.preventDefault();
                V(true);
                if (!errors.some(Boolean))
                  mode === "recover"
                    ? move("sent")
                    : enter(signup ? name.trim() : undefined);
              }}
            >
              {signup && field(0, "Name", name, N)}
              {field(1, "Email address", email, E)}
              {mode !== "recover" && (
                <>
                  <small>Use only this demo password · Bumi1234</small>
                  {field(2, "Password", pass, P)}
                  {signup && field(3, "Confirm password", confirm, C)}
                  <button type="button" onClick={() => S(!show)}>
                    {show ? "Hide" : "Show"} password
                  </button>
                </>
              )}
              <button className="primary big">
                {signup
                  ? "Create account"
                  : signin
                    ? "Sign in"
                    : "Send recovery link"}
              </button>
            </form>
          )}
          {signin && (
            <button onClick={() => move("recover")}>Forgot password?</button>
          )}
          {(mode === "join" || signin) &&
            (["Google", "Apple"] as const).map((p) => (
              <button
                key={p}
                className={"provider " + p}
                onClick={() => {
                  origin(mode);
                  move(p);
                }}
              >
                <Brand provider={p} />
                Continue with {p}
              </button>
            ))}
          {mode === "join" && (
            <button className="primary big" onClick={() => move("email")}>
              Continue with email
            </button>
          )}
          {mode !== "recover" && (
            <>
              <button onClick={() => move(signin ? "join" : "login")}>
                {signin ? "Create an account" : "Sign in"}
              </button>
            </>
          )}
        </>
      )}
    </main>
  );
}
