// 如流 integration demo: while the section is on screen, Lulu pushes progress to 如流, asks for
// a decision, the user taps an option on the phone, the choice syncs back to the workspace and
// the task finishes. The resting (static) frame is the authored markup: the finished thread.
(() => {
  const section = document.querySelector("#im-bridge");
  if (!section) return;
  const scene = section.querySelector(".im-scene");
  const desk = scene.querySelector(".im-desk");
  const deskText = desk.querySelector(".im-desk-text");
  const sync = scene.querySelector(".im-sync");
  const [push, decide, done] = ["push", "decide", "done"].map((key) => scene.querySelector(`[data-msg="${key}"]`));
  const decideCard = decide.querySelector(".im-card-decide");
  const bar = push.querySelector(".im-bar i");
  const meta = push.querySelector(".im-card-meta");
  const metaHtml = meta.innerHTML;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const LOOP = 11000;
  let timers = [];

  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const pulse = (element, className, ms) => {
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
    at(ms, () => element.classList.remove(className));
  };

  const rest = () => {
    timers.forEach(clearTimeout);
    timers = [];
    scene.classList.remove("im-armed");
    [push, decide, done].forEach((msg) => msg.classList.add("is-in"));
    desk.classList.remove("is-waiting");
    desk.classList.add("is-complete");
    decideCard.classList.add("is-chosen");
    deskText.textContent = "全部完成，已推送到如流";
    bar.style.width = "66%";
    meta.innerHTML = metaHtml;
  };

  const play = () => {
    timers.forEach(clearTimeout);
    timers = [];
    if (reduce.matches) { rest(); return; }
    scene.classList.add("im-armed");
    [push, decide, done].forEach((msg) => msg.classList.remove("is-in"));
    desk.classList.remove("is-complete", "is-waiting");
    decideCard.classList.remove("is-chosen");
    deskText.textContent = "生成中 · 用户离开工位";
    bar.style.width = "33%";
    meta.innerHTML = "<span>1 / 3</span>正在生成首页";

    // 1. Progress push.
    at(600, () => pulse(sync, "is-sending", 950));
    at(1100, () => push.classList.add("is-in"));
    at(1900, () => { bar.style.width = "66%"; meta.innerHTML = metaHtml; });
    // 2. A decision is needed: the workspace pauses and asks via 如流.
    at(2900, () => { desk.classList.add("is-waiting"); deskText.textContent = "等待确认：按钮圆角规范"; pulse(sync, "is-sending", 950); });
    at(3400, () => decide.classList.add("is-in"));
    // 3. The user taps option 1 on the phone; the answer travels back.
    at(5000, () => pulse(decideCard, "is-tapping", 750));
    at(5250, () => decideCard.classList.add("is-chosen"));
    at(5700, () => { pulse(sync, "is-back", 950); desk.classList.remove("is-waiting"); deskText.textContent = "已收到确认，继续生成详情页"; });
    // 4. The task completes and the delivery lands in 如流.
    at(7300, () => { desk.classList.add("is-complete"); deskText.textContent = "全部完成，已推送到如流"; pulse(sync, "is-sending", 950); });
    at(7800, () => done.classList.add("is-in"));
    at(LOOP, play);
  };

  new IntersectionObserver(([entry]) => {
    if (scene.querySelector(".im-generation")) return;
    if (entry.isIntersecting) play();
    else rest();
  }, { threshold: 0.4 }).observe(scene);
  reduce.addEventListener("change", () => (reduce.matches ? rest() : null));

  // Scenario list ↔ phone cards.
  section.querySelectorAll(".im-points li").forEach((item) => {
    const focus = `focus-${item.dataset.focus}`;
    const on = () => { scene.classList.add(focus); item.classList.add("is-focus"); };
    const off = () => { scene.classList.remove(focus); item.classList.remove("is-focus"); };
    item.addEventListener("pointerenter", on);
    item.addEventListener("pointerleave", off);
    item.addEventListener("focus", on);
    item.addEventListener("blur", off);
  });

  rest();
  // The embedded generation flow owns this scene's timeline.
  const frame = scene.querySelector(".im-generation");
  if (frame) {
    let visible = false;
    let observer;
    const screen = scene.querySelector(".im-screen");
    const previewClose = scene.querySelector(".im-preview-close");
    const openHome = scene.querySelector(".im-open-home");
    const inputText = scene.querySelector(".im-input-text");
    const threadEl = scene.querySelector(".im-thread");
    const PLACEHOLDER = "输入消息";
    let storyTimers = [];
    let storyOn = false;
    let bubble = null;

    const stopStory = () => {
      storyTimers.forEach(clearTimeout);
      storyTimers = [];
      storyOn = false;
      screen.classList.remove("is-previewing");
      openHome.classList.remove("is-tapped");
      previewClose?.classList.remove("is-tapped");
      inputText.classList.remove("is-typing");
      inputText.textContent = PLACEHOLDER;
      bubble?.remove();
      bubble = null;
    };
    // 1) open the 首页 preview, 2) close it, 3) type and send a follow-up request.
    const startStory = () => {
      if (storyOn || reduce.matches) return;
      storyOn = true;
      const s = (ms, fn) => storyTimers.push(setTimeout(fn, ms));
      s(1300, () => openHome.classList.add("is-tapped"));
      s(1650, () => { openHome.classList.remove("is-tapped"); screen.classList.add("is-previewing"); });
      s(5400, () => previewClose?.classList.add("is-tapped"));
      s(5800, () => { previewClose?.classList.remove("is-tapped"); screen.classList.remove("is-previewing"); });
      const msg = "更换灵感区域卡片封面";
      s(6600, () => {
        inputText.textContent = "";
        inputText.classList.add("is-typing");
        [...msg].forEach((_, i) => s(i * 90, () => { inputText.textContent = msg.slice(0, i + 1); }));
      });
      s(6600 + msg.length * 90 + 500, () => {
        inputText.classList.remove("is-typing");
        inputText.textContent = PLACEHOLDER;
        bubble = document.createElement("p");
        bubble.className = "im-sent-bubble";
        bubble.textContent = msg;
        threadEl.append(bubble);
        threadEl.scrollTop = threadEl.scrollHeight;
      });
    };
    const syncPhone = () => {
      const stage = frame.contentDocument?.querySelector(".stage");
      if (!stage) return;
      const decideEl = stage.querySelector(".decide");
      const completed = stage.classList.contains("is-complete");
      const asking = stage.classList.contains("is-deciding");
      const q2 = decideEl.classList.contains("q2");
      const picked = decideEl.querySelector((q2 ? ".g2" : ".g1") + " .opt.picked");
      const chosen = Boolean(picked) || completed;
      scene.classList.add("im-armed");
      push.classList.toggle("is-in", stage.classList.contains("is-chat") || completed);
      decide.classList.toggle("is-in", asking || chosen);
      decideCard.classList.toggle("is-q2", q2);
      decideCard.classList.toggle("is-chosen", chosen);
      done.classList.toggle("is-in", completed);
      screen.classList.toggle("has-msgs", asking || chosen || completed);
      if (completed) startStory(); else stopStory();
    };
    const bindFrame = () => {
      observer?.disconnect();
      const stage = frame.contentDocument?.querySelector(".stage");
      if (!stage) return;
      observer = new MutationObserver(syncPhone);
      observer.observe(stage, {attributes:true,subtree:true,attributeFilter:["class"]});
      visible ? frame.contentWindow.genFlow?.play() : frame.contentWindow.genFlow?.rest();
      syncPhone();
    };
    frame.addEventListener("load", bindFrame);
    // Manual controls on top of the scripted pass.
    const closePreview = () => screen.classList.remove("is-previewing");
    openHome.addEventListener("click", () => screen.classList.add("is-previewing"));
    openHome.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") screen.classList.add("is-previewing"); });
    previewClose?.addEventListener("click", closePreview);
    scene.querySelector(".im-preview-back")?.addEventListener("click", closePreview);
    scene.addEventListener("keydown", (e) => { if (e.key === "Escape") closePreview(); });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      timers.forEach(clearTimeout);
      timers = [];
      if (visible) frame.contentWindow.genFlow?.play();
      else frame.contentWindow.genFlow?.rest();
    }, {threshold:0.25}).observe(scene);
    if (frame.contentWindow.genFlow) bindFrame();
  }
})();
