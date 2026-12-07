// Shared timeline for the state demos shown in the homepage carousel.
// A page registers `stateDemo.define(run, { loop })`; the carousel calls `play()` when the tab
// becomes active and `rest()` when it leaves. Rest is the authored static design, so peeking
// neighbours, reduced motion and a missing script all show the same complete frame.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let embedded = false;
  try {
    embedded = Boolean(window.frameElement);
  } catch {
    embedded = true; // cross-origin parent: let it drive playback
  }

  let run = null;
  let loop = 10000;
  let timers = [];
  const added = []; // [element, className] applied during a run, undone on reset
  const texts = new Map(); // elements whose text a run rewrites → authored text
  const swaps = new Map(); // elements whose markup a run rewrites → authored markup

  const later = (ms, fn) => timers.push(setTimeout(fn, ms));

  const reset = () => {
    timers.forEach(clearTimeout);
    timers = [];
    added.splice(0).forEach(([element, className]) => element.classList.remove(className));
    texts.forEach((text, element) => {
      element.textContent = text;
      element.classList.remove("sd-typing");
    });
    swaps.forEach((markup, element) => { element.innerHTML = markup; });
    document.querySelectorAll(".sd-in").forEach((element) => element.classList.remove("sd-in"));
  };

  const remember = (element) => {
    if (!texts.has(element)) texts.set(element, element.textContent);
    return texts.get(element);
  };

  const tools = {
    at: later,
    show: (element) => element?.classList.add("sd-in"),
    on(element, className) {
      if (!element) return;
      element.classList.add(className);
      added.push([element, className]);
    },
    off: (element, className) => element?.classList.remove(className),
    pulse(element, className, ms) {
      tools.on(element, className);
      later(ms, () => tools.off(element, className));
    },
    text(element, value) {
      remember(element);
      element.textContent = value;
    },
    html(element, markup) {
      if (!swaps.has(element)) swaps.set(element, element.innerHTML);
      element.innerHTML = markup;
    },
    // Streams the authored text in small chunks, lingering on punctuation; returns the duration.
    type(element, start, { speed = 22 } = {}) {
      const chars = Array.from(remember(element));
      element.textContent = "";
      let time = start;
      later(time, () => element.classList.add("sd-typing"));
      for (let index = 0; index < chars.length;) {
        index = Math.min(chars.length, index + (index % 3 === 0 ? 2 : 1));
        const end = index;
        later(time, () => { element.textContent = chars.slice(0, end).join(""); });
        time += /[。，、；：！？～]/.test(chars[end - 1]) ? speed * 6 : speed;
      }
      later(time + 240, () => element.classList.remove("sd-typing"));
      return time - start;
    },
    count(element, from, to, start, duration) {
      remember(element);
      element.textContent = String(from);
      for (let value = from; value <= to; value += 1) {
        later(start + (duration * (value - from)) / Math.max(1, to - from), () => {
          element.textContent = String(value);
        });
      }
    },
  };

  const play = () => {
    // Snap reveal targets back to hidden without animating, then fade the next run in.
    root.classList.add("sd-reset");
    reset();
    if (!run || reduce.matches) {
      root.classList.remove("sd-reset", "sd-armed", "sd-outro");
      return;
    }
    root.classList.add("sd-armed");
    void root.offsetWidth;
    root.classList.remove("sd-reset", "sd-outro");
    run(tools);
    later(loop - 500, () => root.classList.add("sd-outro"));
    later(loop, play);
  };

  const rest = () => {
    reset();
    root.classList.remove("sd-armed", "sd-outro", "sd-reset");
  };

  reduce.addEventListener("change", () => (reduce.matches ? rest() : null));

  window.stateDemo = {
    define(fn, options = {}) {
      run = fn;
      loop = options.loop ?? loop;
      if (embedded) rest();
      else play();
    },
    play,
    rest,
  };
})();
