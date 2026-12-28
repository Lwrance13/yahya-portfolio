(() => {
  const root = document.documentElement;
  const body = document.body;
  const loader = document.querySelector(".loader");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  setupMenu();
  setupLightbox();

  // Without GSAP or with reduced motion, show the final state with no animation.
  if (!hasGsap || reduced) {
    root.classList.add("reduced");
    loader?.remove();
    $$("[data-count]").forEach((el) => (el.textContent = el.dataset.count + (el.dataset.suffix || "")));
    $$(".steps li").forEach((li) => li.classList.add("is-active"));
    setupAnchors(null);
    setupHeader(null);
    setupFilters(false);
    setupLanyard(false);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  body.classList.add("is-loading");

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (typeof window.Lenis !== "undefined") {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    window.__lenis = lenis;
  }
  setupAnchors(lenis);
  setupHeader(lenis);

  /* ---------- Split text ---------- */
  function split(el) {
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.append(document.createTextNode(" "));
            const w = document.createElement("span");
            w.className = "word";
            w.setAttribute("aria-hidden", "true");
            [...part].forEach((c) => {
              const s = document.createElement("span");
              s.className = "char";
              s.textContent = c;
              w.append(s);
            });
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") {
          walk(n);
        }
      });
    };
    walk(el);
    return $$(".char", el);
  }

  function splitWords(el) {
    el.innerHTML = el.textContent
      .trim()
      .split(/\s+/)
      .map((w) => `<span class="w">${w}</span>`)
      .join(" ");
    return $$(".w", el);
  }

  /* ---------- Hero initial state ---------- */
  const heroLetters = $$(".hero__word span");
  const photo = $(".hero__photo picture");
  gsap.set(heroLetters, { yPercent: 115 });
  gsap.set(photo, { yPercent: 35, scale: 1.08, autoAlpha: 0, transformOrigin: "50% 100%" });
  gsap.set(".hero__glow", { autoAlpha: 0, scale: 0.6 });
  gsap.set(".hero__hello", { clipPath: "inset(0 100% 0 0)" });
  gsap.set(".hero__name .line > span", { yPercent: 110 });
  gsap.set([".hero__role", ".hero__desc", ".hero__loc"], { autoAlpha: 0, y: 24 });
  gsap.set(".hero__tag", { autoAlpha: 0, x: 40 });
  gsap.set(".hero__stats li", { autoAlpha: 0, x: 50 });
  gsap.set(".header", { yPercent: -100, autoAlpha: 0 });
  gsap.set(".hero__scroll", { autoAlpha: 0 });

  function heroIntro() {
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.to(heroLetters, { yPercent: 0, duration: 1.6, stagger: { each: 0.06, from: "center" } })
      .to(".hero__glow", { autoAlpha: 1, scale: 1, duration: 2 }, 0.1)
      .to(photo, { yPercent: 0, scale: 1, autoAlpha: 1, duration: 1.8 }, 0.25)
      .to(".hero__hello", { clipPath: "inset(0 0% 0 0)", duration: 1.4, ease: "power3.inOut" }, 0.5)
      .to(".hero__name .line > span", { yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.65)
      .to([".hero__role", ".hero__desc", ".hero__loc"], { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.1 }, 0.95)
      .to(".header", { yPercent: 0, autoAlpha: 1, duration: 1.2 }, 0.8)
      .to(".hero__tag", { autoAlpha: 1, x: 0, duration: 1.2 }, 1)
      .to(".hero__stats li", { autoAlpha: 1, x: 0, duration: 1.1, stagger: 0.12 }, 1.1)
      .add(countUp, 1.2)
      .to(".hero__scroll", { autoAlpha: 1, duration: 1 }, 1.5);
    return tl;
  }

  function countUp() {
    $$("[data-count]").forEach((el) => {
      const o = { v: 0 };
      gsap.to(o, {
        v: +el.dataset.count,
        duration: 2,
        ease: "power3.out",
        onUpdate: () => (el.textContent = Math.round(o.v) + (el.dataset.suffix || "")),
      });
    });
  }

  /* ---------- Preloader ---------- */
  const num = $(".loader__num");
  const counter = { v: 0 };
  const intro = gsap.timeline({ paused: true });
  intro
    .to(counter, { v: 100, duration: 2.2, ease: "power2.inOut", onUpdate: () => (num.textContent = Math.round(counter.v)) }, 0)
    .to(".loader__bar span", { scaleX: 1, duration: 2.2, ease: "power2.inOut" }, 0)
    .to(".loader__count", { yPercent: -10, autoAlpha: 0, duration: 0.5, ease: "power2.in" })
    .to(".loader__curtain--red", { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, "-=0.2")
    .to(".loader__curtain--dark", { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, "-=0.7")
    .set([".loader__top", ".loader__bar", ".loader__grid", ".loader__curtain--red"], { autoAlpha: 0 })
    .set(loader, { backgroundColor: "transparent" })
    .to(".loader__curtain--dark", { yPercent: -200, duration: 1.1, ease: "power4.inOut" })
    .add(heroIntro(), "-=0.75")
    .add(() => {
      loader.remove();
      body.classList.remove("is-loading");
      lenis?.start();
      ScrollTrigger.refresh();
    }, "-=1.6");

  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 2500))]).then(() => intro.play());

  /* ---------- Hero: mouse parallax + scroll ---------- */
  if (finePointer) {
    const hero = $(".hero");
    const wx = gsap.quickTo(".hero__word", "x", { duration: 1.2, ease: "power3" });
    const wy = gsap.quickTo(".hero__word", "y", { duration: 1.2, ease: "power3" });
    const px = gsap.quickTo(photo, "x", { duration: 1.4, ease: "power3" });
    const gx = gsap.quickTo(".hero__glow", "x", { duration: 2, ease: "power3" });
    hero.addEventListener("mousemove", (e) => {
      const rx = e.clientX / innerWidth - 0.5;
      const ry = e.clientY / innerHeight - 0.5;
      wx(rx * -36);
      wy(ry * -18);
      px(rx * 18);
      gx(rx * 80);
    });
  }

  const mm = gsap.matchMedia();
  mm.add("(min-width: 1181px), (min-width: 821px) and (min-aspect-ratio: 4/5)", () => {
    const tl = gsap.timeline({
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
    });
    tl.to(".hero__word", { yPercent: 35, ease: "none" }, 0)
      .to(photo, { y: 120, ease: "none" }, 0)
      .to(".hero__left", { y: -80, autoAlpha: 0, ease: "none" }, 0)
      .to(".hero__right", { y: -120, autoAlpha: 0, ease: "none" }, 0);
  });

  /* ---------- Marquees ---------- */
  const marquee = gsap.to(".marquee__track", { xPercent: -50, repeat: -1, duration: 26, ease: "none" });
  const footerLoop = gsap.fromTo(".footer__track", { xPercent: -50 }, { xPercent: 0, repeat: -1, duration: 30, ease: "none" });
  const skew = gsap.quickTo(".marquee__track", "skewX", { duration: 0.5, ease: "power3" });
  ScrollTrigger.create({
    onUpdate(self) {
      const v = self.getVelocity();
      const speed = 1 + Math.min(Math.abs(v) / 400, 5);
      gsap.to([marquee, footerLoop], { timeScale: speed, duration: 0.2, overwrite: true });
      gsap.to([marquee, footerLoop], { timeScale: 1, duration: 1.2, delay: 0.2, overwrite: false });
      skew(gsap.utils.clamp(-12, 12, v / -150));
    },
  });
  ScrollTrigger.addEventListener("scrollEnd", () => skew(0));

  /* ---------- Progress bar ---------- */
  gsap.to(".progress span", {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
  });

  /* ---------- Section titles ---------- */
  $$("[data-split]").forEach((el) => {
    const chars = split(el);
    gsap.from(chars, {
      yPercent: 120,
      rotate: 8,
      duration: 1.1,
      ease: "expo.out",
      stagger: 0.025,
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
  });
  $$(".sec-head__line").forEach((el) =>
    gsap.from(el, { scaleX: 0, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%" } })
  );
  gsap.from(".sec-head__link", { autoAlpha: 0, x: 30, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".sec-head", start: "top 88%" } });

  /* ---------- Project cards ---------- */
  const cards = $$(".card");
  gsap.set(cards.map((c) => $(".card__media", c)), { clipPath: "inset(100% 0% 0% 0%)" });
  gsap.set(cards.map((c) => $(".card__info", c)), { autoAlpha: 0, y: 30 });
  ScrollTrigger.batch(cards, {
    start: "top 88%",
    once: true,
    onEnter: (batch) => {
      batch.forEach((card, i) => {
        const media = $(".card__media", card);
        const pic = $("picture", media);
        const d = i * 0.14;
        gsap.to(media, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut", delay: d });
        if (pic) gsap.from(pic, { scale: 1.35, duration: 1.8, ease: "expo.out", delay: d + 0.2 });
        gsap.to($(".card__info", card), { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", delay: d + 0.5 });
      });
    },
  });

  if (finePointer) {
    cards.forEach((card) => {
      const media = $(".card__media", card);
      const rx = gsap.quickTo(media, "rotationX", { duration: 0.6, ease: "power3" });
      const ry = gsap.quickTo(media, "rotationY", { duration: 0.6, ease: "power3" });
      gsap.set(media, { transformPerspective: 900 });
      card.addEventListener("mousemove", (e) => {
        const r = media.getBoundingClientRect();
        rx(((e.clientY - r.top) / r.height - 0.5) * -8);
        ry(((e.clientX - r.left) / r.width - 0.5) * 10);
      });
      card.addEventListener("mouseleave", () => {
        rx(0);
        ry(0);
      });
    });
  }

  /* ---------- All projects ---------- */
  const rows = $$(".row");
  gsap.set(rows, { autoAlpha: 0, y: 40 });
  ScrollTrigger.batch(rows, {
    start: "top 94%",
    once: true,
    onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.07, ease: "expo.out" }),
  });
  gsap.from(".filter", { autoAlpha: 0, y: 20, duration: 0.8, stagger: 0.06, ease: "expo.out", scrollTrigger: { trigger: ".filters", start: "top 90%" } });
  setupFilters(true);

  if (finePointer) {
    const preview = $(".preview");
    const pImg = $("img", preview);
    const pLabel = $("span", preview);
    const px = gsap.quickTo(preview, "x", { duration: 0.6, ease: "power3" });
    const py = gsap.quickTo(preview, "y", { duration: 0.6, ease: "power3" });
    const pr = gsap.quickTo(preview, "rotation", { duration: 0.8, ease: "power3" });
    let lastX = 0;
    gsap.set(preview, { scale: 0.7 });
    rows.forEach((row) => {
      row.addEventListener("mouseenter", () => {
        const img = row.dataset.img;
        preview.classList.toggle("has-img", !!img);
        if (img) pImg.src = img;
        pLabel.textContent = row.dataset.label || "";
        gsap.to(preview, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "expo.out", overwrite: "auto" });
      });
    });
    $(".rows").addEventListener("mouseleave", () => gsap.to(preview, { autoAlpha: 0, scale: 0.7, duration: 0.4, ease: "power3.out", overwrite: "auto" }));
    $(".rows").addEventListener("mousemove", (e) => {
      px(e.clientX + 40);
      py(e.clientY - preview.offsetHeight / 2);
      pr(gsap.utils.clamp(-10, 10, (e.clientX - lastX) * 0.6));
      lastX = e.clientX;
    });
  }

  /* ---------- Certificates ---------- */
  const certs = $$(".cert");
  gsap.set(certs, { autoAlpha: 0, y: 50 });
  ScrollTrigger.batch(certs, {
    start: "top 90%",
    once: true,
    onEnter: (batch) =>
      batch.forEach((cert, i) => {
        gsap.to(cert, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", delay: i * 0.12 });
        gsap.fromTo($(".cert__media", cert), { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut", delay: i * 0.12 });
      }),
  });

  /* ---------- Education & skills ---------- */
  gsap.from(".label", { autoAlpha: 0, x: -20, duration: 1, stagger: 0.2, ease: "expo.out", scrollTrigger: { trigger: ".about__edu", start: "top 75%" } });
  gsap.from(".edu li", { autoAlpha: 0, y: 30, duration: 1, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: ".edu", start: "top 85%" } });
  gsap.from(".chips li", {
    autoAlpha: 0,
    scale: 0.6,
    y: 20,
    duration: 0.8,
    stagger: 0.04,
    ease: "back.out(2)",
    scrollTrigger: { trigger: ".chips", start: "top 88%" },
  });

  /* ---------- Work process ---------- */
  gsap.to(".steps__line i", {
    scaleY: 1,
    ease: "none",
    scrollTrigger: { trigger: ".steps-wrap", start: "top 70%", end: "bottom 60%", scrub: 0.5 },
  });
  $$(".steps li").forEach((li) => {
    gsap.from(li, { autoAlpha: 0, x: -30, duration: 1, ease: "expo.out", scrollTrigger: { trigger: li, start: "top 88%" } });
    ScrollTrigger.create({ trigger: li, start: "top 65%", toggleClass: { targets: li, className: "is-active" } });
  });

  /* ---------- Quote panel ---------- */
  const quoteWords = splitWords($(".quote__text"));
  const qtl = gsap.timeline({ scrollTrigger: { trigger: ".about__quote", start: "top 75%" } });
  qtl.fromTo(".about__quote", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" })
    .from(".quote__mark", { yPercent: 60, autoAlpha: 0, duration: 1, ease: "expo.out" }, "-=0.4")
    .from(quoteWords, { autoAlpha: 0, y: 18, filter: "blur(6px)", duration: 0.8, stagger: 0.05, ease: "power3.out" }, "-=0.6")
    .to(".quote__sign", { clipPath: "inset(0 0% 0 0)", duration: 1.6, ease: "power2.inOut" }, "-=0.3")
    .from(".quote__cta", { autoAlpha: 0, y: 20, duration: 1, ease: "expo.out" }, "-=0.8");

  /* ---------- Contact ---------- */
  gsap.from([".contact__intro p", ".contact__intro .btn"], {
    autoAlpha: 0,
    y: 30,
    duration: 1,
    stagger: 0.12,
    ease: "expo.out",
    scrollTrigger: { trigger: ".contact", start: "top 70%" },
  });
  gsap.from(".contact__list li", {
    autoAlpha: 0,
    x: 50,
    duration: 1,
    stagger: 0.1,
    ease: "expo.out",
    scrollTrigger: { trigger: ".contact__list", start: "top 85%" },
  });

  gsap.from([".lanyard__hint", ".lanyard__cta"], { autoAlpha: 0, y: 20, duration: 1, stagger: 0.15, ease: "expo.out", scrollTrigger: { trigger: ".lanyard", start: "top 60%" } });
  setupLanyard(true);

  /* ---------- Cursor ---------- */
  if (finePointer) {
    root.classList.add("has-cursor");
    const cursor = $(".cursor");
    const dx = gsap.quickTo(".cursor__dot", "x", { duration: 0.12, ease: "power3" });
    const dy = gsap.quickTo(".cursor__dot", "y", { duration: 0.12, ease: "power3" });
    const rx = gsap.quickTo(".cursor__ring", "x", { duration: 0.5, ease: "power3" });
    const ry = gsap.quickTo(".cursor__ring", "y", { duration: 0.5, ease: "power3" });
    window.addEventListener("mousemove", (e) => {
      if (!cursor.dataset.ready) {
        cursor.dataset.ready = "1";
        gsap.set([".cursor__dot", ".cursor__ring"], { x: e.clientX, y: e.clientY });
        gsap.to(cursor, { autoAlpha: 1, duration: 0.3 });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    });
    $$("a, button, [data-hover]").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add(el.hasAttribute("data-cursor") ? "is-view" : "is-hover"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-view", "is-hover"));
    });
    document.addEventListener("mouseleave", () => gsap.to(cursor, { autoAlpha: 0, duration: 0.3 }));
    document.addEventListener("mouseenter", () => gsap.to(cursor, { autoAlpha: 1, duration: 0.3 }));

    /* Magnetic elements */
    $$("[data-magnetic]").forEach((el) => {
      const mx = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
      const my = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * 0.3);
        my((e.clientY - (r.top + r.height / 2)) * 0.4);
      });
      el.addEventListener("mouseleave", () => {
        gsap.to(el, { x: 0, y: 0, duration: 1, ease: "elastic.out(1, 0.4)" });
      });
    });
  }

  /* ---------- Helpers ---------- */
  function setupAnchors(lenisInstance) {
    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        const target = id === "#top" ? 0 : $(id);
        if (target === null) return;
        e.preventDefault();
        body.classList.remove("menu-open");
        $(".header__burger")?.setAttribute("aria-expanded", "false");
        if (lenisInstance) lenisInstance.scrollTo(target, { offset: -70, duration: 1.6 });
        else if (target === 0) window.scrollTo({ top: 0, behavior: "smooth" });
        else target.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function setupHeader(lenisInstance) {
    const header = $(".header");
    const update = (y) => header.classList.toggle("is-scrolled", y > 40);
    if (lenisInstance) lenisInstance.on("scroll", (e) => update(e.scroll));
    else window.addEventListener("scroll", () => update(window.scrollY), { passive: true });
  }

  function setupFilters(animate) {
    const buttons = $$(".filter");
    const items = $$(".row");
    const list = $(".rows");
    const count = $(".archive__count b");
    buttons.forEach((btn) =>
      btn.addEventListener("click", () => {
        if (btn.classList.contains("is-active")) return;
        buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
        const f = btn.dataset.filter;
        const show = items.filter((r) => f === "all" || r.dataset.cat.split(" ").includes(f));
        const apply = () => {
          items.forEach((r) => (r.hidden = !show.includes(r)));
          count.textContent = show.length;
        };
        if (!animate) return apply();
        gsap.to(list, {
          autoAlpha: 0,
          y: 12,
          duration: 0.25,
          ease: "power2.in",
          onComplete: () => {
            apply();
            gsap.set(list, { autoAlpha: 1, y: 0 });
            gsap.fromTo(show, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.045, ease: "expo.out" });
            ScrollTrigger.refresh();
          },
        });
      })
    );
  }

  // Verlet rope + two-point rigid card. Simulated only while the lanyard is on screen.
  function setupLanyard(animated) {
    const wrap = $("[data-lanyard]");
    if (!wrap) return;
    const card = $(".idcard", wrap);
    const inner = $(".idcard__inner", wrap);
    const path = $("#strapPath");
    const textPath = $(".lanyard__text textPath", wrap);
    const SEG = 10;
    const GRAVITY = 0.55;
    const DAMPING = 0.985;
    const pts = Array.from({ length: SEG + 2 }, () => ({ x: 0, y: 0, px: 0, py: 0, w: 1 }));
    const top = pts[SEG];
    const bot = pts[SEG + 1];
    top.w = bot.w = 0.35;
    pts[0].w = 0;
    let W = 0, cw = 0, ch = 0, segLen = 0, reach = 0;
    let spin = 0, spinVel = 0, face = 0, tilt = 0;
    let drag = null, visible = false, raf = 0, last = 0, acc = 0, still = 0, dropped = false;

    const measure = () => {
      W = wrap.clientWidth;
      const H = wrap.clientHeight;
      cw = card.offsetWidth;
      ch = card.offsetHeight;
      const rope = Math.max(90, H - ch - 150);
      segLen = rope / SEG;
      reach = rope;
      pts[0].x = pts[0].px = W / 2;
      pts[0].y = pts[0].py = 0;
    };

    const hang = (dx = 0, dy = 0) => {
      for (let i = 1; i <= SEG; i++) {
        const k = i / SEG;
        const x = W / 2 + dx * k * k, y = i * segLen + dy * k;
        Object.assign(pts[i], { x, y, px: x, py: y });
      }
      Object.assign(bot, { x: top.x + dx * 0.15, y: top.y + ch, px: top.x + dx * 0.15, py: top.y + ch });
    };

    const relax = (a, b, len, rigid) => {
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 0.0001;
      if (!rigid && d <= len) return;
      const sum = a.w + b.w;
      if (!sum) return;
      const diff = (d - len) / d / sum;
      a.x += dx * diff * a.w; a.y += dy * diff * a.w;
      b.x -= dx * diff * b.w; b.y -= dy * diff * b.w;
    };

    const step = () => {
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i];
        const vx = (p.x - p.px) * DAMPING, vy = (p.y - p.py) * DAMPING;
        p.px = p.x; p.py = p.y;
        p.x += vx; p.y += vy + GRAVITY;
      }
      for (let it = 0; it < 14; it++) {
        for (let i = 0; i < SEG; i++) relax(pts[i], pts[i + 1], segLen, false);
        relax(top, bot, ch, true);
        if (drag) {
          let tx = drag.x, ty = drag.y;
          const max = reach + drag.t * ch;
          const ax = tx - pts[0].x, ay = ty - pts[0].y, d = Math.hypot(ax, ay);
          if (d > max) { tx = pts[0].x + (ax / d) * max; ty = pts[0].y + (ay / d) * max; }
          const ox = tx - (top.x + (bot.x - top.x) * drag.t), oy = ty - (top.y + (bot.y - top.y) * drag.t);
          top.x += ox; top.y += oy; bot.x += ox; bot.y += oy;
        }
      }
      const vx = (top.x - top.px + bot.x - bot.px) / 2;
      const vy = (top.y - top.py + bot.y - bot.py) / 2;
      const target = face * 180 + 360 * Math.round((spin - face * 180) / 360);
      spinVel += vx * 0.45 + (target - spin) * 0.03;
      spinVel *= 0.9;
      spin += spinVel;
      tilt += (Math.max(-18, Math.min(18, -vy * 1.6)) - tilt) * 0.2;
      return Math.abs(vx) + Math.abs(vy) + Math.abs(spinVel) + Math.abs(target - spin) * 0.05;
    };

    const strap = () => {
      const p = pts.slice(0, SEG + 1);
      let d = `M${p[0].x.toFixed(1)},${p[0].y.toFixed(1)}`;
      for (let i = 0; i < p.length - 1; i++) {
        const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
        d += ` C${(p1.x + (p2.x - p0.x) / 6).toFixed(1)},${(p1.y + (p2.y - p0.y) / 6).toFixed(1)} ${(p2.x - (p3.x - p1.x) / 6).toFixed(1)},${(p2.y - (p3.y - p1.y) / 6).toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
      }
      path.setAttribute("d", d);
    };

    const render = () => {
      const rot = -Math.atan2(bot.x - top.x, bot.y - top.y);
      card.style.transform = `translate3d(${(top.x - cw / 2).toFixed(2)}px, ${top.y.toFixed(2)}px, 0) rotate(${rot.toFixed(4)}rad)`;
      inner.style.transform = `rotateY(${spin.toFixed(2)}deg) rotateX(${tilt.toFixed(2)}deg)`;
      card.style.setProperty("--sheen", `${(((spin + rot * 160) % 360) + 360) % 360 / 3.6}%`);
      strap();
    };

    const loop = (now) => {
      raf = 0;
      acc += Math.min(64, now - (last || now));
      last = now;
      let energy = 0;
      while (acc >= 1000 / 60) {
        energy = step();
        acc -= 1000 / 60;
      }
      render();
      still = energy < 0.02 && !drag ? still + 1 : 0;
      if (visible && still < 90) raf = requestAnimationFrame(loop);
    };
    const wake = () => {
      still = 0;
      if (animated && visible && !raf) {
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    };

    const flip = () => {
      face ^= 1;
      card.setAttribute("aria-pressed", String(!!face));
      if (!animated) {
        spin = face * 180;
        render();
      } else {
        spinVel += face ? 9 : -9;
        wake();
      }
    };

    const local = (e) => {
      const r = wrap.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    card.addEventListener("pointerdown", (e) => {
      if (e.button > 0) return;
      const p = local(e);
      drag = { x: p.x, y: p.y, sx: p.x, sy: p.y, time: performance.now(), t: 0.5, moved: false };
      if (animated) {
        const ax = bot.x - top.x, ay = bot.y - top.y;
        drag.t = Math.max(0, Math.min(1, ((p.x - top.x) * ax + (p.y - top.y) * ay) / (ch * ch)));
        card.setPointerCapture(e.pointerId);
        wake();
      }
    });
    card.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const p = local(e);
      drag.x = p.x;
      drag.y = p.y;
      if (Math.hypot(p.x - drag.sx, p.y - drag.sy) > 6) drag.moved = true;
    });
    const release = () => {
      if (!drag) return;
      const tap = !drag.moved && performance.now() - drag.time < 400;
      drag = null;
      if (tap) flip();
      wake();
    };
    card.addEventListener("pointerup", release);
    card.addEventListener("pointercancel", release);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        flip();
      } else if (animated && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        e.preventDefault();
        const push = e.key === "ArrowLeft" ? -14 : 14;
        bot.px -= push;
        top.px -= push * 0.4;
        wake();
      }
    });

    const raised = () => hang(W * 0.28, -(reach + ch) * 1.15);
    const reset = () => {
      measure();
      if (animated && !dropped) raised();
      else hang();
      render();
    };
    reset();
    wrap.classList.add("is-live");
    new ResizeObserver(() => {
      const w = wrap.clientWidth;
      if (Math.abs(w - W) < 1 && card.offsetWidth === cw) return;
      reset();
      wake();
    }).observe(wrap);

    if (!animated) {
      $(".lanyard__hint", wrap).textContent = "Tap the card to flip";
      return;
    }
    new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !dropped && entry.intersectionRatio >= 0.25) dropped = true;
        if (visible && dropped) wake();
      },
      { threshold: [0, 0.25] }
    ).observe(wrap);
  }

  function setupLightbox() {
    const box = $(".lightbox");
    if (!box) return;
    const img = $(".lightbox__img", box);
    const title = $(".lightbox__title", box);
    const cap = $(".lightbox__cap", box);
    const prev = $(".lightbox__nav--prev", box);
    const next = $(".lightbox__nav--next", box);
    let files = [];
    let caps = [];
    let index = 0;
    let opener = null;

    const show = (i) => {
      index = (i + files.length) % files.length;
      img.src = files[index];
      img.alt = title.textContent + " (" + caps[index] + ")";
      cap.textContent = caps[index] + (files.length > 1 ? `  ·  ${index + 1} / ${files.length}` : "");
      prev.disabled = next.disabled = files.length < 2;
    };
    const open = (cert, trigger) => {
      files = cert.dataset.files.split("|");
      caps = cert.dataset.captions.split("|");
      title.textContent = cert.dataset.title.replace(/&amp;/g, "&");
      opener = trigger;
      show(0);
      box.hidden = false;
      body.classList.add("lightbox-open");
      window.__lenis?.stop();
      $(".lightbox__close", box).focus();
      if (window.gsap && !root.classList.contains("reduced")) {
        gsap.fromTo(box, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: "power2.out" });
        gsap.fromTo(img, { scale: 0.92, y: 30 }, { scale: 1, y: 0, duration: 0.7, ease: "expo.out" });
      }
    };
    const close = () => {
      if (box.hidden) return;
      box.hidden = true;
      body.classList.remove("lightbox-open");
      window.__lenis?.start();
      opener?.focus();
    };

    $$("[data-cert-open]").forEach((btn) => btn.addEventListener("click", () => open(btn.closest(".cert"), btn)));
    $(".lightbox__close", box).addEventListener("click", close);
    prev.addEventListener("click", () => show(index - 1));
    next.addEventListener("click", () => show(index + 1));
    box.addEventListener("click", (e) => e.target === box && close());
    document.addEventListener("keydown", (e) => {
      if (box.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft" && files.length > 1) show(index - 1);
      else if (e.key === "ArrowRight" && files.length > 1) show(index + 1);
    });
    let startX = null;
    box.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), { passive: true });
    box.addEventListener("touchend", (e) => {
      if (startX === null || files.length < 2) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }

  function setupMenu() {
    const burger = $(".header__burger");
    if (!burger) return;
    const setOpen = (open) => {
      body.classList.toggle("menu-open", open);
      burger.setAttribute("aria-expanded", String(open));
      $(".menu").setAttribute("aria-hidden", String(!open));
    };
    burger.addEventListener("click", () => setOpen(!body.classList.contains("menu-open")));
    document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
    window.addEventListener("resize", () => window.innerWidth > 1100 && setOpen(false));
  }
})();
