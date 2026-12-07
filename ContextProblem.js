const problems = [
  {
    label: "01 / ALIGNMENT",
    title: "需求传递中，上下文容易丢失",
    description: "PRD 描述功能，却未必说明目标、角色权限与异常分支。产品、设计和研发各自补充理解，容易在后续评审中反复对齐。",
  },
  {
    label: "02 / REPETITION",
    title: "重复执行挤占设计判断的时间",
    description: "表单、列表与配置页存在可复用模式，但组件匹配、状态补齐和规范检查仍需逐项完成，相似页面重复投入。",
  },
  {
    label: "03 / CHANGE",
    title: "需求变化后，影响范围难追踪",
    description: "一个字段、权限或流程的变化，可能影响多个页面和状态。如果缺少需求与设计的关联记录，修改容易遗漏，检查也依赖记忆。",
  },
];

document.querySelector("#problem-cards").replaceChildren(
  ...problems.map(({ label, title, description }) => {
    const card = document.createElement("article");
    card.className = "problem-card";
    for (const [tag, className, text] of [
      ["p", "problem-label", label],
      ["h3", "problem-title", title],
      ["p", "problem-description", description],
    ]) {
      const element = document.createElement(tag);
      element.className = className;
      element.textContent = text;
      card.append(element);
    }
    return card;
  }),
);

// Reveal the section in sequence on entry; reset once it fully leaves so it replays on return.
(() => {
  const section = document.querySelector("#context-problem");
  if (!section || !("IntersectionObserver" in window)) return; // keep content visible without IO
  const steps = [
    ".context-eyebrow",
    ".context-heading h2",
    ".context-intro",
    ".problem-card",
    ".context-conclusion",
  ];
  let order = 0;
  for (const selector of steps) {
    section.querySelectorAll(selector).forEach((element) => {
      element.classList.add("reveal");
      // Cards have their own hover transform, so they only fade.
      if (!element.classList.contains("problem-card")) element.classList.add("reveal-rise");
      element.style.setProperty("--reveal-delay", `${order * 0.12}s`);
      order += 1;
    });
  }

  new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.2) section.classList.add("is-visible");
      else if (!entry.isIntersecting) section.classList.remove("is-visible");
    },
    { threshold: [0, 0.2] },
  ).observe(section);
})();
