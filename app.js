gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
const isSmallScreen = window.matchMedia("(max-width: 760px)").matches;

const overlayLines = gsap.utils.toArray(".boot-overlay-panel p");
const heroItems = [".hero-copy .eyebrow", "h1", ".subtitle", ".intro", ".os-note", ".hero-actions", ".hero-preview"];

class SignalField {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.options = {
      color: options.color || "77, 220, 255",
      accent: options.accent || "124, 92, 255",
      count: options.count || 42,
      distance: options.distance || 130,
      speed: options.speed || 0.24,
      lineAlpha: options.lineAlpha || 0.22,
      dotAlpha: options.dotAlpha || 0.68
    };
    this.particles = [];
    this.raf = null;
    this.active = false;
    this.boost = 0;
    this.resize = this.resize.bind(this);
    this.tick = this.tick.bind(this);
    window.addEventListener("resize", this.resize);
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.seed();
  }

  seed() {
    const count = isSmallScreen ? Math.floor(this.options.count * 0.54) : this.options.count;
    this.particles = Array.from({ length: count }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      vx: (Math.random() - 0.5) * this.options.speed,
      vy: (Math.random() - 0.5) * this.options.speed,
      r: Math.random() * 1.5 + 0.8
    }));
  }

  start() {
    if (prefersReducedMotion || this.active) return;
    this.active = true;
    this.resize();
    this.tick();
  }

  stop() {
    this.active = false;
    cancelAnimationFrame(this.raf);
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  burst() {
    this.boost = 1;
    this.start();
    gsap.to(this, {
      boost: 0,
      duration: 1.2,
      ease: "power2.out"
    });
  }

  tick() {
    if (!this.active) return;
    this.ctx.clearRect(0, 0, this.width, this.height);
    const distance = this.options.distance + this.boost * 70;

    for (const particle of this.particles) {
      particle.x += particle.vx * (1 + this.boost * 2);
      particle.y += particle.vy * (1 + this.boost * 2);

      if (particle.x < 0 || particle.x > this.width) particle.vx *= -1;
      if (particle.y < 0 || particle.y > this.height) particle.vy *= -1;

      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, particle.r + this.boost * 0.8, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(${this.options.color}, ${this.options.dotAlpha + this.boost * 0.22})`;
      this.ctx.fill();
    }

    for (let i = 0; i < this.particles.length; i += 1) {
      for (let j = i + 1; j < this.particles.length; j += 1) {
        const a = this.particles[i];
        const b = this.particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);

        if (dist < distance) {
          const alpha = (1 - dist / distance) * (this.options.lineAlpha + this.boost * 0.26);
          this.ctx.beginPath();
          this.ctx.moveTo(a.x, a.y);
          this.ctx.lineTo(b.x, b.y);
          this.ctx.strokeStyle = `rgba(${i % 3 === 0 ? this.options.accent : this.options.color}, ${alpha})`;
          this.ctx.lineWidth = 1;
          this.ctx.stroke();
        }
      }
    }

    this.raf = requestAnimationFrame(this.tick);
  }
}

function setupSignalFields() {
  if (prefersReducedMotion) return {};

  const configs = {
    boot: { count: 54, distance: 150, speed: 0.28, lineAlpha: 0.24 },
    palette: { count: 34, distance: 118, speed: 0.2, lineAlpha: 0.18 },
    lab: { count: 38, distance: 128, speed: 0.18, lineAlpha: 0.14 },
    playground: { count: 36, distance: 126, speed: 0.18, lineAlpha: 0.14, color: "184, 255, 106" }
  };

  return gsap.utils.toArray("[data-signal-field]").reduce((fields, canvas) => {
    const key = canvas.dataset.signalField;
    fields[key] = new SignalField(canvas, configs[key]);
    return fields;
  }, {});
}

const signalFields = setupSignalFields();

function bootRodinOS() {
  if (prefersReducedMotion) {
    gsap.set(".boot-overlay", { display: "none" });
    return;
  }

  signalFields.boot?.start();
  signalFields.lab?.start();
  signalFields.playground?.start();
  gsap.set(overlayLines, { opacity: 0, y: 8 });
  gsap.set(heroItems, { opacity: 0, y: 24 });

  gsap.timeline({ defaults: { ease: "power3.out" } })
    .to(overlayLines, {
      opacity: 1,
      y: 0,
      duration: 0.3,
      stagger: 0.16
    })
    .to(".boot-overlay", {
      opacity: 0,
      scale: 1.04,
      duration: 0.62,
      pointerEvents: "none"
    })
    .set(".boot-overlay", { display: "none" })
    .call(() => signalFields.boot?.stop())
    .to(heroItems, {
      opacity: 1,
      y: 0,
      duration: 0.72,
      stagger: 0.08
    }, "-=0.08");
}

function animateSystemWindows() {
  if (prefersReducedMotion) return;

  gsap.utils.toArray(".section").forEach((section) => {
    gsap.from(section, {
      opacity: 0,
      y: 46,
      scale: 0.985,
      duration: 0.82,
      ease: "power3.out",
      scrollTrigger: {
        trigger: section,
        start: "top 82%",
        once: true
      }
    });
  });

  gsap.utils.toArray(".system-card, .case-card, .gallery-card, .metric-grid article, .director-wall article, .achievement-badge").forEach((item) => {
    gsap.from(item, {
      opacity: 0,
      y: 24,
      duration: 0.64,
      ease: "power3.out",
      scrollTrigger: {
        trigger: item,
        start: "top 88%",
        once: true
      }
    });
  });
}

function setupProductCards() {
  const cards = gsap.utils.toArray(".case-card");

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      if (card.dataset.page) {
        openApp(card.dataset.page);
        return;
      }

      const expanded = card.classList.toggle("is-expanded");
      card.setAttribute("aria-expanded", String(expanded));
      const detail = card.querySelector(".case-detail");
      if (detail) detail.setAttribute("aria-hidden", String(!expanded));
    });

    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        card.click();
      }
    });

    if (prefersReducedMotion || isCoarsePointer || isSmallScreen) return;

    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const rotateY = gsap.utils.mapRange(0, rect.width, -4, 4, x);
      const rotateX = gsap.utils.mapRange(0, rect.height, 4, -4, y);

      gsap.to(card, {
        rotateX,
        rotateY,
        y: -4,
        duration: 0.28,
        ease: "power2.out",
        transformPerspective: 900
      });
    });

    card.addEventListener("mouseleave", () => {
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        y: 0,
        duration: 0.42,
        ease: "power3.out"
      });
    });
  });
}

function openApp(url) {
  if (!url) return;

  if (prefersReducedMotion) {
    window.location.href = url;
    return;
  }

  gsap.timeline({
    onComplete: () => {
      window.location.href = url;
    }
  })
    .set(".app-transition", {
      opacity: 1,
      xPercent: -50,
      yPercent: -50,
      width: 16,
      height: 16
    })
    .to(".app-transition", {
      inset: "50%",
      width: "150vmax",
      height: "150vmax",
      duration: 0.58,
      ease: "power3.inOut"
    });
}

function setupAppLinks() {
  document.querySelectorAll(".app-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#")) return;

      event.preventDefault();
      openApp(href);
    });
  });

  document.querySelectorAll(".app-card-link").forEach((card) => {
    const activate = () => openApp(card.dataset.page);

    card.addEventListener("click", activate);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate();
      }
    });
  });
}

function setupCommandPalette() {
  const palette = document.querySelector(".command-palette");
  const trigger = document.querySelector(".palette-trigger");
  if (!palette || !trigger) return;

  const openPalette = () => {
    palette.hidden = false;
    signalFields.palette?.start();
    if (!prefersReducedMotion) {
      gsap.fromTo(".palette-panel", { opacity: 0, y: -18, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.24, ease: "power2.out" });
    }
  };

  const closePalette = () => {
    if (prefersReducedMotion) {
      palette.hidden = true;
      signalFields.palette?.stop();
      return;
    }

    gsap.to(".palette-panel", {
      opacity: 0,
      y: -12,
      scale: 0.98,
      duration: 0.18,
      ease: "power2.in",
      onComplete: () => {
        palette.hidden = true;
        signalFields.palette?.stop();
      }
    });
  };

  trigger.addEventListener("click", openPalette);
  palette.addEventListener("click", (event) => {
    if (event.target === palette) closePalette();
  });

  window.addEventListener("keydown", (event) => {
    const isCommandK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
    if (isCommandK) {
      event.preventDefault();
      palette.hidden ? openPalette() : closePalette();
    }

    if (event.key === "Escape" && !palette.hidden) {
      closePalette();
    }
  });
}

function setupGridParallax() {
  if (prefersReducedMotion || isCoarsePointer) return;

  window.addEventListener("mousemove", (event) => {
    const x = gsap.utils.mapRange(0, window.innerWidth, -14, 14, event.clientX);
    const y = gsap.utils.mapRange(0, window.innerHeight, -12, 12, event.clientY);
    gsap.to(".grid-parallax", { x, y, duration: 0.8, ease: "power2.out" });
  });
}

function setupTimeline() {
  const items = gsap.utils.toArray(".timeline-item");

  items.forEach((item, index) => {
    ScrollTrigger.create({
      trigger: item,
      start: "top 74%",
      onEnter: () => item.classList.add("is-active"),
      onEnterBack: () => item.classList.add("is-active"),
      onLeaveBack: () => {
        if (index !== 0) item.classList.remove("is-active");
      }
    });

    if (!prefersReducedMotion) {
      gsap.from(item, {
        opacity: 0,
        y: 28,
        duration: 0.66,
        delay: index * 0.04,
        ease: "power3.out",
        scrollTrigger: {
          trigger: item,
          start: "top 86%",
          once: true
        }
      });
    }
  });
}

function setupVisualLab() {
  if (prefersReducedMotion) return;

  gsap.to(".runway-orbit", {
    rotate: 360,
    duration: isSmallScreen ? 54 : 38,
    repeat: -1,
    ease: "none"
  });

  gsap.to(".exhibit-plate", {
    y: isSmallScreen ? -18 : -56,
    rotate: -2,
    ease: "none",
    scrollTrigger: {
      trigger: ".visual-frame",
      start: "top bottom",
      end: "bottom top",
      scrub: 0.8
    }
  });

  gsap.to(".visual-copy", {
    y: isSmallScreen ? -10 : -32,
    ease: "none",
    scrollTrigger: {
      trigger: ".visual-frame",
      start: "top bottom",
      end: "bottom top",
      scrub: 1
    }
  });

  gsap.to(".visual-tags span", {
    y: -10,
    repeat: -1,
    yoyo: true,
    duration: 2.8,
    ease: "sine.inOut",
    stagger: 0.18
  });
}

function setupExperienceLog() {
  if (prefersReducedMotion) {
    gsap.set(".log-line", { opacity: 1 });
    return;
  }

  gsap.to(".log-line", {
    opacity: 1,
    duration: 0.36,
    stagger: 0.28,
    ease: "power2.out",
    scrollTrigger: {
      trigger: ".log-panel",
      start: "top 78%",
      once: true
    }
  });
}

function setupAchievementBadges() {
  if (!isCoarsePointer && !isSmallScreen) return;

  gsap.utils.toArray(".achievement-badge").forEach((badge) => {
    badge.addEventListener("click", () => {
      badge.classList.toggle("is-flipped");
    });
  });
}

function setupPlayground() {
  const nodes = gsap.utils.toArray(".fix-node");
  const result = document.querySelector(".playground-result");
  if (!nodes.length || !result) return;

  const updateResult = () => {
    const readyCount = nodes.filter((node) => node.classList.contains("is-ready")).length;
    const label = result.querySelector("p");

    if (readyCount === nodes.length) {
      result.classList.add("is-complete");
      document.querySelector(".playground-section")?.classList.add("signal-ready");
      signalFields.playground?.burst();
      label.textContent = "System Ready. Hidden template vault unlocked.";
      if (!prefersReducedMotion) {
        gsap.fromTo(result, { boxShadow: "0 0 0 rgba(184,255,106,0)" }, { boxShadow: "0 0 42px rgba(184,255,106,0.18)", duration: 0.45 });
      }
    } else {
      label.textContent = `${readyCount}/6 modules repaired. Continue fixing Rodin OS...`;
    }
  };

  nodes.forEach((node) => {
    node.addEventListener("click", () => {
      node.classList.add("is-ready");
      node.querySelector("span").textContent = "READY";
      if (!prefersReducedMotion) {
        gsap.fromTo(node, { scale: 0.96 }, { scale: 1, duration: 0.28, ease: "back.out(1.7)" });
      }
      updateResult();
    });
  });
}

function setupSignalStation() {
  const copyButton = document.querySelector(".copy-email");
  const sendSignal = document.querySelector(".send-signal");
  const feedback = document.querySelector(".signal-feedback");
  if (!feedback) return;

  const pulse = () => {
    if (!prefersReducedMotion) {
      gsap.fromTo(feedback, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" });
    }
  };

  if (sendSignal) {
    sendSignal.addEventListener("click", () => {
      feedback.innerHTML = "signal launched...<br>target: rodin260599@qq.com<br>opening mail client...";
      pulse();
    });
  }

  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const email = copyButton.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        feedback.textContent = "email copied to clipboard.";
      } catch {
        feedback.textContent = email;
      }
      pulse();
    });
  }
}

function setupSmoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));

      if (!target) return;

      event.preventDefault();
      gsap.to(window, {
        duration: prefersReducedMotion ? 0 : 0.85,
        scrollTo: {
          y: target,
          offsetY: 72
        },
        ease: "power2.inOut"
      });
    });
  });
}

bootRodinOS();
animateSystemWindows();
setupAppLinks();
setupCommandPalette();
setupGridParallax();
setupProductCards();
setupTimeline();
setupVisualLab();
setupExperienceLog();
setupAchievementBadges();
setupPlayground();
setupSignalStation();
setupSmoothAnchors();
