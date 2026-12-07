(() => {
  const stage = document.querySelector(".stage");
  const icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="4" width="14" height="13" rx="3"/><rect x="7" y="8" width="14" height="13" rx="3"/><path d="M10 12h7M10 16h5"/></svg>';
  const thumb = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M6 8 9 3c1-1 2 0 2 1v4h5l-2 9H6ZM2 8h4v9H2Z"/></svg>';
  const names = ["百度APP首页", "编辑器", "灵感卡"];
  const summary = document.createElement("section");
  summary.className = "complete-summary";
  summary.innerHTML = `<p class="complete-thinking">思考完成 24秒 <span>›</span></p>
    <p class="complete-copy">搞定！已完成【首页改版】设计稿生成。</p>
    <h3>三份产出物</h3><p class="complete-help">支持逐个查看，局部调优，下载、分享</p>
    <ul class="complete-list">${names.map(n => `<li>${icon}<span>${n}</span><span class="locate">⌖</span></li>`).join("")}</ul>
    <div class="complete-reactions">${thumb}<span style="transform:rotate(180deg);display:flex">${thumb}</span></div>
    <p class="complete-next">告诉Lulu下一步想做什么？</p><p class="complete-sync">已同步到如流</p>`;
  document.querySelector(".done-card").before(summary);
  const workspace = document.createElement("section");
  workspace.className = "results-workspace";
  workspace.setAttribute("aria-label", "生成结果列表");
  const download = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3v12m-5-5 5 5 5-5M3 14v6h18v-6"/></svg>';
  const share = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 16V3m-5 5 5-5 5 5M4 12v9h16v-9"/></svg>';
  const expand = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 4h6v6M10 20H4v-6"/></svg>';
  const close = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m6 6 12 12M18 6 6 18"/></svg>';
  workspace.innerHTML = `<div class="completion-actions"><div class="completion-action">${download}${share}<span>分享</span></div><div class="completion-action">${expand}${close}</div></div>
    ${["DeliveryPhoto.svg", "DeliveryPhoto2.svg", "DeliveryPhoto1.svg"].map((src, i) => `<article class="result-preview"><h3>${["首页", "编辑器", "灵感卡"][i]}</h3><img src="./assets/${src}" alt="${names[i]}生成结果预览"></article>`).join("")}`;
  stage.append(workspace);
  const editor = document.createElement("section");
  editor.className = "local-editor";
  editor.setAttribute("aria-label", "灵感卡局部编辑演示");
  editor.innerHTML = `<div class="edit-view-switch">${icon}<span>封面图</span><span>⌄</span></div>
    <article class="inspiration-detail">
      <img src="./assets/DeliveryPhoto1.svg" alt="灵感卡封面">
      <div class="inspiration-detail-copy"><span class="editable-title">春天一起看樱花盛开<i></i><i></i><i></i><i></i></span>
      <p><b>热点</b><span>56.6万人使用</span></p><div class="inspiration-publish"><span>⭐</span><b>发布</b></div></div>
    </article>
    <section class="property-panel" aria-label="标题属性">
      <header><span>✎</span>告诉Lulu你想怎么改？</header>
      <div class="property-fields">
        <label>文本颜色<span class="property-value"><i style="background:#1e1f24"></i>#1E1F24</span></label>
        <label>背景<span class="property-value"><i style="background:#e7e7e7"></i>E7E7E7</span></label>
        <label>Opacity<span class="property-value">100</span></label>
        <div class="property-divider"></div>
        <label>字体<span class="property-value">apple-system… <b>⌄</b></span></label>
        <label>字号<span class="property-value">14 px</span></label>
        <label>字重<span class="property-value">400 <b>⌄</b></span></label>
      </div>
      <footer><span class="edit-cancel">取消</span><img class="edit-send" src="./assets/DeliverySendNew.svg" alt="发送"></footer>
    </section>`;
  workspace.append(editor);
  const selection = document.createElement("span");
  selection.className = "edit-selection-chip";
  selection.textContent = "T 标题 ×";
  document.querySelector(".ci-chat").append(selection);
  const placeholder = document.querySelector(".ci-chat .c-ph");
  const originalPlaceholder = placeholder.textContent;
  window.completionLayout = {
    show() {
      // Keep the workspace mounted before revealing so the entrance can interpolate.
      workspace.style.display = "block";
      void workspace.offsetWidth;
      stage.classList.add("is-complete");
      document.querySelector(".thread").style.setProperty("--scroll", "0px");
      placeholder.textContent = "输入想法";
    },
    reset() {
      stage.classList.remove("is-complete", "is-editing", "is-title-selected");
      workspace.style.display = "";
      workspace.querySelectorAll(".result-preview").forEach(el => el.classList.remove("in"));
      placeholder.textContent = originalPlaceholder;
    },
    reveal(i) { workspace.querySelectorAll(".result-preview")[i]?.classList.add("in"); },
    open() { stage.classList.add("is-editing"); },
    selectTitle() { stage.classList.add("is-title-selected"); },
    closeEditor() { stage.classList.remove("is-editing", "is-title-selected"); },
    rest() { this.closeEditor(); this.show(); workspace.querySelectorAll(".result-preview").forEach(el => el.classList.add("in")); }
  };
  editor.querySelector(".edit-cancel").addEventListener("click", () => stage.classList.remove("is-title-selected"));
})();
