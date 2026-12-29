import { useEffect, useState } from "react";
import { Bumi, play } from "./Bumi";
import { Ingredient } from "./Ingredient";
import { stages } from "./kitchen";
import { useK } from "./World";

const stories = [
  [
    "Make more of what you already have.",
    "Good for you. Good for your little world.",
  ],
  [
    "Hi, I’m Bumi!",
    "I’m your little planet. Take care of your food and I’ll grow along the way. Tap me to say hello!",
  ],
  [
    "Watch your little world grow.",
    "Rescue food or avoid a duplicate purchase to help Bumi grow.",
  ],
  [
    "Give spinach a second act.",
    "The label date is tomorrow. What could you make with what’s at home?",
  ],
  [
    "Another carton of milk?",
    "Wait a second. You’ve already got one of those at home!",
  ],
  [
    "A little leaf with a lot to give.",
    "I’m spinach! I bring folate to the table. Your body uses it to make new cells.",
  ],
];
const greetings = [
  "Oh, hello there!",
  "A little planet with big plans.",
  "Ready when you are!",
];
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
    [choice, choose] = useState(""),
    [tick, setTick] = useState(0),
    [repeat, again] = useState(0);
  const growth = page === 2,
    end = page === 8,
    meal = page === 3,
    shop = page === 4;
  useEffect(() => {
    if (!growth) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function start() {
      setTick(media.matches ? 8 : 0);
    }
    start();
    media.addEventListener("change", start);
    return () => media.removeEventListener("change", start);
  }, [growth, repeat]);
  useEffect(() => {
    if (!growth || tick >= 8) return;
    const t = setTimeout(() => setTick(tick + 1), tick === 1 ? 950 : 800);
    return () => clearTimeout(t);
  }, [growth, tick]);
  const level = Math.max(0, tick - 2);
  const [title, copy] = end
    ? [
        "Our little adventure starts here.",
        "Your kitchen. Your choices. Our little world.",
      ]
    : stories[page];
  const next = () => {
    if (page === 0 || page === 5) play(world.sound, "soft");
    jump(page + 1);
  };
  const food = shop ? "Milk" : growth ? "Tomatoes" : "Spinach";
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
        {!end ? (
          <button onClick={() => jump(6)}>{replay ? "Exit" : "Skip"}</button>
        ) : (
          <span />
        )}
      </header>
      <section
        key={repeat}
        className={
          "storyScene " +
          (choice && meal ? "joined " : "") +
          (growth ? "growth " : "") +
          (end ? "finale" : "")
        }
      >
        <div className="sky" aria-hidden="true">
          <i>✦</i>
          <i>✦</i>
          <i>✧</i>
          {end &&
            Array.from({ length: 16 }, (_, i) => (
              <b key={i} style={{ transform: "rotate(" + i * 22.5 + "deg)" }}>
                <i>•</i>
              </b>
            ))}
        </div>
        <button
          className="hello"
          aria-label="Say hello to Bumi"
          onClick={() => {
            setTap(tap + 1);
            play(world.sound, "pop");
          }}
        >
          <Bumi
            key={tap}
            level={level}
            grow={growth && level > 0}
            mood={
              end || (choice && meal)
                ? "celebrating"
                : tap
                  ? (["happy", "excited", "encouraging"] as const)[
                      (tap - 1) % 3
                    ]
                  : growth
                    ? tick === 2
                      ? "excited"
                      : tick > 2
                        ? "happy"
                        : "curious"
                    : shop
                      ? choice
                        ? "reassuring"
                        : "surprised"
                      : meal
                        ? "thinking"
                        : page === 5
                          ? "encouraging"
                          : "greeting"
            }
          />
        </button>
        <div className="floatFood">
          <Ingredient name={food} face />
        </div>
        {!growth && !shop && page !== 5 && (
          <div className="floatFood right">
            <Ingredient name="Tomatoes" face />
          </div>
        )}
        {meal && choice && (
          <div className="floatFood egg">
            <Ingredient name="Eggs" face />
          </div>
        )}
        {growth && tick === 1 && <div className="spark" />}
      </section>
      <div className="storyCopy" aria-live="polite">
        {growth && (
          <small>
            Growth preview ·{" "}
            {tick < 2
              ? tick
                ? "Tomato used in soup!"
                : "One tomato left"
              : stages[level]}
          </small>
        )}
        {page >= 3 && !end && (
          <small>
            Demo {page - 2} of 3 ·{" "}
            {["Food Rescue", "Shopping", "Nourish"][page - 3]}
          </small>
        )}
        <h1>{choice && meal ? "Spinach & tomato shakshuka" : title}</h1>
        <p>{tap ? greetings[(tap - 1) % 3] : choice || copy}</p>
      </div>
      <footer>
        {growth && (
          <button
            onClick={() => {
              setTap(0);
              again(repeat + 1);
            }}
          >
            ↻ Replay growth
          </button>
        )}
        {meal && !choice ? (
          <button
            className="primary big"
            onClick={() => {
              setTap(0);
              choose("Spinach, tomatoes and eggs in one pan. Nice save!");
            }}
          >
            Find a meal
          </button>
        ) : shop && !choice ? (
          <>
            <button
              className="primary big"
              onClick={() => {
                setTap(0);
                choose("One less thing to buy today.");
              }}
            >
              Use what I have
            </button>
            <button
              onClick={() => {
                setTap(0);
                choose("Extra milk it is. You know your kitchen best.");
              }}
            >
              Buy anyway
            </button>
          </>
        ) : (
          <button className="primary big" onClick={next}>
            {end
              ? "Let's go"
              : page === 0
                ? "Get started"
                : page === 5 && replay
                  ? "Back to profile"
                  : "Continue"}
          </button>
        )}
        {!page && !replay && (
          <button onClick={() => jump(6, true)}>
            I already have an account
          </button>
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
  enter: (demo: boolean, name?: string) => void;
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
                join: "Join LastBite",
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
          : "Local simulation only. Use fictional details and never enter a real password."}
      </p>
      {provider ? (
        <button className="provider" onClick={() => enter(false)}>
          <Brand provider={mode} /> Lena · lena@example.com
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
                    : enter(false, signup ? name.trim() : undefined);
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
                {signin ? "Create account" : "I already have an account"}
              </button>
              <button onClick={() => enter(true)}>Try the demo</button>
            </>
          )}
        </>
      )}
    </main>
  );
}
