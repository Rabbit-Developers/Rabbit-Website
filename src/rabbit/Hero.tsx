/* eslint-disable */
// Adaptado da seção "Errand Hero" da Originkit.

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useMotionValue, useSpring, useTransform } from "framer-motion";

import Mascote, { type Mood } from "./Mascote";
import { COELHO } from "./logo";
import { LANGS, type Chore, type Lang, type Phase, type Texts } from "./texts";

// A soft in-out for the wordmark roll: letters ease off the line and settle onto it.
const ROLL = [0.65, 0, 0.25, 1] as const;
// One spring for every UI transition, so panels, lines and buttons all move with the same feel.
const FLUID = { type: "spring" as const, bounce: 0, duration: 0.8 };
const SOFT = { type: "spring" as const, bounce: 0.12, duration: 0.9 };

const DIAL_FOR = 1100;
const HOLD_FOR = 1900;
const LINE_EVERY = 1500;
// Typing dots show this long before each line lands.
const TYPING_FOR = 450;

const COLORS: Record<Phase, string> = { idle: "#0e0e0c", dialing: "#1636FF", hold: "#FF5A1F", talking: "#7B2FFF", done: "#1f8a4c" };
const MOODS: Record<Phase, Mood> = { idle: "idle", dialing: "listening", hold: "listening", talking: "talking", done: "done" };
const STEPS: Phase[] = ["dialing", "hold", "talking", "done"];

// Demonstração do "Ok Nenu": o nome gigante no fundo conta o que está acontecendo, e o mascote
// acompanha. Nada aqui usa o microfone: são três pedidos que o Nenu entende de verdade.
export default function Hero({ t, lang }: { t: Texts; lang: Lang }) {
  const [chore, setChore] = useState<Chore | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [shown, setShown] = useState(0);
  const [writing, setWriting] = useState(-1);
  const [hopKey, setHopKey] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const timers = useRef<number[]>([]);
  // The first word plays the slower page-load entrance; later words roll at call pace.
  const [rolled, setRolled] = useState(false);

  // The wordmark sits on the back wall: it drifts a little against the cursor, so the mascot reads
  // as standing well in front of it.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 38, damping: 18, mass: 1.2 });
  const sy = useSpring(py, { stiffness: 38, damping: 18, mass: 1.2 });
  const wallX = useTransform(sx, (v) => v * -22);
  const wallY = useTransform(sy, (v) => v * -10);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      px.set(e.clientX / window.innerWidth - 0.5);
      py.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [px, py]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 760px)");
    const sync = () => setNarrow(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  function run(c: Chore) {
    timers.current.forEach(clearTimeout);
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    setChore(c);
    setShown(0);
    setWriting(-1);
    setPhase("dialing");
    setRolled(true);
    setHopKey((k) => k + 1);
    const talk = DIAL_FOR + HOLD_FOR;
    at(DIAL_FOR, () => setPhase("hold"));
    at(talk, () => setPhase("talking"));
    c.lines.forEach((_, i) => {
      const lands = talk + 200 + TYPING_FOR + i * LINE_EVERY;
      at(lands - TYPING_FOR, () => setWriting(i));
      at(lands, () => {
        setShown(i + 1);
        setWriting(-1);
      });
    });
    const end = talk + 550 + TYPING_FOR + (c.lines.length - 1) * LINE_EVERY;
    at(end, () => setPhase("done"));
    at(end + 150, () => setHopKey((k) => k + 1));
  }

  function reset() {
    timers.current.forEach(clearTimeout);
    setPhase("idle");
    setChore(null);
  }

  const busy = phase === "dialing" || phase === "hold" || phase === "talking";
  const onCall = phase !== "idle";
  const tone = COLORS[phase];
  const step = STEPS.indexOf(phase);

  return (
    <MotionConfig reducedMotion="user" transition={FLUID}>
      <div className={`er font-funnel-local-variable font-geist-local-variable`} data-call={onCall}>
        <motion.h1 className="er-word" aria-label="Rabbit Developers" style={{ x: wallX, y: wallY }}>
          {/* Each word is its own layer: the old one rolls up and out while the new one rolls in
              beneath it, letter by letter. Only transforms move, so nothing reflows mid-roll. */}
          <AnimatePresence initial>
            <motion.span
              key={phase}
              className="er-layer"
              style={{ fontSize: `${t.words[phase][1]}vw`, color: COLORS[phase] }}
              initial="below"
              animate="shown"
              exit="above"
            >
              {t.words[phase][0].split("").map((ch, i, all) => (
                <span key={i} className="er-clip" data-space={ch === " " || undefined}>
                  <motion.span
                    variants={{
                      below: { y: "108%" },
                      shown: {
                        y: "0%",
                        transition: { duration: rolled ? 0.85 : 1.3, delay: (rolled ? 0.1 : 0.2) + i * 0.04, ease: ROLL },
                      },
                      above: { y: "-108%", transition: { duration: 0.65, delay: (all.length - 1 - i) * 0.025, ease: ROLL } },
                    }}
                  >
                    {ch === " " ? "\u00A0" : ch}
                  </motion.span>
                </span>
              ))}
            </motion.span>
          </AnimatePresence>
        </motion.h1>

        <div className="er-grain" aria-hidden />

        <div className="er-stage" aria-hidden>
          <Mascote mood={MOODS[phase]} hopKey={hopKey} narrow={narrow} />
        </div>

        <motion.header
          className="er-nav"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SOFT, delay: 0.1 }}
        >
          <nav aria-label={t.menu}>
            <a href="#nenu">Nenu</a>
            <a href="#sobre">{t.navAbout}</a>
            <a href="#contato">{t.navContact}</a>
          </nav>
          <svg className="er-mark" viewBox="462 570 410 166" aria-hidden>
            <path d={COELHO} />
          </svg>
          <nav className="er-nav-end" aria-label={t.langLabel}>
            {LANGS.map((l) => (
              <a key={l.id} href={l.href} hrefLang={l.id} lang={l.id} aria-label={l.name} aria-current={l.id === lang ? "page" : undefined}>
                {l.id}
              </a>
            ))}
          </nav>
        </motion.header>

        <AnimatePresence mode="wait" initial={false}>
          {!onCall ? (
            <motion.p
              key="label"
              className="er-label"
              initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { ...SOFT, delay: 1.5 } }}
              exit={{ opacity: 0, y: -10, filter: "blur(6px)", transition: FLUID }}
            >
              {t.label.map((x) => (
                <span key={x}>{x}</span>
              ))}
            </motion.p>
          ) : (
            chore && (
              <motion.aside
                key="call"
                className="er-call"
                data-phase={phase}
                initial={{ opacity: 0, y: 28, scale: 0.96, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: 18, scale: 0.97, filter: "blur(10px)" }}
                transition={SOFT}
                aria-live="polite"
              >
                <header className="er-ch">
                  <div className="er-status">
                    <span className="er-pulse" style={{ color: tone }}>
                      <motion.i
                        animate={phase === "done" ? { scale: 1, opacity: 0 } : { scale: [1, 2.6], opacity: [0.55, 0] }}
                        transition={phase === "done" ? FLUID : { duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                      />
                      <motion.b animate={{ backgroundColor: tone }} />
                    </span>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={phase}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)", color: tone }}
                        initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                        exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                      >
                        {t.status[phase]}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <span className="er-demo">{t.demo}</span>
                </header>

                <div className="er-who">
                  <p>“{chore.ask}”</p>
                </div>

                {/* One thin progress line across the call's four stages. */}
                <div className="er-track" aria-hidden>
                  <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: (step + 1) / STEPS.length, backgroundColor: tone }} transition={SOFT} />
                </div>

                <motion.div
                  className="er-wave"
                  aria-hidden
                  initial={false}
                  animate={phase === "done" ? { height: 0, opacity: 0, marginTop: 0 } : { height: 26, opacity: 1, marginTop: 18 }}
                  transition={SOFT}
                >
                  {Array.from({ length: 52 }, (_, i) => (
                    <motion.i
                      key={i}
                      initial={{ scaleY: 0.12 }}
                      animate={
                        phase === "hold" || phase === "talking"
                          ? { scaleY: [0.12, 0.3 + ((i * 37) % 70) / 100, 0.18, 0.25 + ((i * 53) % 75) / 100, 0.12], backgroundColor: tone }
                          : { scaleY: 0.12, backgroundColor: "rgba(255,255,255,0.25)" }
                      }
                      transition={
                        phase === "hold" || phase === "talking"
                          ? {
                              scaleY: { duration: phase === "talking" ? 0.85 : 1.8, repeat: Infinity, repeatType: "mirror", delay: (i % 11) * 0.06, ease: "easeInOut" },
                              backgroundColor: FLUID,
                            }
                          : FLUID
                      }
                    />
                  ))}
                </motion.div>

                {/* Live captions: the newest line is large and bright; earlier ones step back, smaller
                    and dimmer, and fall away. Only transforms and opacity animate. */}
                <ol className="er-cap">
                  {(() => {
                    const all = [
                      { key: "dial", who: "note", text: t.heard },
                      ...(phase !== "dialing" ? [{ key: "hold", who: "them", text: chore.ask }] : []),
                      ...chore.lines.slice(0, shown).map((l, i) => ({ key: `l${i}`, who: l.who as string, text: l.text })),
                    ];
                    const recent = all.slice(-3);
                    return recent.map((l, i) => {
                      const age = recent.length - 1 - i + (writing >= 0 ? 1 : 0);
                      return (
                        <motion.li
                          key={l.key}
                          layout="position"
                          data-who={l.who}
                          initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
                          animate={{ opacity: age === 0 ? 1 : age === 1 ? 0.42 : 0.16, y: 0, scale: age === 0 ? 1 : 0.92, filter: "blur(0px)" }}
                          transition={SOFT}
                        >
                          {l.who !== "note" && (
                            <span style={{ color: l.who === "errand" ? tone : undefined }}>{l.who === "errand" ? "Nenu" : t.you}</span>
                          )}
                          {l.text}
                        </motion.li>
                      );
                    });
                  })()}
                  <AnimatePresence>
                    {writing >= 0 && (
                      <motion.li
                        key={`w${writing}`}
                        layout="position"
                        className="er-typing"
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, transition: { duration: 0.1 } }}
                        aria-hidden
                      >
                        <span style={{ color: chore.lines[writing].who === "errand" ? tone : undefined }}>
                          {chore.lines[writing].who === "errand" ? "Nenu" : t.you}
                          <em>
                            {[0, 1, 2].map((d) => (
                              <motion.i
                                key={d}
                                animate={{ opacity: [0.2, 1, 0.2], y: [0, -2, 0] }}
                                transition={{ duration: 0.8, repeat: Infinity, delay: d * 0.14, ease: "easeInOut" }}
                              />
                            ))}
                          </em>
                        </span>
                      </motion.li>
                    )}
                  </AnimatePresence>
                </ol>

                <AnimatePresence>
                  {phase === "done" && (
                    <motion.div
                      className="er-result"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      transition={{ ...SOFT, delay: 0.1 }}
                    >
                      <div className="er-result-in">
                        <motion.span
                          className="er-check"
                          style={{ color: COLORS.done }}
                          initial={{ scale: 0.4, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: "spring", bounce: 0.4, duration: 0.7, delay: 0.25 }}
                        >
                          <svg viewBox="0 0 24 24" aria-hidden>
                            <motion.circle cx="12" cy="12" r="10.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }} />
                            <motion.path d="M7.5 12.4l3 3 6-6.4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.75, ease: "easeOut" }} />
                          </svg>
                        </motion.span>
                        <div>
                          <strong>{chore.result}</strong>
                          <span>{chore.detail}</span>
                        </div>
                      </div>
                      <motion.button className="er-new" onClick={reset} whileTap={{ scale: 0.96 }} transition={SOFT}>
                        {t.again}
                      </motion.button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.aside>
            )
          )}
        </AnimatePresence>

        <motion.div
          className="er-pitch"
          initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ ...SOFT, delay: 1.3 }}
        >
          <h2>{t.pitch}</h2>
          <p className="er-try">{t.tryIt}</p>
          <div className="er-chips">
            {t.chores.map((c) => (
              <button key={c.ask} type="button" aria-pressed={chore === c} disabled={busy} onClick={() => run(c)}>
                {c.ask}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
