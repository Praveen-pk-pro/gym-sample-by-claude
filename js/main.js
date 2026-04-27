/*!
 * Mathi Fitness — Cinematic Scroll Engine
 * GSAP + ScrollTrigger powered animations
 */

(function () {
  "use strict";

  /* ─────────────────────────────────────────────────────────────────
     GSAP REGISTRATION
  ───────────────────────────────────────────────────────────────── */
  gsap.registerPlugin(ScrollTrigger);

  /* ─────────────────────────────────────────────────────────────────
     CUSTOM CURSOR
  ───────────────────────────────────────────────────────────────── */
  const cursor = document.getElementById("cursor");
  const cursorRing = document.getElementById("cursor-ring");

  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    gsap.to(cursor, { x: mouseX, y: mouseY, duration: 0.08, ease: "none" });
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    gsap.set(cursorRing, { x: ringX, y: ringY });
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Scale cursor on interactive elements
  document.querySelectorAll("a, button, [role='button']").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      gsap.to(cursor, { width: 20, height: 20, duration: 0.2 });
      gsap.to(cursorRing, { width: 56, height: 56, opacity: 0.4, duration: 0.25 });
    });
    el.addEventListener("mouseleave", () => {
      gsap.to(cursor, { width: 12, height: 12, duration: 0.2 });
      gsap.to(cursorRing, { width: 36, height: 36, opacity: 0.6, duration: 0.25 });
    });
  });

  // Hide cursor when leaving window
  document.addEventListener("mouseleave", () => {
    gsap.to([cursor, cursorRing], { opacity: 0, duration: 0.2 });
  });
  document.addEventListener("mouseenter", () => {
    gsap.to([cursor, cursorRing], { opacity: 1, duration: 0.2 });
  });

  /* ─────────────────────────────────────────────────────────────────
     NAVBAR SCROLL BEHAVIOR
  ───────────────────────────────────────────────────────────────── */
  const navbar = document.getElementById("navbar");

  ScrollTrigger.create({
    start: "top -80",
    onToggle: (self) => navbar.classList.toggle("scrolled", self.isActive),
  });

  /* ─────────────────────────────────────────────────────────────────
     HERO PARALLAX
  ───────────────────────────────────────────────────────────────── */
  const heroContent = document.querySelector(".hero-content");

  if (heroContent) {
    gsap.to(heroContent, {
      scrollTrigger: {
        trigger: "#hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
      y: -120,
      opacity: 0.3,
      ease: "none",
    });
  }

  /* ─────────────────────────────────────────────────────────────────
     HERO VIDEO CONTROLS
  ───────────────────────────────────────────────────────────────── */
  const video = document.getElementById("hero-video");
  const muteBtn = document.getElementById("video-mute-btn");

  if (muteBtn && video) {
    muteBtn.addEventListener("click", () => {
      video.muted = !video.muted;
      muteBtn.textContent = video.muted ? "🔇" : "🔊";
      muteBtn.setAttribute("aria-label", video.muted ? "Unmute video" : "Mute video");
    });
  }

  /* ─────────────────────────────────────────────────────────────────
     DUMBBELL ASSEMBLY ANIMATION
  ───────────────────────────────────────────────────────────────── */
  function initDumbbellAnimation() {
    const section = document.getElementById("dumbbell-section");
    if (!section) return;

    const rod        = document.querySelector(".db-rod");
    const plateL     = document.querySelector(".db-plate-left");
    const plateR     = document.querySelector(".db-plate-right");
    const outerL     = document.querySelector(".db-plate-outer-left");
    const outerR     = document.querySelector(".db-plate-outer-right");
    const lockL      = document.querySelector(".db-lock-left");
    const lockR      = document.querySelector(".db-lock-right");
    const dbText     = document.querySelector(".dumbbell-progress-text h2");
    const dbSubtext  = document.querySelector(".dumbbell-progress-text p");

    // Mobile: reduce offsets
    const isMobile = window.innerWidth < 768;
    const mult = isMobile ? 0.6 : 1;

    // Set initial states via JS (overrides CSS for scrub)
    gsap.set(rod,    { scaleX: 0.7, opacity: 0.4 });
    gsap.set(plateL, { x: -300 * mult, rotate: -15, opacity: 0.3 });
    gsap.set(plateR, { x: 300 * mult,  rotate: 15,  opacity: 0.3 });
    gsap.set(outerL, { x: -360 * mult, rotate: -10, opacity: 0.2 });
    gsap.set(outerR, { x: 360 * mult,  rotate: 10,  opacity: 0.2 });
    gsap.set(lockL,  { x: -420 * mult, opacity: 0 });
    gsap.set(lockR,  { x: 420 * mult,  opacity: 0 });
    gsap.set(dbText,    { opacity: 0, filter: "blur(8px)" });
    gsap.set(dbSubtext, { opacity: 0 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#dumbbell-section",
        start: "top top",
        end: "bottom top",
        scrub: 1.2,
        pin: ".dumbbell-sticky",
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onComplete: fireDumbbellComplete,
        onLeave: fireDumbbellComplete,
      },
    });

    // Phase 1: rod materializes
    tl.to(rod, { scaleX: 1, opacity: 1, ease: "power2.out" }, 0);

    // Phase 2: inner plates converge
    tl.to(plateL, { x: 0, rotate: 0, opacity: 1, ease: "power3.out" }, 0.1);
    tl.to(plateR, { x: 0, rotate: 0, opacity: 1, ease: "power3.out" }, 0.1);

    // Phase 3: outer plates converge
    tl.to(outerL, { x: 0, rotate: 0, opacity: 1, ease: "power3.out" }, 0.3);
    tl.to(outerR, { x: 0, rotate: 0, opacity: 1, ease: "power3.out" }, 0.3);

    // Phase 4: lock rings snap
    tl.to(lockL, { x: 0, opacity: 1, ease: "back.out(1.5)" }, 0.55);
    tl.to(lockR, { x: 0, opacity: 1, ease: "back.out(1.5)" }, 0.55);

    // Phase 5: text reveal
    tl.to(dbText, { opacity: 1, filter: "blur(0px)", ease: "power2.out" }, 0.7);
    tl.to(dbSubtext, { opacity: 1, ease: "power2.out" }, 0.75);
  }

  let completeFired = false;
  function fireDumbbellComplete() {
    if (completeFired) return;
    completeFired = true;

    // Micro-shake on assembled dumbbell
    const container = document.querySelector(".dumbbell-container");
    if (!container) return;

    gsap.to(container, {
      x: 3,
      duration: 0.08,
      repeat: 5,
      yoyo: true,
      ease: "none",
      onComplete: () => {
        gsap.set(container, { x: 0 });
        container.classList.add("assembled");

        // Accent glow flash
        const locks = document.querySelectorAll(".db-lock");
        gsap.fromTo(locks,
          { boxShadow: "0 0 30px rgba(225,255,0,1), 0 0 60px rgba(225,255,0,0.8)" },
          { boxShadow: "0 0 16px rgba(225,255,0,0.6), 0 0 32px rgba(225,255,0,0.3)", duration: 0.5, ease: "power2.out" }
        );

        // Elastic bounce
        gsap.to(container, {
          scale: 1.03,
          duration: 0.15,
          yoyo: true,
          repeat: 1,
          ease: "power2.inOut",
          onComplete: () => gsap.set(container, { scale: 1 }),
        });

        // Dispatch custom event
        document.dispatchEvent(new CustomEvent("dumbbellComplete", { bubbles: true }));
      },
    });
  }

  /* ─────────────────────────────────────────────────────────────────
     STATS SECTION ANIMATIONS
  ───────────────────────────────────────────────────────────────── */
  function initStats() {
    const statsSection = document.getElementById("stats-section");
    if (!statsSection) return;

    // Reveal headings
    const header = statsSection.querySelectorAll(".section-label, .section-title, .stats-header-right");
    gsap.fromTo(header,
      { opacity: 0, y: 30 },
      {
        opacity: 1, y: 0,
        stagger: 0.12,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".stats-header",
          start: "top 82%",
        },
      }
    );

    // Reveal stat cards with stagger
    const cards = statsSection.querySelectorAll(".stat-card");
    gsap.fromTo(cards,
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0,
        stagger: 0.1,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".stats-grid",
          start: "top 80%",
          onEnter: () => startCounters(),
        },
      }
    );
  }

  function startCounters() {
    // Numeric counters
    document.querySelectorAll("[data-count-to]").forEach((el) => {
      const target = parseFloat(el.getAttribute("data-count-to"));
      const isDecimal = target % 1 !== 0;
      gsap.fromTo(
        el,
        { innerText: 0 },
        {
          innerText: target,
          duration: 1.6,
          ease: "power2.out",
          snap: { innerText: isDecimal ? 0.1 : 1 },
          onUpdate() {
            const val = parseFloat(this.targets()[0].innerText);
            el.innerText = isDecimal ? val.toFixed(1) : Math.floor(val);
          },
        }
      );
    });

    // Animated stars
    const stars = document.querySelectorAll(".star");
    stars.forEach((star, i) => {
      setTimeout(() => {
        star.classList.add("visible");
        gsap.fromTo(star,
          { scale: 0.4, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2)" }
        );
      }, i * 180 + 400);
    });
  }

  /* ─────────────────────────────────────────────────────────────────
     GYM VISUAL PARALLAX DIVIDER
  ───────────────────────────────────────────────────────────────── */
  function initGymVisualParallax() {
    const img = document.querySelector(".gym-visual-img");
    if (!img || window.innerWidth < 768) return;

    gsap.to(img, {
      y: -80,
      ease: "none",
      scrollTrigger: {
        trigger: "#gym-visual",
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });

    // Zoom effect on scroll through
    gsap.fromTo(img,
      { scale: 1 },
      {
        scale: 1.1,
        ease: "none",
        scrollTrigger: {
          trigger: "#gym-visual",
          start: "top 80%",
          end: "bottom 20%",
          scrub: true,
        },
      }
    );

    // Text reveal
    gsap.fromTo(".gym-visual-text h2, .gym-visual-text p",
      { opacity: 0, y: 30 },
      {
        opacity: 1, y: 0,
        stagger: 0.15,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "#gym-visual",
          start: "top 65%",
        },
      }
    );
  }

  /* ─────────────────────────────────────────────────────────────────
     TESTIMONIALS HEADER REVEAL
  ───────────────────────────────────────────────────────────────── */
  function initTestimonials() {
    gsap.fromTo(".testimonials-header .section-label, .testimonials-header .section-title",
      { opacity: 0, y: 28 },
      {
        opacity: 1, y: 0,
        stagger: 0.12,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".testimonials-header",
          start: "top 82%",
        },
      }
    );
  }

  /* ─────────────────────────────────────────────────────────────────
     TRAINER CARDS — SCROLL REVEAL
  ───────────────────────────────────────────────────────────────── */
  function initTrainers() {
    const cards = document.querySelectorAll(".trainer-card");
    if (!cards.length) return;

    cards.forEach((card, i) => {
      const fromLeft = i % 2 === 0;
      gsap.fromTo(card,
        { opacity: 0, x: fromLeft ? -60 : 60 },
        {
          opacity: 1, x: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 82%",
          },
        }
      );
    });

    // Header reveal
    gsap.fromTo(".trainers-header .section-label, .trainers-header .section-title",
      { opacity: 0, y: 28 },
      {
        opacity: 1, y: 0,
        stagger: 0.12,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".trainers-header",
          start: "top 82%",
        },
      }
    );
  }

  /* ─────────────────────────────────────────────────────────────────
     CTA SECTION REVEAL
  ───────────────────────────────────────────────────────────────── */
  function initCTA() {
    gsap.fromTo(".cta-content > *",
      { opacity: 0, y: 32 },
      {
        opacity: 1, y: 0,
        stagger: 0.12,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "#cta-section",
          start: "top 65%",
        },
      }
    );
  }

  /* ─────────────────────────────────────────────────────────────────
     MOBILE STICKY CTA
  ───────────────────────────────────────────────────────────────── */
  function initMobileCTA() {
    const mobileCta = document.getElementById("mobile-cta");
    if (!mobileCta) return;

    let triggered = false;

    window.addEventListener("scroll", () => {
      if (!triggered && window.scrollY > window.innerHeight * 0.7) {
        triggered = true;
        mobileCta.classList.add("visible");
      }
    }, { passive: true });
  }

  /* ─────────────────────────────────────────────────────────────────
     SCROLL VELOCITY BACKGROUND EFFECT
  ───────────────────────────────────────────────────────────────── */
  function initScrollVelocity() {
    if (window.innerWidth < 768) return;

    let velocity = 0;
    let lastY = 0;

    window.addEventListener("scroll", () => {
      velocity = window.scrollY - lastY;
      lastY = window.scrollY;

      const bgElements = document.querySelectorAll(".gym-visual-img");
      bgElements.forEach(el => {
        gsap.to(el, {
          skewX: Math.min(Math.max(velocity * -0.02, -2), 2),
          duration: 0.4,
          ease: "power2.out",
        });
      });
    }, { passive: true });
  }

  /* ─────────────────────────────────────────────────────────────────
     SMOOTH SCROLL NAV LINKS
  ───────────────────────────────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      gsap.to(window, {
        scrollTo: { y: target, offsetY: 80 },
        duration: 1.2,
        ease: "power3.inOut",
      });
    });
  });

  /* ─────────────────────────────────────────────────────────────────
     MARQUEE — PAUSE ON HOVER (handled via CSS, JS for accessibility)
  ───────────────────────────────────────────────────────────────── */
  const marquee = document.querySelector(".marquee-track");
  if (marquee) {
    marquee.addEventListener("mouseenter", () => {
      marquee.style.animationPlayState = "paused";
    });
    marquee.addEventListener("mouseleave", () => {
      marquee.style.animationPlayState = "running";
    });
  }

  /* ─────────────────────────────────────────────────────────────────
     DUMBBELL EVENT LISTENER
  ───────────────────────────────────────────────────────────────── */
  document.addEventListener("dumbbellComplete", () => {
    console.log("[Mathi Fitness] Dumbbell assembled! 💪");
    // Could trigger analytics here
  });

  /* ─────────────────────────────────────────────────────────────────
     GSAP SCROLLTO PLUGIN FALLBACK
  ───────────────────────────────────────────────────────────────── */
  if (!gsap.plugins || !gsap.plugins.scrollTo) {
    // Fallback: native smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const target = document.querySelector(link.getAttribute("href"));
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  /* ─────────────────────────────────────────────────────────────────
     INIT ALL
  ───────────────────────────────────────────────────────────────── */
  function init() {
    initDumbbellAnimation();
    initStats();
    initGymVisualParallax();
    initTestimonials();
    initTrainers();
    initCTA();
    initMobileCTA();
    initScrollVelocity();

    // Initial ScrollTrigger refresh
    ScrollTrigger.refresh();
  }

  // Run after fonts + images loaded
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // Refresh on resize (debounced)
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      completeFired = false;
      ScrollTrigger.refresh(true);
    }, 250);
  });

})();
