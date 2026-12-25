import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import Mascote from "./Mascote";
import type { Island, Texts } from "./texts";

type Tab = keyof Island["tabs"];
const TABS: Tab[] = ["music", "weather", "agenda", "timer"];
/** A ilha muda de tamanho conforme o que mostra, como no app. */
const SIZE: Record<Tab, [number, number]> = { music: [560, 128], weather: [500, 116], agenda: [480, 108], timer: [410, 108] };
const SPRING = { type: "spring" as const, bounce: 0.22, duration: 0.7 };

function Content({ tab, i }: { tab: Tab; i: Island }) {
  if (tab === "music")
    return (
      <>
        <div className="capa" />
        <div className="faixa">
          <b>{i.song}</b>
          <span>{i.artist}</span>
          <div className="barra">
            <motion.i initial={{ scaleX: 0.35 }} animate={{ scaleX: 0.6 }} transition={{ duration: 12, ease: "linear" }} />
          </div>
        </div>
        <div className="letra">
          <span>{i.lyrics[0]}</span>
          <strong>{i.lyrics[1]}</strong>
          <span>{i.lyrics[2]}</span>
        </div>
      </>
    );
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
    const id = setTimeout(() => setTab(TABS[(TABS.indexOf(tab) + 1) % TABS.length]), 4200);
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
