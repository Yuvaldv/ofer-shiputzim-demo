/* From the street into your living room. Three full-bleed photos, one continuous dive: the camera pushes into the
   Bat Yam beachfront towers, the scene turns to a night facade of lit windows, the camera dives into one window, and
   that window opens (a growing circle) into a sea-view room at golden hour. Zoom origins are converted from the
   point in the photo to the point on screen, so the dive aims true at any aspect ratio. */
(() => {
  const hero = document.querySelector("[data-hero]");
  const dive = hero && hero.querySelector("[data-dive]");
  if (!dive) return;
  const stage = hero.querySelector(".hero__stage");
  const L = [...dive.querySelectorAll(".dive__l")].map((el) => ({ el, img: el.querySelector("img"), fx: +el.dataset.fx / 100, fy: +el.dataset.fy / 100 }));
  const caps = [...hero.querySelectorAll("[data-caps] li")];
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ramp = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeIn = (t) => t * t * t;
  const IA = 2200 / 1375;
  let W = 0, H = 0, lastCap = -1;

  function focus(l) { // the photo point (fx, fy) in stage pixels, given object-fit: cover
    const ea = W / H;
    const dw = ea > IA ? W : H * IA, dh = ea > IA ? W / IA : H;
    return [(W - dw) / 2 + l.fx * dw, (H - dh) / 2 + l.fy * dh];
  }
  function measure() { W = stage.clientWidth; H = stage.clientHeight; }

  function update(p) {
    if (!W) measure();
    stage.style.setProperty("--p", p.toFixed(4));
    const [a, b, c] = L;
    // 1 · push into the towers
    const z0 = easeIn(ramp(p, 0, 0.36));
    const [ax, ay] = focus(a);
    a.el.style.transformOrigin = `${ax}px ${ay}px`;
    a.el.style.transform = `scale(${(1 + 3.2 * z0).toFixed(4)})`;
    // 2 · the night facade fades in and the dive continues toward one lit window
    const in1 = ease(ramp(p, 0.26, 0.36));
    const z1 = easeIn(ramp(p, 0.3, 0.74));
    const [bx, by] = focus(b);
    b.el.style.opacity = in1.toFixed(3);
    b.el.style.transformOrigin = `${bx}px ${by}px`;
    b.el.style.transform = `scale(${(1.25 + 9 * z1).toFixed(4)})`;
    a.el.style.opacity = (1 - ramp(p, 0.34, 0.38)).toFixed(3);
    // 3 · the window opens into the room
    const open = ease(ramp(p, 0.6, 0.8));
    c.el.style.opacity = open > 0 ? 1 : 0;
    c.el.style.clipPath = `circle(${(open * 125).toFixed(2)}% at ${(bx / W * 100).toFixed(2)}% ${(by / H * 100).toFixed(2)}%)`;
    c.el.style.transform = `scale(${(1.3 - 0.3 * ease(ramp(p, 0.6, 1))).toFixed(4)})`;
    b.el.style.visibility = open >= 1 ? "hidden" : "visible";
    const cap = p < 0.3 ? 0 : p < 0.64 ? 1 : 2;
    if (cap !== lastCap) { lastCap = cap; caps.forEach((li, i) => li.classList.toggle("is-now", i === cap)); }
  }
  window.HERO = { update };
  addEventListener("resize", () => { measure(); update(+stage.style.getPropertyValue("--p") || 0); });
  update(0);
})();
