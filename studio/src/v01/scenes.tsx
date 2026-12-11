import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from "remotion";
import { C, mono, sans, serif } from "./theme";
import { Card, Check, Kicker, Mark, Pop, Prompt, S, Terminal, Title, Type, usePop } from "./kit";

/** v(sec) = frame (inside this scene) at which the narration reaches `sec` seconds into its line. */
export type SceneProps = { v: (sec: number) => number; dur: number };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const center: React.CSSProperties = { position: "absolute", left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center" };

/* 1 ─ "Learning to code used to mean months of tutorials, before you built anything real." */
export const Hook: React.FC<SceneProps> = ({ v }) => {
  const f = useCurrentFrame();
  const count = Math.min(87, Math.floor(interpolate(f, [v(0.8), v(3.6)], [1, 87], { ...clamp, easing: Easing.in(Easing.quad) })));
  return (
    <AbsoluteFill>
      <Title pre="Months of" accent="tutorials" delay={v(1.0)} top={170} />
      <div style={{ ...center, top: 370, flexWrap: "wrap", width: 1500, left: 210, gap: 24 }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <Pop key={i} delay={v(0.2) + i * 3} scale style={{ opacity: 1 }}>
            <Card style={{ width: 220, height: 160, padding: 14, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div style={{ height: 78, borderRadius: 12, background: "rgba(255,240,230,0.06)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="30" height="30" viewBox="0 0 30 30"><path d="M10 7 L23 15 L10 23 Z" fill={C.dim} /></svg>
              </div>
              <div style={{ fontFamily: sans, fontSize: 16, color: C.muted }}>Lesson {String(i + 1).padStart(2, "0")}</div>
              <div style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,0.08)" }}>
                <div style={{ width: `${40 + ((i * 37) % 60)}%`, height: 4, borderRadius: 2, background: C.dim }} />
              </div>
            </Card>
          </Pop>
        ))}
      </div>
      <div style={{ ...center, top: 790, gap: 28 }}>
        <Pop delay={v(0.8)}>
          <div style={{ fontFamily: mono, fontSize: 30, color: C.muted }}>Lesson <span style={{ color: C.cream }}>{count}</span> of ∞</div>
        </Pop>
        <Pop delay={v(3.7)} scale>
          <div style={{ fontFamily: sans, fontSize: 28, fontWeight: 600, color: C.pink, border: `2px solid ${C.pink}`, borderRadius: 40, padding: "10px 26px" }}>
            Apps built: 0
          </div>
        </Pop>
      </div>
    </AbsoluteFill>
  );
};

/* 2 ─ "Now, you can describe it in plain English, and watch it get built." */
export const Plain: React.FC<SceneProps> = ({ v }) => {
  const f = useCurrentFrame();
  const build = (i: number) => interpolate(f, [v(2.4) + i * 4, v(2.4) + i * 4 + 10], [0, 1], clamp);
  const arrow = interpolate(f, [v(2.1), v(2.6)], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Title pre="Describe it in" accent="plain English" delay={v(1.2)} top={170} />
      <div style={{ ...center, top: 400, gap: 60 }}>
        <Pop delay={v(0)}>
          <Card style={{ width: 640, padding: 34 }}>
            <div style={{ fontFamily: sans, fontSize: 18, color: C.dim, letterSpacing: 3, marginBottom: 16 }}>YOU</div>
            <div style={{ fontFamily: sans, fontSize: 36, lineHeight: 1.4, color: C.cream }}>
              <Type text="Make me a website for my bakery, with a menu and a contact form." start={v(0.3)} dur={S(2.0)} />
            </div>
          </Card>
        </Pop>
        <svg width="90" height="40" viewBox="0 0 90 40" style={{ opacity: arrow }}>
          <path d={`M5 20 H${5 + 70 * arrow}`} stroke={C.pink} strokeWidth="3" strokeLinecap="round" />
          <path d="M68 9 L82 20 L68 31" fill="none" stroke={C.pink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity={arrow > 0.9 ? 1 : 0} />
        </svg>
        <Pop delay={v(2.0)}>
          <Card style={{ width: 560, height: 420, overflow: "hidden" }}>
            <div style={{ height: 40, display: "flex", alignItems: "center", gap: 8, padding: "0 16px", borderBottom: `1px solid ${C.cardBorder}` }}>
              {[0, 1, 2].map((i) => <div key={i} style={{ width: 11, height: 11, borderRadius: 6, background: C.dim }} />)}
              <div style={{ marginLeft: 14, height: 18, flex: 1, borderRadius: 9, background: "rgba(255,255,255,0.05)" }} />
            </div>
            <div style={{ padding: 22, display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ opacity: build(0), fontFamily: serif, fontSize: 40, color: C.cream }}>Rosie's <i style={{ color: C.pink }}>Bakery</i></div>
              <div style={{ display: "flex", gap: 14 }}>
                {[1, 2, 3].map((i) => (
                  <div key={i} style={{ opacity: build(i), transform: `translateY(${(1 - build(i)) * 14}px)`, flex: 1, height: 120, borderRadius: 12, background: "rgba(255,240,230,0.07)", padding: 12 }}>
                    <div style={{ height: 60, borderRadius: 8, background: "rgba(244,143,184,0.18)" }} />
                    <div style={{ marginTop: 10, height: 10, width: "70%", borderRadius: 5, background: C.dim }} />
                  </div>
                ))}
              </div>
              <div style={{ opacity: build(4), display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ height: 34, borderRadius: 8, border: `1.5px solid ${C.cardBorder}` }} />
                <div style={{ display: "flex", gap: 10 }}>
                  <div style={{ flex: 1, height: 34, borderRadius: 8, border: `1.5px solid ${C.cardBorder}` }} />
                  <div style={{ width: 120, height: 34, borderRadius: 8, background: C.pink }} />
                </div>
              </div>
            </div>
          </Card>
        </Pop>
      </div>
    </AbsoluteFill>
  );
};

/* 3 ─ "This is Claude Code. An AI coding agent that lives in your terminal." */
export const Meet: React.FC<SceneProps> = ({ v }) => (
  <AbsoluteFill>
    <Kicker delay={v(1.7)} top={175}>An AI coding agent · in your terminal</Kicker>
    <Title pre="Meet" accent="Claude Code" delay={v(0.4)} top={220} size={120} />
    <div style={{ ...center, top: 480 }}>
      <Pop delay={v(1.4)} y={50}>
        <Terminal width={1200} fontSize={34}>
          <Prompt><Type text="claude" start={v(1.8)} dur={S(0.5)} caret={false} /></Prompt>
          <Pop delay={v(2.6)} y={10}>
            <div style={{ color: C.muted }}>
              <span style={{ color: C.pink }}>✻ </span>Hi! I can read, write and run code in this folder.
            </div>
          </Pop>
          <Pop delay={v(3.3)} y={10}>
            <div style={{ color: C.muted }}><span style={{ color: C.pink }}>&gt; </span><Type text="" start={v(3.3)} dur={1} /></div>
          </Pop>
        </Terminal>
      </Pop>
    </div>
  </AbsoluteFill>
);

/* 4 ─ "It reads your files, writes the code, runs it, and fixes its own mistakes." */
const icons: Record<string, React.ReactNode> = {
  read: <path d="M14 6 h18 l10 10 v26 h-28 z M32 6 v10 h10 M20 24 h16 M20 31 h16 M20 38 h10" />,
  write: <path d="M18 14 L8 28 L18 42 M38 14 L48 28 L38 42 M31 10 L25 46" />,
  run: <path d="M18 10 L44 28 L18 46 Z" />,
  fix: <path d="M10 29 L22 41 L46 15" />,
};
export const Does: React.FC<SceneProps> = ({ v, dur }) => {
  const f = useCurrentFrame();
  const steps = [
    { k: "read", label: "Reads your files", at: 0.2 },
    { k: "write", label: "Writes the code", at: 1.15 },
    { k: "run", label: "Runs it", at: 2.1 },
    { k: "fix", label: "Fixes its mistakes", at: 2.85 },
  ];
  const line = interpolate(f, [v(0.2), v(3.2)], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Title pre="It does the" accent="actual work" delay={v(0)} top={170} />
      <div style={{ position: "absolute", top: 640, left: 330, width: 1260 * line, height: 3, background: `linear-gradient(90deg, ${C.pinkDeep}, ${C.pink})`, borderRadius: 2, opacity: 0.6 }} />
      <div style={{ ...center, top: 480, gap: 40 }}>
        {steps.map((s, i) => {
          const on = interpolate(f, [v(s.at), v(s.at) + 8], [0, 1], clamp);
          return (
            <Pop key={s.k} delay={v(0) + 4 + i * 3}>
              <Card glow={on} style={{ width: 330, height: 320, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30, transform: `translateY(${-14 * on}px)` }}>
                <div style={{ width: 110, height: 110, borderRadius: 30, background: on > 0 ? C.pinkSoft : "rgba(255,255,255,0.04)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="56" height="56" viewBox="0 0 56 56" fill={s.k === "run" ? (on > 0.5 ? C.pink : C.dim) : "none"} stroke={on > 0.5 ? C.pink : C.dim} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">{icons[s.k]}</svg>
                </div>
                <div style={{ fontFamily: sans, fontSize: 18, color: C.dim, letterSpacing: 3 }}>{String(i + 1).padStart(2, "0")}</div>
                <div style={{ fontFamily: sans, fontSize: 30, fontWeight: 500, color: on > 0.5 ? C.cream : C.muted, marginTop: -16 }}>{s.label}</div>
              </Card>
            </Pop>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* 5 ─ "Here's how to start, in three simple steps." */
export const Steps: React.FC<SceneProps> = ({ v }) => (
  <AbsoluteFill>
    <Title pre="Three" accent="simple steps" delay={v(0.6)} top={200} size={110} />
    <div style={{ ...center, top: 470, gap: 44 }}>
      {[["01", "Install"], ["02", "Open"], ["03", "Ask"]].map(([n, t], i) => (
        <Pop key={n} delay={v(1.2) + i * 5} scale>
          <Card style={{ width: 380, height: 300, padding: 40, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 110, color: C.pink, lineHeight: 1 }}>{n}</div>
            <div style={{ fontFamily: sans, fontSize: 40, fontWeight: 500, color: C.cream }}>{t}</div>
          </Card>
        </Pop>
      ))}
    </div>
  </AbsoluteFill>
);

/* 6 ─ "Step one. Install it with one command, and sign in." */
export const Step1: React.FC<SceneProps> = ({ v }) => (
  <AbsoluteFill>
    <Kicker delay={v(0)}>Step 01</Kicker>
    <Title pre="Install it with" accent="one command" delay={v(0.8)} top={200} />
    <div style={{ ...center, top: 410, flexDirection: "column", gap: 30 }}>
      <Pop delay={v(0.3)} y={40}>
        <Terminal width={1300} title="Terminal  ·  macOS / Linux" fontSize={32}>
          <Prompt><Mark at={v(2.0)}><Type text="curl -fsSL https://claude.ai/install.sh | bash" start={v(0.7)} dur={S(1.1)} caret={false} /></Mark></Prompt>
          <Pop delay={v(2.0)} y={8}><div style={{ color: C.green }}>✓ Claude Code installed</div></Pop>
          <Pop delay={v(2.4)} y={8}><Prompt>claude</Prompt></Pop>
          <Pop delay={v(2.7)} y={8}><div style={{ color: C.muted }}>→ Opening your browser to sign in…</div></Pop>
        </Terminal>
      </Pop>
      <Pop delay={v(1.6)}>
        <div style={{ fontFamily: sans, fontSize: 24, color: C.muted }}>
          Needs a paid Claude plan (Pro or higher) · Windows command at <span style={{ color: C.cream }}>code.claude.com/docs</span>
        </div>
      </Pop>
    </div>
  </AbsoluteFill>
);

/* 7 ─ "Step two. Open your project folder, and type, claude." */
export const Step2: React.FC<SceneProps> = ({ v }) => (
  <AbsoluteFill>
    <Kicker delay={v(0)}>Step 02</Kicker>
    <Title pre="Open a folder, type" accent="claude" delay={v(0.7)} top={200} />
    <div style={{ ...center, top: 430 }}>
      <Pop delay={v(0.3)} y={40}>
        <Terminal width={1100} title="Terminal" fontSize={40}>
          <Prompt><Type text="mkdir my-first-app" start={v(0.6)} dur={S(0.6)} caret={false} /></Prompt>
          <Pop delay={v(1.2)} y={6}><Prompt><Type text="cd my-first-app" start={v(1.2)} dur={S(0.5)} caret={false} /></Prompt></Pop>
          <Pop delay={v(2.2)} y={6}>
            <Prompt><Mark at={v(2.9)}><Type text="claude" start={v(2.3)} dur={S(0.4)} caret={false} /></Mark></Prompt>
          </Pop>
        </Terminal>
      </Pop>
    </div>
  </AbsoluteFill>
);

/* 8 ─ "Step three. Just ask. Build me a simple to-do list website." */
export const Step3: React.FC<SceneProps> = ({ v }) => (
  <AbsoluteFill>
    <Kicker delay={v(0)}>Step 03</Kicker>
    <Title pre="Just" accent="ask" delay={v(0.8)} top={195} size={120} />
    <div style={{ ...center, top: 480 }}>
      <Pop delay={v(1.0)} y={40}>
        <Card style={{ width: 1300, padding: "40px 44px", display: "flex", alignItems: "center", gap: 28 }}>
          <span style={{ fontFamily: mono, fontSize: 44, color: C.pink }}>&gt;</span>
          <div style={{ flex: 1, fontFamily: sans, fontSize: 48, color: C.cream }}>
            <Mark at={v(3.4)}><Type text="Build me a simple to-do list website" start={v(1.7)} dur={S(1.6)} caret={false} /></Mark>
          </div>
          <div style={{ width: 76, height: 76, borderRadius: 38, background: C.pink, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="34" height="34" viewBox="0 0 34 34"><path d="M17 27 V8 M8 16 L17 7 L26 16" fill="none" stroke="#2a1820" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </Card>
      </Pop>
    </div>
    <Pop delay={v(3.6)} style={{ ...center, top: 730 }}>
      <div style={{ fontFamily: sans, fontSize: 26, color: C.muted }}>No code. No syntax. Just what you want.</div>
    </Pop>
  </AbsoluteFill>
);

/* 9 ─ "It shows you a plan, and asks before it edits a file or runs a command." */
export const Plan: React.FC<SceneProps> = ({ v }) => {
  const f = useCurrentFrame();
  const items = ["Create index.html", "Add the styles", "Add the to-do logic", "Open it in your browser"];
  return (
    <AbsoluteFill>
      <Title pre="It" accent="asks first" delay={v(1.8)} top={160} />
      <div style={{ ...center, top: 340, gap: 56, alignItems: "flex-start" }}>
        <Pop delay={v(0)}>
          <Card style={{ width: 640, padding: 40 }}>
            <div style={{ fontFamily: sans, fontSize: 20, letterSpacing: 4, color: C.dim, marginBottom: 26 }}>THE PLAN</div>
            {items.map((t, i) => {
              const on = interpolate(f, [v(0.3) + i * 7, v(0.3) + i * 7 + 8], [0, 1], clamp);
              return (
                <div key={t} style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24, opacity: 0.35 + 0.65 * Math.min(1, on * 2) }}>
                  <Check on={on} />
                  <span style={{ fontFamily: sans, fontSize: 32, color: C.cream }}>{t}</span>
                </div>
              );
            })}
          </Card>
        </Pop>
        <Pop delay={v(1.9)} y={40} scale>
          <Card style={{ width: 600, padding: 40 }} glow={0.4}>
            <div style={{ fontFamily: sans, fontSize: 20, letterSpacing: 4, color: C.dim, marginBottom: 20 }}>PERMISSION</div>
            <div style={{ fontFamily: sans, fontSize: 34, color: C.cream, marginBottom: 22 }}>Edit <span style={{ fontFamily: mono, color: C.pink }}>index.html</span>?</div>
            <div style={{ fontFamily: mono, fontSize: 22, lineHeight: 1.6, background: C.term, borderRadius: 12, padding: "16px 20px", marginBottom: 28 }}>
              <div style={{ color: C.green }}>+ &lt;h1&gt;My To-Do List&lt;/h1&gt;</div>
              <div style={{ color: C.green }}>+ &lt;input id="task" /&gt;</div>
              <div style={{ color: C.green }}>+ &lt;button&gt;Add&lt;/button&gt;</div>
            </div>
            <div style={{ display: "flex", gap: 18 }}>
              <div style={{ flex: 1, textAlign: "center", fontFamily: sans, fontSize: 28, fontWeight: 600, padding: "14px 0", borderRadius: 14, background: C.pink, color: "#2a1820", transform: `scale(${1 + 0.05 * Math.sin(Math.max(0, f - v(3.4)) / 4) * (f > v(3.4) ? 1 : 0)})` }}>Yes</div>
              <div style={{ flex: 1, textAlign: "center", fontFamily: sans, fontSize: 28, padding: "14px 0", borderRadius: 14, border: `1.5px solid ${C.cardBorder}`, color: C.muted }}>No</div>
            </div>
          </Card>
        </Pop>
      </div>
    </AbsoluteFill>
  );
};

/* 10 ─ "And the beginner superpower? Ask it why. What does this line do? It explains, as many times as you need." */
const Bubble: React.FC<{ me?: boolean; children: React.ReactNode }> = ({ me, children }) => (
  <div style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start" }}>
    <div style={{
      maxWidth: 640, fontFamily: sans, fontSize: 30, lineHeight: 1.4, padding: "20px 26px", borderRadius: 24,
      borderBottomRightRadius: me ? 6 : 24, borderBottomLeftRadius: me ? 24 : 6,
      background: me ? C.pink : "rgba(255,240,230,0.07)", color: me ? "#2a1820" : C.cream, border: me ? "none" : `1.5px solid ${C.cardBorder}`,
    }}>{children}</div>
  </div>
);
export const Why: React.FC<SceneProps> = ({ v }) => {
  const f = useCurrentFrame();
  const hl = interpolate(f, [v(3.0), v(3.3)], [0, 1], clamp);
  const code = [
    ["const", " li = document.createElement(\"li\");"],
    ["", "li.textContent = input.value;"],
    ["", "list.appendChild(li);"],
    ["", "input.value = \"\";"],
  ];
  return (
    <AbsoluteFill>
      <Kicker delay={v(0)}>The beginner superpower</Kicker>
      <Title pre="Ask it" accent="why" delay={v(1.9)} top={200} size={110} />
      <div style={{ ...center, top: 410, gap: 60, alignItems: "flex-start" }}>
        <Pop delay={v(0.5)}>
          <Terminal width={820} title="app.js" fontSize={26}>
            {code.map(([k, rest], i) => (
              <div key={i} style={{
                margin: "0 -14px", padding: "0 14px", borderRadius: 8,
                background: i === 2 ? `rgba(244,143,184,${0.22 * hl})` : "transparent", boxShadow: i === 2 && hl > 0 ? `inset 3px 0 0 ${C.pink}` : "none",
              }}>
                <span style={{ color: C.dim, marginRight: 22 }}>{i + 1}</span>
                <span style={{ color: C.pink }}>{k}</span>
                <span style={{ color: i === 2 ? C.cream : C.muted }}>{rest}</span>
              </div>
            ))}
          </Terminal>
        </Pop>
        <div style={{ width: 680, display: "flex", flexDirection: "column", gap: 22 }}>
          <Pop delay={v(2.9)}><Bubble me>What does line 3 do?</Bubble></Pop>
          <Pop delay={v(4.3)}>
            <Bubble><Type text="It adds your new to-do to the list, so it shows up on the page." start={v(4.4)} dur={S(1.3)} caret={false} /></Bubble>
          </Pop>
          <Pop delay={v(5.7)}><Bubble me>Explain it like I'm new 🙂</Bubble></Pop>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* 11 ─ "One tip. Start small, and read what it writes. That's how you actually learn." */
export const Tip: React.FC<SceneProps> = ({ v }) => {
  const f = useCurrentFrame();
  const tips = [
    { t: "Start with one tiny project", at: 0.9 },
    { t: "Read what it writes", at: 1.8 },
    { t: "Ask why, every single time", at: 3.2 },
  ];
  return (
    <AbsoluteFill>
      <Kicker delay={v(0)}>One tip</Kicker>
      <Title pre="Start" accent="small" delay={v(0.9)} top={200} size={120} />
      <div style={{ ...center, top: 450, flexDirection: "column", gap: 26 }}>
        {tips.map((x) => {
          const on = interpolate(f, [v(x.at), v(x.at) + 8], [0, 1], clamp);
          return (
            <Pop key={x.t} delay={v(x.at) - 4}>
              <Card style={{ width: 900, padding: "28px 36px", display: "flex", alignItems: "center", gap: 26 }} glow={on * 0.5}>
                <Check on={on} size={44} />
                <span style={{ fontFamily: sans, fontSize: 38, color: C.cream }}>{x.t}</span>
              </Card>
            </Pop>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* 12 ─ "So open a terminal, and build your first thing today." + subscribe card */
export const Cta: React.FC<SceneProps> = ({ v, dur }) => {
  const f = useCurrentFrame();
  const panel = usePop(v(3.5), 22);
  const fadeAll = interpolate(f, [dur - 14, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: fadeAll }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${panel * 260}px)` }}>
        <Title pre="Build your" accent="first thing" delay={v(1.4)} top={330} size={130} />
        <Pop delay={v(2.6)} style={{ ...center, top: 520 }}>
          <span style={{ fontFamily: serif, fontSize: 130, color: C.cream, letterSpacing: -1.5 }}>today.</span>
        </Pop>
        <Pop delay={v(0)} style={{ ...center, top: 760 }}>
          <div style={{ fontFamily: mono, fontSize: 30, color: C.muted }}><span style={{ color: C.pink }}>$ </span>claude<span style={{ display: "inline-block", width: 16, height: 32, background: C.pink, marginLeft: 6, verticalAlign: "middle", opacity: Math.floor(f / 15) % 2 }} /></div>
        </Pop>
      </div>
      {/* Subscribe panel, sliding in from the left like the reference's end card */}
      <div style={{
        position: "absolute", top: 0, bottom: 0, left: 0, width: 620, transform: `translateX(${(panel - 1) * 700}px)`,
        background: "linear-gradient(160deg, #2b211d, #17110f)", clipPath: "polygon(0 0, 100% 0, 82% 100%, 0 100%)",
        padding: "330px 0 0 110px", boxShadow: "20px 0 80px rgba(0,0,0,0.5)",
      }}>
        <div style={{ fontFamily: serif, fontSize: 104, color: C.pink, lineHeight: 1 }}>Subscribe</div>
        <div style={{ fontFamily: sans, fontSize: 32, color: C.cream, marginTop: 18, lineHeight: 1.35 }}>for more<br />beginner guides</div>
        <svg width="170" height="110" viewBox="0 0 170 110" style={{ marginTop: 30 }}>
          <path d="M10 10 C 10 70, 60 90, 140 80" fill="none" stroke={C.cream} strokeWidth="3" strokeLinecap="round" strokeDasharray="200" strokeDashoffset={200 * (1 - panel)} />
          <path d="M125 66 L142 80 L124 94" fill="none" stroke={C.cream} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity={panel > 0.95 ? 1 : 0} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
