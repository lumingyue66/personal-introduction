(() => {
  // Cover art: one supplied photograph per skill, in order. Eager-loading keeps the rotated,
  // parallaxed cards from showing an empty cover when the browser skips a deferred image.
  const cover = (n) => `<img src="./assets/skill-cover-${n}.jpg" alt="" decoding="async">`;
  const covers = {
    clarification: cover(1),
    flow: cover(2),
    mapping: cover(3),
    design: cover(4),
    review: cover(5),
    maintain: cover(6),
  };


  const clarification = {
    phase: "Understand", title: "Requirement\nClarification", name: "需求澄清", cover: covers.clarification,
    detail: "识别需求中的缺失、冲突与模糊信息，判断是否需要用户确认。", tags: ["Missing", "Risk"],
  };
  const flow = {
    phase: "Plan", title: "Complex\nFlow Design", name: "复杂流程设计", cover: covers.flow,
    detail: "梳理角色、主流程、分支、异常与状态，构建完整任务流。", tags: ["Flow", "State"],
  };
  const mapping = {
    phase: "Structure", title: "Page\nMapping", name: "页面拆解", cover: covers.mapping,
    detail: "将 User Flow 转化为页面清单、页面关系与关键状态。", tags: ["Page Map", "IA"],
  };
  const design = {
    phase: "Design", title: "Design System\nMapping", name: "设计系统映射", cover: covers.design,
    detail: "基于 Design System 与历史 Pattern，匹配已有组件与设计规范。", tags: ["RAG", "Component"],
  };
  const review = {
    phase: "Review", title: "UX\nReview", name: "体验评审", cover: covers.review,
    detail: "检查需求覆盖、流程、状态反馈与设计规范一致性。", tags: ["Review", "Fix"],
  };
  const maintain = {
    phase: "Maintain", title: "PRD Change\nImpact", name: "需求变更影响分析", cover: covers.maintain,
    detail: "识别需求变化及影响范围，只重新执行受影响节点。", tags: ["Diff", "Impact"],
  };

  const stage = document.querySelector(".library-stage");
  for (const skill of [clarification, flow, mapping, design, review, maintain]) {
    const card = document.createElement("article");
    card.className = "library-card";
    const surface = document.createElement("div");
    surface.className = "library-surface";
    const cover = document.createElement("div");
    cover.className = "library-cover";
    cover.innerHTML = skill.cover;
    surface.append(cover);
    for (const [element, text] of [
      ["small", skill.phase], ["h3", skill.title], ["strong", skill.name], ["p", skill.detail],
    ]) {
      const line = document.createElement(element);
      line.textContent = text;
      surface.append(line);
    }
    const tags = document.createElement("footer");
    for (const tag of skill.tags) {
      const label = document.createElement("span");
      label.textContent = tag;
      tags.append(label);
    }
    surface.append(tags);
    card.append(surface);
    stage.append(card);
  }
})();
