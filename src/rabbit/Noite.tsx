import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import Mascote from "./Mascote";
import type { Island, Texts } from "./texts";

type Tab = keyof Island["tabs"];
const TABS: Tab[] = ["music", "weather", "agenda", "timer"];
/** A ilha muda de tamanho conforme o que mostra, como no app. */
const SIZE: Record<Tab, [number, number]> = { music: [560, 128], weather: [500, 116], agenda: [480, 108], timer: [410, 108] };
const SPRING = { type: "spring" as const, bounce: 0.22, duration: 0.7 };

/** Tempo de cada verso; a ilha fica na música até a letra quase acabar. */
const VERSE = 2300;
const STAY: Record<Tab, number> = { music: VERSE * 4.6, weather: 4200, agenda: 4200, timer: 4200 };

/** A música tocando: a letra rola verso a verso, a barra anda e a capa se mexe. */
function Music({ i }: { i: Island }) {
  const calm = useReducedMotion();
  const [verse, setVerse] = useState(1);
  useEffect(() => {
    if (calm) return;
    const id = setInterval(() => setVerse((v) => (v + 1) % i.lyrics.length), VERSE);
    return () => clearInterval(id);
  }, [calm, i.lyrics.length]);
  return (
    <>
      {/* tudo em SVG: o modo escuro forçado do navegador inverteria fundos feitos em CSS */}
      <svg className="capa" viewBox="0 0 78 78">
        <defs>
          <linearGradient id="ceu" x2=".2" y2="1">
            <stop stopColor="#2f348c" />
            <stop offset=".52" stopColor="#7d5fc4" />
            <stop offset="1" stopColor="#ea94b2" />
          </linearGradient>
        </defs>
        <path fill="url(#ceu)" d="M0 0h78v78H0z" />
        <path className="estrelas" stroke="#fff" strokeWidth="2" strokeLinecap="round" d="M14 16h0M30 27h0M38 9h0M70 34h0" />
        <g className="lua">
          {[19, 16, 13].map((r) => (
            <circle key={r} cx="55" cy="24" r={r} fill="#ffe9b0" opacity=".13" />
          ))}
          <circle cx="55" cy="24" r="10" fill="#ffe9b0" />
        </g>
        <ellipse className="morro" cx="20" cy="80" rx="43" ry="24" fill="#4a3a8f" />
        <ellipse className="morro perto" cx="63" cy="87" rx="43" ry="24" fill="#2c2466" />
      </svg>
      <div className="faixa">
        <b>{i.song}</b>
        <div className="artista">
          <span>{i.artist}</span>
          <svg className="eq" viewBox="0 0 20 13">
            {[1.5, 7, 12.5, 18].map((x) => (
              <path key={x} d={`M${x} 13V0`} />
            ))}
          </svg>
        </div>
        <svg className="barra" viewBox="0 0 100 4" preserveAspectRatio="none">
          <path fill="#2c2c30" d="M0 0h100v4H0z" />
          <path
            className="tocado"
            fill="#fff"
            d="M0 0h100v4H0z"
            style={{ transform: `scaleX(${(verse + 1) / i.lyrics.length})`, transitionDuration: verse && !calm ? `${VERSE}ms` : "0.4s" }}
          />
        </svg>
      </div>
      <div className="letra">
        <div style={{ transform: `translateY(calc(var(--verso) * (var(--meio) - ${verse})))` }}>
          {i.lyrics.map((line, n) => (
            <p key={line} data-on={n === verse || undefined}>
              {line}
            </p>
          ))}
        </div>
      </div>
    </>
  );
}

function Content({ tab, i }: { tab: Tab; i: Island }) {
  if (tab === "music") return <Music i={i} />;
  if (tab === "weather")
    return (
      <>
        <div className="graus">24°</div>
        <div>
          <b>{i.sky}</b>
          <span>{i.range}</span>
        </div>
        <div className="dias">
          {i.days.map(([day, icon, max]) => (
            <span key={day}>
              {day}
              <em>{icon}</em>
              {max}°
            </span>
          ))}
        </div>
      </>
    );
  if (tab === "agenda")
    return (
      <>
        <div className="fio" />
        <div>
          <span>{i.soon}</span>
          <b>{i.event}</b>
          <span>{i.when}</span>
        </div>
        <span className="entrar">{i.join}</span>
      </>
    );
  return (
    <>
      <svg className="anel" viewBox="0 0 66 66">
        <circle cx="33" cy="33" r="28" stroke="#2c2c30" />
        <motion.circle cx="33" cy="33" r="28" stroke="#ff9f0a" initial={{ pathLength: 0 }} animate={{ pathLength: 0.73 }} transition={{ duration: 0.9, ease: "easeOut" }} />
      </svg>
      <div>
        <b>{i.focus}</b>
        <span>{i.round}</span>
      </div>
      <div className="conta">18:24</div>
    </>
  );
}

export default function Noite({ t }: { t: Texts }) {
  const [tab, setTab] = useState<Tab>("music");
  // passa sozinha pelas funções até a pessoa escolher uma
  const [auto, setAuto] = useState(true);
  const [hops, setHops] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { amount: 0.3 });
  const calm = useReducedMotion();
  useEffect(() => {
    if (!auto || !seen || calm) return;
    const id = setTimeout(() => setTab(TABS[(TABS.indexOf(tab) + 1) % TABS.length]), STAY[tab]);
    return () => clearTimeout(id);
  }, [auto, seen, calm, tab]);

  const [width, height] = SIZE[tab];
  return (
    <section className="nenu" id="nenu" ref={ref}>
      <motion.div className="ilha" role="img" aria-label={t.island.aria} initial={false} animate={{ width, height }} transition={calm ? { duration: 0 } : SPRING}>
        <AnimatePresence initial={false}>
          <motion.div
            key={tab}
            className="ilha-in"
            initial={{ opacity: 0, filter: "blur(6px)" }}
            animate={{ opacity: 1, filter: "blur(0px)", transition: { delay: 0.16, duration: 0.3 } }}
            exit={{ opacity: 0, filter: "blur(6px)", transition: { duration: 0.14 } }}
          >
            <Content tab={tab} i={t.island} />
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <div className="wrap duo">
        <div>
          <h2>{t.nenuTitle}</h2>
          <p>{t.nenuText}</p>
          <div className="abas">
            {TABS.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={tab === k}
                onClick={() => {
                  setAuto(false);
                  setTab(k);
                  setHops((n) => n + 1);
                }}
              >
                {t.island.tabs[k]}
              </button>
            ))}
          </div>
          <a className="conhecer" href={t.nenuUrl}>{t.nenuButton}</a>
          <small>{t.nenuNote}</small>
        </div>
        <div className="lago" aria-hidden>
          <i className="onda" />
          <i className="onda" />
          <Mascote night hopKey={hops} />
        </div>
      </div>
    </section>
  );
}
