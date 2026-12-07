(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  // Without IntersectionObserver nothing would ever be revealed, so leave the page static.
  if (reduce.matches || !("IntersectionObserver" in window)) return;

  // Blocks that fade/rise in on entry, grouped so each group can stagger.
  const groups = [
    ["#project-objectives .story-banner"],
    ["#project-objectives > .story-title"],
    ["#project-objectives .mode-cards article"],
    ["#agent-architecture .agent-board"],
    ["#agent-architecture .agent-principles article"],
    ["#decision-boundary .story-title", "#decision-boundary .story-desc"],
    ["#decision-boundary .boundary-cards article"],
    ["#rag-design .story-eyebrow", "#rag-design .story-title", "#rag-design .story-desc"],
    ["#skill-library .story-eyebrow", "#skill-library .story-title", "#skill-library .story-desc"],
    ["#skill-library .library-card"],
    ["#identity-showcase"],
  ];

  // Large blocks (iframes, full boards) skip the focus blur; it is costly at that size.
  const heavy = ["#identity-showcase", ".agent-board"];

  const targets = [];
  for (const selectors of groups) {
    const groupItems = [];
    for (const selector of selectors) {
      document.querySelectorAll(selector).forEach((element) => {
        if (element.closest("#context-problem")) return; // has its own reveal
        element.classList.add("sm-reveal");
        // Cards carry their own rotation transform; only fade them so the tilt survives.
        if (!element.classList.contains("library-card")) element.classList.add("sm-rise");
        if (!heavy.some((match) => element.matches(match))) element.classList.add("sm-blur");
        groupItems.push(element);
      });
    }
    groupItems.forEach((element, index) => {
      element.style.setProperty("--sm-delay", `${(index * 0.08).toFixed(2)}s`);
      targets.push(element);
    });
  }

  // Once an element has landed, hand it the fast hover transitions.
  targets.forEach((element) => {
    element.addEventListener("transitionend", (event) => {
      if (event.target === element && event.propertyName === "opacity" && element.classList.contains("sm-in")) {
        element.classList.add("sm-done");
      }
    });
  });

  // Reveal on entry; only reset when an element drops back below the fold, so content
  // already read stays put while scrolling back up and replays on the way down.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) entry.target.classList.add("sm-in");
        else if (entry.boundingClientRect.top > 0) entry.target.classList.remove("sm-in", "sm-done");
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );
  targets.forEach((element) => observer.observe(element));

  // RAG diagram plays as one sequence (hub → branches → sources → live flow), replaying like the reveals.
  const rag = document.querySelector("#rag-design .rag-canvas");
  if (rag) {
    new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) rag.classList.add("rag-in");
        else if (entry.boundingClientRect.top > 0) rag.classList.remove("rag-in");
      },
      { threshold: 0.35 },
    ).observe(rag);
  }

  // Hero depth: the light field and the monitor ease toward the pointer in opposite directions.
  const hero = document.querySelector(".hero");
  const aura = hero?.querySelector(".hero-aura");
  const machine = hero?.querySelector(".machine");
  if (hero && aura && machine && matchMedia("(pointer: fine)").matches) {
    const goal = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let easing = 0;
    const step = () => {
      now.x += (goal.x - now.x) * 0.06;
      now.y += (goal.y - now.y) * 0.06;
      aura.style.transform = `translate3d(${(now.x * 28).toFixed(2)}px, ${(now.y * 20).toFixed(2)}px, 0)`;
      machine.style.transform = `translate3d(${(now.x * -10).toFixed(2)}px, ${(now.y * -6).toFixed(2)}px, 0)`;
      easing = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > 0.001 ? requestAnimationFrame(step) : 0;
    };
    const aim = (x, y) => {
      goal.x = x;
      goal.y = y;
      if (!easing) easing = requestAnimationFrame(step);
    };
    hero.addEventListener("pointermove", (event) => {
      const box = hero.getBoundingClientRect();
      aim((event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.5);
    });
    hero.addEventListener("pointerleave", () => aim(0, 0));
  }

  // A soft colour glow trails the pointer with easing inside the hero and the architecture band.
  const trailGlow = (host, glow, xVar, yVar) => {
    if (!host || !glow || !matchMedia("(pointer: fine)").matches) return;
    const goal = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let trailing = 0;
    const follow = () => {
      now.x += (goal.x - now.x) * 0.08;
      now.y += (goal.y - now.y) * 0.08;
      glow.style.setProperty(xVar, `${now.x.toFixed(1)}px`);
      glow.style.setProperty(yVar, `${now.y.toFixed(1)}px`);
      trailing = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > 0.5 ? requestAnimationFrame(follow) : 0;
    };
    host.addEventListener("pointerenter", (event) => {
      const box = host.getBoundingClientRect();
      // Start under the pointer so the glow fades in place instead of sweeping in from a corner.
      now.x = goal.x = event.clientX - box.left;
      now.y = goal.y = event.clientY - box.top;
      follow();
      host.classList.add("is-pointing");
    });
    host.addEventListener("pointermove", (event) => {
      const box = host.getBoundingClientRect();
      goal.x = event.clientX - box.left;
      goal.y = event.clientY - box.top;
      if (!trailing) trailing = requestAnimationFrame(follow);
    });
    host.addEventListener("pointerleave", () => host.classList.remove("is-pointing"));
    // Moves over an embedded page land in the iframe, so keep following from there too.
    host.querySelectorAll("iframe").forEach((frame) => {
      const bind = () => {
        try {
          frame.contentWindow.addEventListener("pointermove", (event) => {
            const box = host.getBoundingClientRect();
            const inner = frame.getBoundingClientRect();
            goal.x = inner.left + event.clientX - box.left;
            goal.y = inner.top + event.clientY - box.top;
            host.classList.add("is-pointing");
            if (!trailing) trailing = requestAnimationFrame(follow);
          });
        } catch {
          // Cross-origin frames keep their own pointer handling.
        }
      };
      frame.addEventListener("load", bind);
      if (frame.contentDocument?.readyState === "complete") bind();
    });
  };
  trailGlow(hero, hero?.querySelector(".hero-cursor"), "--hx", "--hy");
  const band = document.querySelector("#agent-architecture");
  trailGlow(band, band?.querySelector(".arch-cursor"), "--ax", "--ay");

  // Gentle counter-scroll on a decorative layer.
  const layers = [
    [document.querySelector("#rag-design"), document.querySelector("#rag-design .rag-branches")],
  ].filter(([host]) => host);

  let frame = 0;
  const drift = () => {
    frame = 0;
    const middle = window.innerHeight / 2;
    for (const [host] of layers) {
      const box = host.getBoundingClientRect();
      if (box.bottom < -200 || box.top > window.innerHeight + 200) continue;
      const offset = (box.top + box.height / 2 - middle) * 0.035;
      host.style.setProperty("--sm-shift", `${Math.max(-14, Math.min(14, offset)).toFixed(2)}px`);
    }
  };
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(drift);
  };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  queue();
})();
