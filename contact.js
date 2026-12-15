(() => {
  "use strict";
  const form = document.querySelector("#sales-form");
  const result = document.querySelector(".sales-done");
  const plan = form.querySelector(".sales-plan");
  const selectedPlan = plan.querySelector("strong");
  const send = form.querySelector('[type="submit"]');
  const status = form.querySelector(".sales-status");
  const message = form.elements.message;
  const email = form.elements.email;
  let busy = false;

  function setPlan(name) {
    selectedPlan.textContent = name;
    plan.hidden = !name;
  }
  function edit() {
    result.hidden = true;
    form.hidden = false;
    status.hidden = true;
  }
  document.querySelector("#pricing").addEventListener("click", event => {
    const link = event.target.closest("[data-consult]");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    link.closest("dialog")?.close();
    if (!busy) {
      edit();
      setPlan(link.dataset.consult);
    }
  });
  plan.querySelector("button").onclick = () => {
    setPlan("");
    form.querySelector("[name=service]").focus({preventScroll:true});
  };
  result.querySelector("button").onclick = () => {
    edit();
    form.querySelector("[name=service]").focus();
  };
  function notify(text, warning = false) {
    status.hidden = !text;
    status.classList.toggle("warning", warning);
    status.textContent = text;
  }
  function sending(value) {
    busy = value;
    form.setAttribute("aria-busy", String(value));
    for (const input of form.elements) input.disabled = value;
    send.querySelector("span").textContent = value ? "正在发送" : "发送需求";
  }
  message.oninput = () => message.setCustomValidity("");
  email.oninput = () => email.setCustomValidity("");
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy || form.elements.website.value) return;
    message.setCustomValidity(message.value.trim() ? "" : "请简要描述你需要的服务。");
    email.setCustomValidity(/@[^@\s]+\.[^@\s]+$/.test(email.value.trim()) ? "" : "请填写完整的联系邮箱。");
    if (!form.reportValidity()) return;
    if (!navigator.onLine) {
      notify("网络已断开，需求尚未发送。请联网后再提交。", true);
      return;
    }
    const data = new FormData(form);
    const payload = {
      site: "enki-ai",
      website: data.get("website"),
      email: email.value.trim(),
      name: data.get("name").trim(),
      plan: selectedPlan.textContent,
      services: data.getAll("service"),
      message: message.value.trim()
    };
    sending(true);
    notify("");
    const controller = new AbortController();
    const slow = setTimeout(() => notify("邮件服务正在处理，请稍候，无需重复提交。"), 6500);
    const timeout = setTimeout(() => controller.abort(), 40000);
    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify(payload),
        credentials: "omit",
        referrerPolicy: "origin",
        redirect: "follow",
        signal: controller.signal
      });
      const receipt = await response.json();
      if (!response.ok || receipt.status !== "accepted") {
        const errors = {
          busy: "发送过于频繁，请等待一分钟再试。填写的内容已保留。",
          invalid: "请检查联系邮箱和需求内容后再发送。",
          unavailable: "邮件服务暂时不可用，内容已保留在本页。请稍后再试。"
        };
        notify(errors[receipt.status] || "邮件服务未确认提交，内容已保留在本页。", true);
        return;
      }
      form.reset();
      setPlan("");
      form.hidden = true;
      result.hidden = false;
      result.querySelector("h3").focus();
    } catch {
      notify("暂时无法确认发送结果，内容已保留在本页。请勿连续提交。", true);
    } finally {
      clearTimeout(slow);
      clearTimeout(timeout);
      sending(false);
    }
  });
  if (form.hasAttribute("action")) {
    send.disabled = false;
  } else {
    notify("邮件服务尚未启用，暂时无法提交。", true);
  }
})();
