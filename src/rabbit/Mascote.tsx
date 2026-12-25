import { useEffect, useRef } from "react";

/**
 * O personagem do ícone do Nenu, redesenhado em Canvas 2D para poder se mexer: os olhos seguem o mouse,
 * ele pisca, pula (ao clicar ou quando `hopKey` muda) e sorri quando `mood` é "done".
 * As coordenadas são as do ícone de 512 px. `night` é a versão do lago, com brilho em vez de sombra.
 */
export type Mood = "idle" | "listening" | "talking" | "done";

type Ctx = CanvasRenderingContext2D;
type Stops = [number, string][];
const TAU = Math.PI * 2;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** Mola amortecida: devolve a velocidade nova. */
const spring = (x: number, v: number, to: number, k: number, damp: number, dt: number) => v + (k * (to - x) - damp * v) * dt;

const linear = (c: Ctx, x0: number, y0: number, x1: number, y1: number, stops: Stops) => {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  return g;
};
const radial = (c: Ctx, x: number, y: number, r0: number, r1: number, stops: Stops) => {
  const g = c.createRadialGradient(x, y, r0, x, y, r1);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  return g;
};
const oval = (c: Ctx, x: number, y: number, rx: number, ry: number, rot = 0) => {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, TAU);
};
/** Mancha redonda e macia, achatada na vertical (sombras). */
const blot = (c: Ctx, x: number, y: number, r: number, flat: number, color: string, alpha: number) => {
  c.save();
  c.translate(x, y);
  c.scale(1, flat);
  c.fillStyle = radial(c, 0, 0, r * 0.2, r, [[0, `rgba(${color},${alpha})`], [0.6, `rgba(${color},${alpha * 0.55})`], [1, `rgba(${color},0)`]]);
  oval(c, 0, 0, r, r);
  c.fill();
  c.restore();
};

const BODY = "M119 250C119 183 172 126 256 126C342 126 399 180 399 250C399 306 340 338 258 338C176 338 119 310 119 250Z";
const SHINE_L = "M158 187C163 163 190 141 222 135C214 149 176 162 158 187Z";
const SHINE_R = "M359 167C381 185 392 212 390 246C386 219 376 191 359 167Z";
const VEINS = ["M118 334Q160 334 200 349Q160 339 118 334Z", "M112 375Q150 350 206 352Q154 357 112 375Z", "M158 409Q180 378 226 367Q190 383 158 409Z", "M398 350Q424 350 447 360Q424 356 398 350Z"];
/** Pontas das pétalas, a partir do miolo. */
const PETALS = [[-65, -48], [29, -71], [92, -33], [98, 41], [32, 78], [-65, 69], [-110, 8]];

function leaf(c: Ctx, night: boolean, air: number) {
  if (night) {
    c.save();
    c.shadowColor = "rgba(48,209,120,.35)";
    c.shadowBlur = 40;
    c.fillStyle = "#1b9042";
    oval(c, 259, 353, 186, 81, 0.02);
    c.fill();
    c.restore();
  }
  c.save();
  oval(c, 259, 353, 189, 84, 0.02);
  c.fillStyle = linear(c, 74, 340, 446, 384, [[0, "#6fe064"], [0.12, "#3fc453"], [0.4, "#27a647"], [0.72, "#138a4c"], [1, "#11806a"]]);
  c.fill();
  c.clip();
  c.fillStyle = linear(c, 0, 380, 0, 438, [[0, "rgba(6,70,40,0)"], [1, "rgba(6,70,40,.45)"]]);
  c.fillRect(60, 270, 400, 180);
  blot(c, 258, 330, 165, 0.26, "4,60,28", 0.75 - air * 0.45);
  c.fillStyle = "rgba(8,88,38,.75)";
  VEINS.forEach((v) => c.fill(new Path2D(v)));
  // borda acesa, mais forte à esquerda
  const rim = linear(c, 70, 0, 448, 0, [[0, "#e2ffad"], [0.2, "#7ee56a"], [0.5, "rgba(60,190,90,.25)"], [1, "#2fc093"]]);
  c.strokeStyle = rim;
  for (const [width, alpha] of [[12, 0.22], [6, 0.35], [2.4, 0.9]]) {
    c.globalAlpha = alpha;
    c.lineWidth = width;
    oval(c, 259, 353, 189, 84, 0.02);
    c.stroke();
  }
  c.restore();
}

function daisy(c: Ctx, sway: number) {
  blot(c, 306, 352, 118, 0.62, "3,50,26", 0.42);
  c.save();
  c.translate(307, 336);
  c.rotate(sway);
  for (const [px, py] of PETALS) {
    const len = Math.hypot(px, py);
    c.save();
    c.rotate(Math.atan2(py, px));
    c.beginPath();
    c.moveTo(4, 0);
    c.bezierCurveTo(len * 0.3, -21, len * 0.55, -26, len * 0.76, -23);
    c.bezierCurveTo(len * 1.08, -18, len * 1.08, 18, len * 0.76, 23);
    c.bezierCurveTo(len * 0.55, 26, len * 0.3, 21, 4, 0);
    c.closePath();
    c.fillStyle = linear(c, 14, 0, len, 0, [[0, "#ffc88a"], [0.32, "#f6e9d8"], [0.6, "#f1f1ed"], [1, "#fbfbf9"]]);
    c.fill();
    c.strokeStyle = "rgba(255,255,255,.95)";
    c.lineWidth = 1.3;
    c.stroke();
    c.strokeStyle = "rgba(90,120,105,.28)";
    c.lineWidth = 0.6;
    c.stroke();
    c.restore();
  }
  c.fillStyle = "#e07f00";
  oval(c, 0, 1.5, 28.5, 21);
  c.fill();
  c.fillStyle = linear(c, 0, -20, 0, 20, [[0, "#ffc928"], [0.55, "#ffae0c"], [1, "#f38f00"]]);
  oval(c, 0, -1, 28, 19.5);
  c.fill();
  c.fillStyle = "rgba(255,240,170,.55)";
  oval(c, -7, -10, 12, 4.5, -0.25);
  c.fill();
  c.restore();
}

function hat(c: Ctx, lift: number, tilt: number) {
  c.save();
  c.translate(302, 134 - lift);
  c.rotate(0.25 + tilt);
  // aba
  c.fillStyle = "#4d8a86";
  oval(c, 0, 2.5, 71, 21.5);
  c.fill();
  c.fillStyle = linear(c, -70, 0, 70, 0, [[0, "#33505a"], [0.2, "#121a27"], [0.75, "#0a0f1a"], [1, "#223642"]]);
  oval(c, 0, 0, 70.5, 20.5);
  c.fill();
  // copa
  const crown = new Path2D("M-37 -3L-38 -56C-38 -69 38 -69 38 -56L37 -3C37 9 -37 9 -37 -3Z");
  c.fillStyle = linear(c, -38, 0, 38, 0, [[0, "#4a5468"], [0.12, "#22283a"], [0.5, "#141828"], [0.86, "#0b0f1b"], [1, "#2d4654"]]);
  c.fill(crown);
  c.save();
  c.clip(crown);
  c.fillStyle = linear(c, -38, 0, 38, 0, [[0, "#ff4767"], [0.3, "#f02a4d"], [1, "#c9173a"]]);
  c.fill(new Path2D("M-40 -19C-37 -8 37 -8 40 -19L40 -3C37 9 -37 9 -40 -3Z"));
  c.restore();
  c.fillStyle = linear(c, 0, -67, 0, -47, [[0, "#454e63"], [1, "#1c2233"]]);
  oval(c, 0, -57, 37.5, 9.5);
  c.fill();
  c.restore();
}

function eyes(c: Ctx, lookX: number, lookY: number, open: number, smile: number) {
  const x = 260 + lookX * 34;
  const y = 229 + (lookY > 0 ? lookY * 15 : lookY * 24);
  // luz dos olhos no corpo
  c.fillStyle = radial(c, x, y, 6, 92, [[0, "rgba(214,255,238,.75)"], [0.5, "rgba(190,245,222,.32)"], [1, "rgba(190,245,222,0)"]]);
  c.fillRect(110, 120, 300, 225);
  for (const side of [-1, 1]) {
    c.save();
    // o olho do lado para onde ele olha fica um pouco mais estreito, como numa esfera
    c.translate(x + side * 32 - lookX * side * 2.5, y);
    c.scale(1 - Math.max(0, side * lookX) * 0.16, 1);
    if (smile > 0.45) {
      const s = (smile - 0.45) / 0.55;
      const arc = () => {
        c.beginPath();
        c.arc(0, 10, 13 + s * 6, Math.PI * 1.1, Math.PI * 1.9);
        c.stroke();
      };
      c.lineCap = "round";
      c.strokeStyle = "rgba(58,140,116,.55)";
      c.lineWidth = 17;
      arc();
      c.strokeStyle = "#fff";
      c.lineWidth = 11;
      arc();
    } else {
      const half = Math.max(4, 34 * open * (1 - smile * 0.6));
      const pill = (grow: number) => {
        c.beginPath();
        c.roundRect(-16.8 - grow, -half - grow, 33.6 + grow * 2, half * 2 + grow * 2, 16.8 + grow);
        c.fill();
      };
      c.fillStyle = "rgba(58,140,116,.5)";
      pill(4);
      c.fillStyle = "#fff";
      pill(0);
    }
    c.restore();
  }
}

function body(c: Ctx, night: boolean, lookX: number, lookY: number, open: number, smile: number) {
  const shape = new Path2D(BODY);
  c.save();
  if (night) {
    c.shadowColor = "rgba(70,235,150,.6)";
    c.shadowBlur = 46;
  }
  c.fillStyle = linear(c, 119, 260, 399, 215, [[0, "#86dca2"], [0.18, "#78c297"], [0.5, "#86c6ab"], [0.8, "#558f81"], [1, "#4f9c91"]]);
  c.fill(shape);
  c.restore();

  c.save();
  c.clip(shape);
  c.fillStyle = radial(c, 262, 214, 10, 120, [[0, "rgba(178,232,212,.85)"], [0.6, "rgba(160,220,196,.3)"], [1, "rgba(160,220,196,0)"]]);
  c.fillRect(110, 120, 300, 225);
  c.fillStyle = linear(c, 0, 255, 0, 338, [[0, "rgba(70,160,115,0)"], [0.6, "rgba(70,160,115,.35)"], [1, "rgba(150,240,185,.7)"]]);
  c.fillRect(110, 250, 300, 95);
  eyes(c, lookX, lookY, open, smile);
  // borda de vidro
  c.strokeStyle = linear(c, 119, 0, 399, 0, [[0, "#c9ffd9"], [0.35, "#b4f5cf"], [0.7, "#8fe6d2"], [1, "#63dcc8"]]);
  for (const [width, alpha] of [[34, 0.14], [20, 0.2], [9, 0.36], [3.5, 0.9]]) {
    c.globalAlpha = alpha;
    c.lineWidth = width;
    c.stroke(shape);
  }
  c.globalAlpha = 1;
  // reflexos
  c.fillStyle = "rgba(255,255,255,.95)";
  c.fill(new Path2D(SHINE_L));
  c.fillStyle = "rgba(225,255,248,.6)";
  c.fill(new Path2D(SHINE_R));
  // sombra da cartola
  c.translate(300, 146);
  c.rotate(0.25);
  blot(c, 0, 0, 82, 0.34, "18,60,56", 0.6);
  c.restore();
}

interface Props {
  mood?: Mood;
  hopKey?: number;
  narrow?: boolean;
  night?: boolean;
}

export default function Mascote({ mood = "idle", hopKey = 0, narrow = false, night = false }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ mood, narrow, hop: 0 });
  useEffect(() => {
    live.current.mood = mood;
    live.current.narrow = narrow;
  }, [mood, narrow]);
  useEffect(() => {
    if (hopKey) live.current.hop++;
  }, [hopKey]);

  useEffect(() => {
    const canvas = ref.current!;
    const c = canvas.getContext("2d");
    if (!c) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0, h = 0, dpr = 1, raf = 0, last = 0, time = 0, seen = true;
    let mouseX = NaN, mouseY = NaN;
    let up = night || still.matches ? 0 : 420, upv = 0; // altura do pulo (no topo da página ele cai de cima)
    let squash = 0, sv = 0, lift = 0, lv = 0; // `lift`: a cartola salta quando ele pousa
    let lookX = 0, lookY = 0, sway = 0, wv = 0, smile = 0;
    let blinkAt = 2.4, hops = live.current.hop;

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    };

    const frame = (now: number) => {
      raf = seen && !document.hidden ? requestAnimationFrame(frame) : 0;
      const dt = Math.min(0.032, (now - (last || now)) / 1000);
      last = now;
      time += dt;
      const { mood, narrow } = live.current;
      const calm = still.matches;

      // tamanho e lugar: `k` é pixels por unidade do ícone; (259, 437) é a base da folha
      const k = night ? w / 440 : narrow ? Math.min(w * 0.0019, h * 0.00088) : Math.min(h * 0.00131, w * 0.00083);
      const baseX = w * (night || narrow ? 0.5 : 0.475);
      const baseY = night ? h - w * 0.09 : h * (narrow ? 0.63 : 0.79);

      if (hops !== live.current.hop) {
        hops = live.current.hop;
        if (!calm && up < 6) {
          upv = 400;
          sv -= 2.4;
        }
      }
      if (up > 0 || upv > 0) {
        upv -= 1450 * dt;
        up += upv * dt;
        if (up <= 0) {
          up = 0;
          const hit = clamp(-upv / 180, 0, 3.4);
          sv += hit; // amassa ao pousar
          lv += hit * 55;
          wv += hit * 0.35;
          upv = -upv > 520 ? -upv * 0.28 : 0;
        }
      }
      sv = spring(squash, sv, 0, 170, 11, dt);
      squash = clamp(squash + sv * dt, -0.2, 0.22);
      lv -= 900 * dt;
      lift += lv * dt;
      if (lift <= 0) {
        lift = 0;
        lv = 0;
      }

      const reading = (mood === "listening" || mood === "talking") && !narrow;
      const mx = Number.isNaN(mouseX) ? 0 : (mouseX - baseX) / (window.innerWidth * 0.36);
      const my = Number.isNaN(mouseY) ? 0 : (mouseY - (baseY - 208 * k - up * k)) / (window.innerHeight * 0.42);
      const ease = 1 - Math.exp(-dt * 8);
      lookX += ((reading ? -0.8 : clamp(mx, -1, 1)) - lookX) * ease;
      lookY += ((reading ? 0.5 : clamp(my, -1, 1)) - lookY) * ease;
      smile += ((mood === "done" ? 1 : 0) - smile) * (1 - Math.exp(-dt * 9));
      wv = spring(sway, wv, lookX * 0.03, 60, 5, dt);
      sway = clamp(sway + wv * dt, -0.3, 0.3);

      if (time > blinkAt + 0.17) blinkAt = time + 2 + Math.random() * 3.2;
      const open = time > blinkAt ? Math.abs(Math.cos(((time - blinkAt) / 0.17) * Math.PI)) : 1;
      const breathe = calm ? 0 : Math.sin(time * 1.9) * 0.012;
      const talk = calm || mood !== "talking" ? 0 : Math.sin(time * 15) * 0.014 + Math.sin(time * 9.3) * 0.014;
      const sq = squash - breathe - talk;
      const air = clamp(up / 90, 0, 1);

      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      c.translate(baseX, baseY);
      c.scale(k, k);
      c.translate(-259, -437);
      if (!night) blot(c, 259, 426, 222, 0.15, "40,38,32", 0.62);

      // a folha afunda um pouco quando ele pousa
      c.save();
      c.translate(259, 437);
      c.rotate(lookX * 0.006);
      c.scale(1 + squash * 0.1, 1 - Math.max(0, squash) * 0.35);
      c.translate(-259, -437);
      leaf(c, night, air);
      c.restore();

      c.save();
      c.translate(258, 338 - up);
      c.rotate(lookX * 0.025);
      c.scale(1 + sq * 0.7, 1 - sq);
      c.translate(-258, -338);
      body(c, night, lookX, lookY, open, smile);
      hat(c, lift, lookX * 0.03 + sway * 0.5);
      c.restore();

      daisy(c, sway * 0.6 + (calm ? 0 : Math.sin(time * 1.1) * 0.015));
    };
    const wake = () => {
      if (!raf && seen && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    const move = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      mouseX = e.clientX - b.left;
      mouseY = e.clientY - b.top;
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    // fora da tela ou em outra aba, não gasta nada
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      wake();
    });
    io.observe(canvas);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    document.addEventListener("visibilitychange", wake);
    wake();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [night]);

  return <canvas ref={ref} onPointerDown={() => live.current.hop++} />;
}
