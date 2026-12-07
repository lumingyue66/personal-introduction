(() => {
  const section = document.querySelector("#identity-showcase");
  if (!section) return;

  const stage = section.querySelector(".state-viewport");
  const track = section.querySelector(".state-track");
  const panels = [...track.querySelectorAll(".state-panel")];
  const tabs = [...section.querySelectorAll(".identity-states [role='tab']")];
  const enabledTabs = tabs.filter((tab) => !tab.disabled);
  let activeIndex = 0;
  let pointerStartX = null;
  // Set once scroll-driven browsing is wired up; until then tabs switch in place.
  let goTo = null;

  const select = (tab, shouldFocus = false) => {
    if (tab.disabled) return;
    const nextIndex = enabledTabs.indexOf(tab);
    if (nextIndex < 0) return;

    enabledTabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("is-selected", selected);
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });
    // The white pill glides to the selected tab instead of jumping.
    const indicator = section.querySelector(".tab-indicator");
    if (indicator) {
      indicator.style.width = `${tab.offsetWidth}px`;
      indicator.style.transform = `translateX(${tab.offsetLeft}px)`;
    }

    const previousIndex = activeIndex;
    activeIndex = nextIndex;
    track.style.transform = `translateX(${-activeIndex * 1440}px)`;
    panels.forEach((panel, index) => {
      panel.classList.toggle("is-active", index === activeIndex);
      panel.classList.toggle("is-before", index < activeIndex);
      panel.classList.toggle("is-after", index > activeIndex);
      panel.inert = index !== activeIndex;
    });
    if (previousIndex !== activeIndex) stagger(panels[activeIndex], Math.sign(activeIndex - previousIndex));
    stage.dataset.activeState = tab.textContent.trim();
    syncDemos();
    if (shouldFocus) tab.focus();
  };

  // Each state page exposes `stateDemo`: only the active tab plays, and only while the
  // showcase is on screen; hidden neighbours rest on their finished frame.
  let onScreen = false;
  let playing = -1;
  const demoOf = (panel) => {
    try {
      return panel.querySelector("iframe").contentWindow?.stateDemo;
    } catch {
      return null;
    }
  };
  function syncDemos() {
    const target = onScreen ? activeIndex : -1;
    if (target === playing) return;
    panels.forEach((panel, index) => {
      const demo = demoOf(panel);
      if (!demo) return;
      if (index === target) demo.play();
      else if (index === playing || playing === -1) demo.rest();
    });
    playing = target;
  }
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    syncDemos();
  }, { threshold: 0.35 }).observe(stage);
  panels.forEach((panel, index) => {
    // A frame that loads after selection starts playing as soon as its script is ready.
    panel.querySelector("iframe").addEventListener("load", () => {
      if (index === playing) demoOf(panel)?.play();
    });
  });

  // Staggered arrival: while the track slides, the incoming page's layers trail behind it in
  // order (eyebrow → title → definition → demo → copy → each point), each starting further back
  // and settling a beat later, so the page assembles instead of moving as one slab.
  const reduceStagger = matchMedia("(prefers-reduced-motion: reduce)");
  const layers = [
    ".eyebrow",
    "h1",
    ".definition",
    ".scene, .demo-scene",
    ".copy h2, .identity-copy h2",
    ".copy .intro, .copy .copy-intro, .copy-description, .copy .tags, .copy > p",
    ".copy .point, .copy .principles li, .identity-point, .copy .decision-flow, .progress",
  ];
  function stagger(panel, direction) {
    if (reduceStagger.matches || !direction) return;
    const frame = panel.querySelector("iframe");
    let doc;
    try {
      doc = frame.contentDocument;
    } catch {
      return;
    }
    if (!doc?.body) return;
    const scale = frame.getBoundingClientRect().width / frame.offsetWidth || 1;
    const view = doc.defaultView;
    let order = 0;
    layers.forEach((selector) => {
      const elements = [...doc.querySelectorAll(selector)].filter((element) => {
        const style = view.getComputedStyle(element);
        return style.visibility !== "hidden" && style.display !== "none" && style.opacity !== "0";
      });
      elements.forEach((element) => {
        // Visual offset grows with depth (40px → ~170px on screen), converted to iframe units.
        const offset = (direction * (40 + order * 18)) / scale;
        element.getAnimations?.().forEach((animation) => animation.id === "stagger" && animation.cancel());
        const animation = element.animate(
          [
            { transform: `translateX(${offset}px)`, opacity: 0 },
            { opacity: 1, offset: 0.45 },
            { transform: "translateX(0)", opacity: 1 },
          ],
          { duration: 820 + order * 30, delay: 60 + order * 55, easing: "cubic-bezier(.16, 1, .3, 1)", fill: "backwards" },
        );
        animation.id = "stagger";
        order += 1;
      });
    });
  }

  const selectIndex = (index, shouldFocus = false) => {
    const boundedIndex = Math.max(0, Math.min(index, enabledTabs.length - 1));
    if (goTo) goTo(boundedIndex, shouldFocus);
    else select(enabledTabs[boundedIndex], shouldFocus);
  };

  enabledTabs.forEach((tab, index) => {
    tab.tabIndex = index === activeIndex ? 0 : -1;
  });

  enabledTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectIndex(index));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;

      event.preventDefault();
      const nextIndex =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? enabledTabs.length - 1
            : (index + (event.key === "ArrowRight" ? 1 : -1) + enabledTabs.length) % enabledTabs.length;

      selectIndex(nextIndex, true);
    });
  });

  // Drags may start inside a same-origin iframe, so screenX is the shared coordinate.
  const startDrag = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerStartX = event.screenX;
    stage.classList.add("is-dragging");
  };

  const endDrag = (event) => {
    if (pointerStartX === null) return;
    const distance = event.screenX - pointerStartX;
    pointerStartX = null;
    stage.classList.remove("is-dragging");
    if (Math.abs(distance) < 70) return;
    event.view?.getSelection?.()?.removeAllRanges();
    selectIndex(activeIndex + (distance < 0 ? 1 : -1), true);
  };

  const cancelDrag = () => {
    pointerStartX = null;
    stage.classList.remove("is-dragging");
  };

  const bindDrag = (target) => {
    target.addEventListener("pointerdown", startDrag);
    target.addEventListener("pointerup", endDrag);
    target.addEventListener("pointercancel", cancelDrag);
  };

  bindDrag(stage);
  window.addEventListener("pointerup", endDrag);

  // ── Scroll-driven browsing ─────────────────────────────────────────
  // The showcase pins while the page scrolls through it; each stretch of scroll advances one
  // step. The task tab spends two steps (过程可见 → 变化可控). Clicks, drags and arrow keys
  // scroll to the matching step, so scrolling and tapping always agree.
  const scroller = section.closest(".state-scroller");
  const nav = section.querySelector(".identity-states");
  const hintCount = section.querySelector(".state-hint-count");
  const taskIndex = panels.findIndex((panel) => panel.classList.contains("state-panel-task"));
  const steps = enabledTabs.flatMap((tab, index) => (
    index === taskIndex ? [{ tab: index, control: false }, { tab: index, control: true }] : [{ tab: index }]
  ));
  const firstStep = (tabIndex) => steps.findIndex((step) => step.tab === tabIndex);
  const SECTION_HEIGHT = 920;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let fit = 1;
  let stepSize = 400;
  let currentStep = 0;
  let pendingStep = null;
  let pendingTimer = 0;

  const taskView = () => {
    try {
      return panels[taskIndex]?.querySelector("iframe").contentWindow?.taskView;
    } catch {
      return null;
    }
  };

  const layout = () => {
    if (!scroller) return;
    // Scale the whole showcase so it fits the window while pinned.
    fit = Math.min(1, window.innerHeight / SECTION_HEIGHT);
    section.style.zoom = String(fit);
    stepSize = Math.max(320, window.innerHeight * 0.55);
    scroller.style.height = `${SECTION_HEIGHT * fit + (steps.length - 1) * stepSize}px`;
  };

  const metrics = () => {
    const top = scroller.getBoundingClientRect().top + window.scrollY;
    const travel = Math.max(1, scroller.offsetHeight - SECTION_HEIGHT * fit);
    return { top, travel };
  };

  const applyStep = (index) => {
    currentStep = index;
    const step = steps[index];
    if (step.tab !== activeIndex) select(enabledTabs[step.tab]);
    if (step.tab === taskIndex) taskView()?.set(Boolean(step.control));
    section.classList.toggle("is-last-step", index === steps.length - 1);
    if (hintCount) hintCount.textContent = `${String(step.tab + 1).padStart(2, "0")} / ${String(enabledTabs.length).padStart(2, "0")}`;
  };

  let frame = 0;
  const onScroll = () => {
    frame = 0;
    if (!scroller) return;
    const { top, travel } = metrics();
    const progress = Math.max(0, Math.min(1, (window.scrollY - top) / travel));
    nav.style.setProperty("--p", progress.toFixed(4));
    const index = Math.round(progress * (steps.length - 1));
    // While a click-triggered scroll is gliding past other steps, hold until it lands.
    if (pendingStep !== null) {
      if (index !== pendingStep) return;
      pendingStep = null;
    }
    if (index !== currentStep) applyStep(index);
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(onScroll); };

  goTo = (tabIndex, shouldFocus = false) => {
    const bounded = Math.max(0, Math.min(tabIndex, enabledTabs.length - 1));
    const index = firstStep(bounded);
    select(enabledTabs[bounded], shouldFocus);
    applyStep(index);
    if (!scroller) return;
    const { top, travel } = metrics();
    pendingStep = index;
    clearTimeout(pendingTimer);
    pendingTimer = setTimeout(() => { pendingStep = null; }, 1500);
    window.scrollTo({ top: top + (index / (steps.length - 1)) * travel, behavior: reduceMotion.matches ? "auto" : "smooth" });
  };

  layout();
  window.addEventListener("resize", () => { layout(); queue(); });
  window.addEventListener("scroll", queue, { passive: true });
  // Keep the task tab's own 过程可见/变化可控 toggle in step with the scroll position.
  panels[taskIndex]?.querySelector("iframe").addEventListener("load", () => {
    const step = steps[currentStep];
    if (step.tab === taskIndex) taskView()?.set(Boolean(step.control));
  });
  panels.forEach((panel) => {
    const frame = panel.querySelector("iframe");
    const bindFrame = () => {
      try {
        bindDrag(frame.contentWindow);
      } catch {
        // Cross-origin frames keep their own pointer handling.
      }
    };
    frame.addEventListener("load", bindFrame);
    if (frame.contentDocument?.readyState === "complete") bindFrame();
  });

  select(enabledTabs[activeIndex]);
  queue();
})();
