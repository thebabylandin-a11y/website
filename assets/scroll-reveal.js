(function () {
  "use strict";

  const hasGsap = Boolean(window.gsap && window.ScrollTrigger);
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const isMobile = window.matchMedia("(max-width: 720px)").matches;

  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  const reveal = (elements, options = {}) => {
    const targets = hasGsap
      ? gsap.utils.toArray(elements).filter(Boolean)
      : Array.from(elements || []).filter(Boolean);
    if (!targets.length) return;

    const trigger = options.trigger || targets[0];
    const distance = prefersReducedMotion
      ? 0
      : (options.distance ?? 40) * (isMobile ? 0.9 : 1);
    const fromOpacity = prefersReducedMotion ? 0.9 : (options.opacity ?? 0.56);
    const duration = prefersReducedMotion
      ? 0.28
      : Math.min(options.duration ?? 0.9, isMobile ? 0.78 : Infinity);
    const stagger = isMobile
      ? Math.min(options.stagger || 0, 0.09)
      : options.stagger || 0;

    if (!hasGsap) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          targets.forEach((target, index) => {
            target.style.visibility = "visible";
            const from = {
              opacity: fromOpacity,
              transform: `translate3d(0, ${distance}px, 0)`,
            };
            const to = { opacity: 1, transform: "translate3d(0, 0, 0)" };
            if (options.mask && !prefersReducedMotion) {
              from.clipPath = options.maskFrom;
              to.clipPath = options.maskTo;
            }
            target.animate([from, to], {
              duration: duration * 1000,
              delay: stagger * index * 1000,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              fill: "both",
            });
          });
          observer.disconnect();
        },
        { threshold: 0.01, rootMargin: "0px 0px -5% 0px" },
      );

      targets.forEach((target) => (target.style.visibility = "hidden"));
      observer.observe(trigger);
      return;
    }

    const hiddenState = {
      visibility: "hidden",
      opacity: fromOpacity,
      y: distance,
      ...(options.mask && !prefersReducedMotion
        ? { clipPath: options.maskFrom }
        : {}),
    };
    const revealedState = {
      visibility: "visible",
      opacity: 1,
      y: 0,
      ...(options.mask && !prefersReducedMotion
        ? { clipPath: options.maskTo }
        : {}),
    };

    let played = false;
    const tween = gsap.fromTo(
      targets,
      { ...hiddenState, immediateRender: false },
      {
        ...revealedState,
        duration,
        stagger,
        ease: options.ease || "power3.out",
        clearProps: "willChange",
        onStart: () =>
          targets.forEach(
            (target) => (target.style.willChange = "opacity, transform"),
          ),
        paused: true,
      },
    );

    const play = () => {
      if (played) return;
      played = true;
      tween.play(0);
    };

    ScrollTrigger.create({
      trigger,
      start: options.start || "top 92%",
      once: true,
      invalidateOnRefresh: true,
      onEnter: play,
      // Restored scroll positions and late-loading content can put a trigger
      // past its start line before ScrollTrigger sees a normal enter event.
      onRefresh: (self) => {
        if (
          self.progress > 0 ||
          self.trigger.getBoundingClientRect().top <= window.innerHeight
        ) {
          play();
        }
      },
    });
  };

  // The hero is visible on arrival, so reveal its copy and phone as two columns.
  const hero = document.querySelector(".hero");
  if (hero) {
    reveal(hero.querySelectorAll(".hero-grid > *"), {
      trigger: hero,
      stagger: 0.12,
      distance: 28,
      opacity: 0.82,
      duration: 0.84,
    });
  }

  // Section introductions glide up with a little more travel than card content.
  document.querySelectorAll("main section").forEach((section) => {
    const heading = section.querySelector(
      ":scope > .wrap > .section-head, .app-copy, .ira > :first-child, .faq-hero .wrap, .faq-category > h2",
    );
    if (heading) {
      reveal(heading, {
        trigger: heading,
        distance: 46,
        opacity: 0.48,
        duration: 0.98,
      });
    }
  });

  // Cards travel a shorter distance and arrive in a calm, sequential rhythm.
  document
    .querySelectorAll(
      ".stage-grid, .feature-list, .ecosystem-grid, .trust-grid, .footer-grid, .faq-category",
    )
    .forEach((group) => {
      const cards = group.matches(".faq-category")
        ? group.querySelectorAll(".faq-item")
        : group.children;
      reveal(cards, {
        trigger: group,
        stagger: 0.12,
        distance: 38,
        opacity: 0.5,
        duration: 0.88,
        ease: "power2.out",
      });
    });

  // Large app and brand visuals use a longer, more fluid lift.
  reveal(
    document.querySelectorAll(
      ".app-screens, .ira-visual, .about-strip > *, .download > *",
    ),
    { distance: 54, opacity: 0.46, duration: 1.04 },
  );

  // Journey art and ecosystem icons are uncovered upward as they settle in.
  reveal(document.querySelectorAll(".stage-art"), {
    distance: 30,
    opacity: 0.58,
    duration: 0.96,
    mask: true,
    maskFrom: "inset(0 0 100% 0 round 50%)",
    maskTo: "inset(0 0 0% 0 round 50%)",
    ease: "power2.out",
  });

  reveal(document.querySelectorAll(".eco-icon img"), {
    distance: 32,
    opacity: 0.52,
    duration: 0.9,
    mask: true,
    maskFrom: "inset(0 0 100% 0)",
    maskTo: "inset(0 0 0% 0)",
    ease: "power2.out",
  });

  if (hasGsap) {
    ScrollTrigger.refresh();
    window.addEventListener("load", () => ScrollTrigger.refresh(), {
      once: true,
    });
  }
})();
