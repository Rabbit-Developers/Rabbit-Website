import Hero from "./rabbit/Hero";
import Noite from "./rabbit/Noite";
import { COELHO } from "./rabbit/logo";
import { TEXTS, type Lang } from "./rabbit/texts";

const lang = document.documentElement.lang.slice(0, 2) as Lang;

export default function App() {
  const t = TEXTS[lang] ?? TEXTS.pt;
  return (
    <>
      <main>
        <div className="topo">
          <Hero t={t} lang={lang} />
        </div>
        <Noite t={t} />
        <section className="sobre" id="sobre">
          <div className="wrap duo">
            <h2>{t.aboutTitle}</h2>
            <div>{t.about.map((p) => <p key={p}>{p}</p>)}</div>
          </div>
        </section>
      </main>
      <footer className="contato" id="contato">
        <div className="wrap">
          <h2>{t.contactTitle}</h2>
          <p>{t.contactText}</p>
          <a className="email" href="mailto:contato.rabbitdevs@gmail.com">contato.rabbitdevs@gmail.com</a>
          <div className="pe">
            <svg viewBox="462 570 410 166" aria-hidden><path d={COELHO} /></svg>
            <a href="https://www.instagram.com/rabbitdevs.app/">Instagram</a>
            <a href="https://github.com/RabbitDevs-App">GitHub</a>
          </div>
        </div>
      </footer>
    </>
  );
}
