// Declarative lists keep the static design separate from future animation logic.
const modes = [
  { label: "竞品洞察", icon: "insight.svg", selected: false },
  { label: "界面设计", icon: "interface.svg", selected: true },
  { label: "资产沉淀", icon: "assets.svg", selected: false },
];
document.querySelector(".dialog-modes").innerHTML = modes.map(({ label, icon, selected }) =>
  `<button type="button" class="mode-button${selected ? " is-selected" : ""}" aria-pressed="${selected}"><img src="./assets/${icon}" alt="" />${label}</button>`
).join("");

const shortcuts = [
  { label: "需求链接", path: '<rect x="2" y="4" width="20" height="16" rx="4"/><path d="M6 9h12M6 13h7"/>' },
  { label: "CR 链接", path: '<path d="M7 3v18M7 9c9 0 10-2 10-6M7 17c9 0 10-2 10-6"/><circle cx="7" cy="4" r="2"/>' },
  { label: "竞对参考", path: '<path d="M12 2a9 9 0 1 0 0 18h2a2 2 0 0 0 0-4h-1a2 2 0 0 1 0-4h4a5 5 0 0 0 4-5c-1-3-5-5-9-5Z"/><path d="M7 7h.01M12 5h.01M6 12h.01"/>' },
];
document.querySelector(".quick-actions").innerHTML = shortcuts.map(({ label, path }) =>
  `<button class="quick-action" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg><span>${label}</span></button>`
).join("");

const points = [
  { title: "固定身份", description: "统一使用「Lulu，你的 AI 设计协作伙伴」，保持名称、定位和表达一致。" },
  { title: "能力速览", description: "用竞品洞察、需求梳理、界面设计、资产沉淀等任务入口说明能力，提供可直接使用的示例。" },
  { title: "可达支持", description: "提供使用帮助与反馈入口，帮助用户知道遇到问题时如何继续。" },
  { title: "适度解释实现", description: "默认用任务语言沟通；用户询问技术信息时如实说明可公开信息，内部指令和凭据保持隔离。" },
];
const pointsContainer = document.querySelector(".identity-points");
pointsContainer.innerHTML = points.map(({ title, description }, index) =>
  `<section class="identity-point${index === 0 ? " is-expanded" : ""}">
    <h3><button type="button" class="point-trigger" aria-expanded="${index === 0}" aria-controls="point-description-${index}">${title}</button></h3>
    <p id="point-description-${index}"${index === 0 ? "" : " hidden"}>${description}</p>
  </section>`
).join("");

const pointElements = [...pointsContainer.querySelectorAll(".identity-point")];
function expandPoint(activePoint) {
  pointElements.forEach((point) => {
    const expanded = point === activePoint;
    point.classList.toggle("is-expanded", expanded);
    point.querySelector(".point-trigger").setAttribute("aria-expanded", String(expanded));
    point.querySelector("p").hidden = !expanded;
  });
}
pointElements.forEach((point) => {
  point.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch") expandPoint(point);
  });
  point.querySelector(".point-trigger").addEventListener("focus", () => expandPoint(point));
  point.querySelector(".point-trigger").addEventListener("click", () => expandPoint(point));
});

// Stable hooks for future timelines. The original homepage animation is not loaded here.
window.identityCard = {
  layers: Object.fromEntries([...document.querySelectorAll("[data-layer]")].map(
    (element) => [element.dataset.layer, element]
  )),
  input: document.querySelector("#identity-prompt"),
};

document.querySelector(".reply-actions").innerHTML = ["竞品洞察", "需求梳理", "生成设计"].map(
  (label) => `<button type="button">${label}</button>`
).join("");

// One clock drives every stage, preventing timer drift between typing and transitions.
const demoInput = window.identityCard.input;
const demoPrompt = demoInput.placeholder;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const panel = document.querySelector(".dialog-panel");
const composer = document.querySelector(".composer");
const cursor = document.querySelector(".demo-cursor");
const question = "你是谁？";
const reply = panel.querySelector(".assistant-reply");
const replyLines = [...reply.querySelectorAll("p")];
const replyText = replyLines.map((line) => Array.from(line.textContent));
const replyButtons = [...reply.querySelectorAll(".reply-actions button")];
const sendButton = composer.querySelector(".send-button");
let replying = false;
let replyStopped = false;
let animationFrame = 0;
let replyFrame = 0;
let autoplay = false;
let sent = false;
let active = false;
let lastClick = "";

function stopDemo() {
  autoplay = false;
  window.cancelAnimationFrame(animationFrame);
  window.cancelAnimationFrame(replyFrame);
  replyFrame = 0;
  replying = false;
  composer.classList.remove("is-replying");
  sendButton.setAttribute("aria-label", "发送需求");
  reply.setAttribute("aria-busy", "false");
  animationFrame = 0;
  cursor.style.opacity = "0";
  composer.classList.remove("is-active");
  demoInput.placeholder = demoPrompt;
  // A real visitor takes ownership of the input; clear only the scripted value.
  if (active && !sent) demoInput.value = "";
  active = false;
  composer.classList.toggle("has-value", Boolean(demoInput.value.trim()));
}

function clickCursor(key) {
  if (lastClick === key) return;
  lastClick = key;
  cursor.classList.remove("is-clicking");
  void cursor.offsetWidth;
  cursor.classList.add("is-clicking");
}

function showChat(text) {
  sent = true;
  panel.classList.add("is-chat");
  panel.querySelector(".user-message").textContent = text;
  panel.querySelector(".user-message").setAttribute("aria-hidden", "false");
  demoInput.value = "";
  demoInput.placeholder = demoPrompt;
  composer.classList.remove("has-value", "is-active");
}

function showReply(progress = 1) {
  if (replyStopped) return;
  panel.classList.add("has-reply");
  replying = progress < 1;
  composer.classList.toggle("is-replying", replying);
  sendButton.setAttribute("aria-label", replying ? "停止生成" : "发送需求");
  reply.setAttribute("aria-hidden", "false");
  reply.setAttribute("aria-busy", String(progress < 1));
  const totalCharacters = replyText.reduce((sum, line) => sum + line.length, 0);
  let remaining = Math.floor(Math.min(1, progress / .68) * totalCharacters);
  replyLines.forEach((line, index) => {
    line.textContent = replyText[index].slice(0, Math.max(0, remaining)).join("");
    remaining -= replyText[index].length;
  });
  replyButtons.forEach((button, index) => {
    const visible = progress >= .72 + index * .1;
    button.classList.toggle("is-visible", visible);
    button.disabled = !visible;
    button.setAttribute("aria-hidden", String(!visible));
  });
}

function streamReply() {
  replyStopped = false;
  if (reducedMotion.matches) { showReply(); return; }
  const startedAt = performance.now();
  function renderReply(now) {
    const progress = Math.min(1, (now - startedAt) / 1600);
    showReply(progress);
    replyFrame = progress < 1 ? window.requestAnimationFrame(renderReply) : 0;
  }
  showReply(0);
  replyFrame = window.requestAnimationFrame(renderReply);
}

// Timeline (ms): type the placeholder hint, move to the input, type the question, send, then
// stream the reply at reading pace and hold the finished answer before looping.
const CYCLE = 8200;
const REPLY_AT = 3000;
const REPLY_FOR = 1600;

function startDemo() {
  stopDemo();
  autoplay = true;
  replyStopped = false;
  replying = false;
  composer.classList.remove("is-replying");
  sendButton.setAttribute("aria-label", "发送需求");
  sent = false;
  active = false;
  lastClick = "";
  panel.classList.remove("is-chat", "has-reply");
  panel.querySelector(".user-message").setAttribute("aria-hidden", "true");
  panel.querySelector(".assistant-reply").setAttribute("aria-hidden", "true");
  demoInput.value = "";
  if (reducedMotion.matches) {
    demoInput.placeholder = demoPrompt;
    showChat(question);
    showReply();
    return;
  }
  const startedAt = performance.now();
  demoInput.placeholder = "";
  function render(now) {
    const elapsed = now - startedAt;
    // Leave the completed reply readable before restarting the cycle.
    if (elapsed >= CYCLE) {
      startDemo();
      return;
    }
    if (elapsed < 1000) {
      const count = Math.floor(Math.min(1, elapsed / 900) * Array.from(demoPrompt).length);
      demoInput.placeholder = Array.from(demoPrompt).slice(0, count).join("");
    } else if (elapsed < 2700) {
      if (!active) {
        active = true;
        composer.classList.add("is-active");
      }
      demoInput.placeholder = "";
      demoInput.value = question.slice(0, Math.floor(Math.max(0, Math.min(1, (elapsed - 1250) / 850)) * question.length));
      composer.classList.toggle("has-value", Boolean(demoInput.value));
      if (elapsed >= 1200) clickCursor("input");
    } else if (!sent) {
      clickCursor("send");
      showChat(question);
    }
    if (elapsed >= REPLY_AT) showReply(Math.min(1, (elapsed - REPLY_AT) / REPLY_FOR));
    panel.classList.toggle("is-outro", elapsed >= CYCLE - 450);

    // Cursor coordinates are relative to the panel, so resizing keeps targets aligned.
    const ease = (value) => { const t = Math.max(0, Math.min(1, value)); return t * t * (3 - 2 * t); };
    let x = .63;
    let y = .65;
    if (elapsed < 1250) {
      const progress = ease((elapsed - 650) / 550);
      x += (.13 - x) * progress;
      y += (.57 - y) * progress;
    } else {
      const progress = ease((elapsed - 2150) / 500);
      x = .13 + (.875 - .13) * progress;
      y = .57 + (.74 - .57) * progress;
    }
    cursor.style.transform = `translate(${x * panel.clientWidth}px, ${y * panel.clientHeight}px)`;
    cursor.style.opacity = elapsed < 650 ? "0" : String(Math.min(1, (elapsed - 650) / 150) * (1 - ease((elapsed - 2800) / 200)));
    animationFrame = window.requestAnimationFrame(render);
  }
  animationFrame = window.requestAnimationFrame(render);
}
demoInput.addEventListener("focus", stopDemo);
demoInput.addEventListener("input", () => {
  stopDemo();
  composer.classList.toggle("has-value", Boolean(demoInput.value.trim()));
});
reducedMotion.addEventListener("change", (event) => {
  if (event.matches) { stopDemo(); showChat(question); showReply(); }
});
window.addEventListener("pagehide", stopDemo);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    window.cancelAnimationFrame(animationFrame);
    window.cancelAnimationFrame(replyFrame);
    animationFrame = 0;
    replyFrame = 0;
  } else if (autoplay) {
    startDemo();
  }
});
window.identityCard.play = startDemo;
window.identityCard.stop = stopDemo;
// The homepage carousel drives playback through the shared demo hooks.
window.stateDemo = {
  play: startDemo,
  rest() {
    stopDemo();
    panel.classList.remove("is-outro");
    showChat(question);
    showReply();
  },
};
let embeddedFrame = false;
try {
  embeddedFrame = Boolean(window.frameElement);
} catch {
  embeddedFrame = true;
}
if (embeddedFrame) window.stateDemo.rest();
else if (location.hash !== "#embedded") startDemo();

document.querySelector(".composer").addEventListener("submit", (event) => {
  event.preventDefault();
  if (replying) {
    autoplay = false;
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    replyStopped = true;
    replying = false;
    window.cancelAnimationFrame(replyFrame);
    replyFrame = 0;
    reply.setAttribute("aria-busy", "false");
    composer.classList.remove("is-replying");
    sendButton.setAttribute("aria-label", "发送需求");
    return;
  }
  const text = demoInput.value.trim();
  if (!text) return;
  stopDemo();
  showChat(text);
  streamReply();
  document.querySelector(".dialog-panel").dispatchEvent(new CustomEvent("lulu:submit", {
    bubbles: true,
    detail: { text },
  }));
});
