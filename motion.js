// La scène du haut suit le pointeur et la réponse proposée s'écrit ; plus bas, les messages de quatre applis se rangent
// dans une seule liste au fil du défilement. Rien ne bouge si l'appareil demande moins d'animations (la liste reste à plat).
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const tilt = document.querySelector(".tilt");
  const hero = document.querySelector(".hero-band");
  if (tilt && hero && matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      tilt.style.setProperty("--tx", (((e.clientX - r.left) / r.width - 0.5) * 16).toFixed(2));
      tilt.style.setProperty("--ty", (((e.clientY - r.top) / r.height - 0.5) * -12).toFixed(2));
    });
    hero.addEventListener("pointerleave", () => { tilt.style.setProperty("--tx", 0); tilt.style.setProperty("--ty", 0); });
  }

  const p = document.querySelector("[data-type]");
  if (p) {
    const text = p.textContent;
    p.textContent = "";
    p.classList.add("typing");
    let i = 0;
    setTimeout(function step() {
      p.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(step, 22 + Math.random() * 40);
      else setTimeout(() => p.classList.remove("typing"), 1200);
    }, 1300);
  }

  // Quatre applis en profondeur -> une seule liste. Chaque message reçoit sa position de départ (--sx…) et d'arrivée (--ex…),
  // le CSS interpole selon --k (0 à 1) que l'on règle ici d'après le défilement.
  const section = document.querySelector(".converge");
  const stage = section?.querySelector(".stage");
  if (!section || !stage) return;
  section.classList.add("live");
  const msgs = [...section.querySelectorAll(".msg")];
  const panels = [...section.querySelectorAll(".panel")];
  const set = (el, vars) => { for (const k in vars) el.style.setProperty(k, typeof vars[k] === "number" ? `${vars[k].toFixed(2)}px` : vars[k]); };
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ease = (t) => t * t * (3 - 2 * t);

  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight;
    const wide = W >= 760;
    const mw = wide ? Math.min(330, W * 0.3) : Math.min(340, W * 0.86);
    section.style.setProperty("--mw", `${mw}px`);
    const cardH = msgs[0].offsetHeight, gap = 6, n = msgs.length;
    const listH = n * (cardH + gap) - gap;
    const es = Math.min(1, (H - 90) / listH);
    const fw = mw * es + 28, fh = listH * es + 76;
    set(section, { "--fw": fw, "--fh": fh, "--es": String(es) });

    const pw = wide ? Math.min(250, W * 0.22) : W * 0.46;
    const ph = wide ? Math.min(H * 0.82, 400) : H * 0.46;
    const lane = (i) => wide
      ? { x: (i - 1.5) * W * 0.25, y: 0, z: [-140, -40, -40, -140][i], r: [26, 9, -9, -26][i] }
      : { x: (i % 2 - 0.5) * W * 0.5, y: (Math.floor(i / 2) - 0.5) * H * 0.5, z: -60, r: [16, -16, 16, -16][i] };
    panels.forEach((el, i) => { const l = lane(i); set(el, { "--pw": pw, "--ph": ph, "--px": l.x, "--py": l.y, "--pz": l.z, "--pr": `${l.r}deg` }); });

    const ss = (pw * 0.88) / mw;
    const perLane = [0, 0, 0, 0];
    msgs.forEach((el) => {
      const i = +el.dataset.lane, j = perLane[i]++, k = +el.dataset.order, l = lane(i);
      set(el, {
        "--sx": l.x, "--sy": l.y - ph / 2 + 64 + j * (cardH * ss + 10) + (cardH * ss) / 2, "--sz": l.z + 30, "--sr": `${l.r}deg`, "--ss": String(ss),
        "--ex": 0, "--ey": (-listH / 2 + k * (cardH + gap) + cardH / 2) * es + 22,
      });
    });
  }

  let queued = false;
  function frame() {
    queued = false;
    const r = section.getBoundingClientRect();
    const total = section.offsetHeight - innerHeight;
    const t = clamp(-r.top / total);
    section.style.setProperty("--p", ease(clamp((t - 0.1) / 0.65)).toFixed(3));
    section.style.setProperty("--done", clamp((t - 0.55) * 4).toFixed(2));
    msgs.forEach((el) => el.style.setProperty("--k", ease(clamp((t - 0.1 - +el.dataset.order * 0.025) / 0.5)).toFixed(3)));
  }
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };

  layout();
  frame();
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { layout(); onScroll(); });
  document.fonts?.ready.then(() => { layout(); frame(); });
})();
