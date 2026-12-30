// PROPOSTA: la cova s'obre a mesura que es baixa.
{
  const section = document.getElementById("caveSection");
  const stage = section.querySelector(".cave-stage");
  const hole = document.getElementById("caveHolePath");
  const photo = document.getElementById("cavePhoto");
  const shade = document.getElementById("caveShade");
  const rings = [...section.querySelectorAll(".cave-ring")]; // de dins a fora
  const [refugi, portal, guardiana] = section.querySelectorAll(".cave-words span");
  const label = section.querySelector(".cave-label");
  const text = section.querySelector(".cave-description");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Centre del forat i del símbol, en unitats del dibuix (1000 x 991)
  const HX = 404, HY = 470, OFFX = 96, OFFY = 25;
  const ramp = (v, a, b) => Math.min(Math.max((v - a) / (b - a), 0), 1);

  section.classList.toggle("is-static", still);

  function draw() {
    const w = stage.clientWidth, h = stage.clientHeight;
    const box = section.getBoundingClientRect();
    const p = still ? 0 : ramp(-box.top, 0, box.height - h);
    const t = ramp(p, 0.06, 0.78);
    const q = t * t * (3 - 2 * t);

    const wide = w > 1000;
    const s0 = (wide ? Math.min(w * 0.46, h * 0.76) : Math.min(w * 0.86, h * 0.52)) / 1000;
    const s1 = Math.hypot(w, h) / 2 / 66;
    const s = s0 * Math.pow(s1 / s0, q);

    const x0 = w * (wide ? 0.72 : 0.5) - OFFX * s0;
    const y0 = h * (wide ? 0.53 : 0.63) - OFFY * s0;
    const move = ramp(q, 0, 0.55);
    const x = x0 + (w / 2 - x0) * move;
    const y = y0 + (h / 2 - y0) * move;
    const at = (k) => `translate(${x} ${y}) scale(${k}) translate(${-HX} ${-HY})`;

    hole.setAttribute("transform", at(s));
    rings.forEach((ring, i) => ring.setAttribute("transform", at(s * (1 + 0.16 * i * q))));

    // La foto comença encaixada al forat i acaba a pantalla completa
    const g = ramp(q, 0, 0.8);
    // Sempre ha de cobrir la part visible del forat
    const pw = Math.max(230 * s0 + (w - 230 * s0) * g, Math.min(210 * s, w + 2 * Math.abs(x - w / 2)));
    const ph = Math.max(210 * s0 + (h - 210 * s0) * g, Math.min(230 * s, h + 2 * Math.abs(y - h / 2)));
    photo.setAttribute("width", pw);
    photo.setAttribute("height", ph);
    photo.setAttribute("x", x - pw / 2);
    photo.setAttribute("y", y - ph / 2);
    shade.style.opacity = 0.42 * ramp(q, 0.45, 0.85);

    if (still) return;
    refugi.style.opacity = label.style.opacity = 1 - ramp(q, 0.03, 0.16);
    const fits = portal.offsetWidth * 1.12 / 150; // escala en què la paraula cap dins del forat
    const qFit = Math.log(fits / s0) / Math.log(s1 / s0);
    portal.style.opacity = ramp(q, qFit, qFit + 0.06) * (1 - ramp(q, 0.93, 0.975));
    guardiana.style.opacity = ramp(p, 0.71, 0.78);
    text.style.opacity = ramp(p, 0.82, 0.9);
  }

  let queued = false;
  const ask = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; draw(); });
  };
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  document.fonts?.ready.then(ask);
  draw();
}
