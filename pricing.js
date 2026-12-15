(() => {
  "use strict";

  const section = document.querySelector("#pricing");
  if (!section) return;

  const services = {
    flow: ["标准流程配置", 1620, "个", "配置已确认的流程，含 1 轮调优。"],
    customFlow: ["流程深度定制", 2700, "个", "拆解规则，完成配置与联调，含 1 轮调整。", true],
    skill: ["单项业务技能配置", 870, "项", "线上交付，含 1 轮调整。", true],
    skillSetup: ["业务技能装调验", 1800, "项", "线上安装、联调，提供验收记录。"],
    api: ["系统接口对接", 2970, "个", "按授权接入，核对读写及返回状态。", true],
    knowledge: ["场景知识与检索配置", 5970, "套", "围绕任务整理资料，配置检索并提供使用说明。", true],
    deployment: ["部署装调验", 4020, "次", "部署、联调与验收，差旅另计。"],
    workshop: ["共创工作坊", 5520, "次", "每次半天，围绕约定场景整理知识与规则。"],
    design: ["场景方案设计", 1620, "份", "提供场景清单、流程说明与验收标准。"],
    training: ["1v1 专项培训", 2520, "次", "每次 2 小时，围绕岗位任务练习。"],
    review: ["阶段复盘会", 1920, "次", "回顾问题，更新知识，安排下一阶段工作。"],
    internal: ["企业内训", 7500, "场", "为指定岗位提供使用与维护培训。"],
    onsite: ["驻场支持", 19200, "月", "按实际人天与工作范围排期。", true],
    care: ["运维 A", 7500, "月", "日常维护与巡检。"],
    extendedCare: ["运维 B", 15000, "月", "在维护与巡检基础上，增加约定的新场景接入。"]
  };

  const customOptions = [
    ["单场景定制", 57000, "针对一个业务场景和系统入口，配置工具与业务规则，完成流程验收。"],
    ["单场景增强", 78000, "针对复杂交易条件和审核分支，增加流程设计、样本回测与调优。"],
    ["多系统协同", 117000, "对接多个业务入口，支持不同岗位协作，完成接口联调、状态核对与联合验收。"],
    ["集团 / 行业方案", 180000, "支持多部门工具与流程协同，分阶段设计、交付并培训使用人员。"]
  ];

  const plans = [
    {
      name: "一次试单", price: 1620, unit: "/ 次", audience: "先验证一个标准任务",
      summary: ["配置 1 个标准流程", "用真实样本验证结果", "含 1 轮调整与操作讲解"],
      description: "带上一封询盘或一套产品资料，选出最想解决的标准任务。ENKI 配好工具与流程，用你的样本跑出结果。",
      more: "我们会带你完成一次实际操作，按反馈调整一轮，再把可重复使用的流程和操作说明交给团队。"
    },
    {
      name: "基础包年陪跑", price: 16200, unit: "/ 年", audience: "适合 1–5 人团队",
      summary: ["1 个场景，1 份方案", "3 次部署，1 次共创", "1 次专项培训，2 次复盘"],
      description: "围绕一个高频任务配置场景知识和基础规则，支持资料处理与任务检索。12 个月的服务包含首次交付和后续陪跑。",
      items: { knowledge: 1, flow: 1, deployment: 3, workshop: 1, design: 1, training: 1, review: 2 }
    },
    {
      name: "标准包年陪跑", price: 32700, unit: "/ 年", audience: "适合 5–15 人团队",
      summary: ["最多 4 个场景，4 份方案", "6 次部署，4 次共创", "3 次专项培训，4 次复盘"],
      description: "为多个岗位配置场景知识及最多 4 项定制规则。12 个月的服务包含首次交付、1 个系统接口的评估与对接，以及后续陪跑。",
      items: { knowledge: 1, customFlow: 4, api: 1, deployment: 6, workshop: 4, design: 4, training: 3, review: 4 }
    },
    {
      name: "项目定制", price: customOptions[0][1], unit: "起 / 项目", audience: "适合复杂流程或多系统协作",
      summary: ["按部门和流程定制方案", "单独确认接口数量与方式", "按项目里程碑验收与复盘"],
      description: "以下为套餐优惠起价，原价按项目清单核定。双方确认交付范围与验收标准后报价，并按项目计划安排部署、共创和培训。"
    }
  ];

  const number = value => value.toLocaleString("zh-CN");
  const amount = value => "¥" + number(value);

  function planBlock(plan, index) {
    return `<article class="price-plan">
      <h3>${plan.name}</h3>
      <p class="price-audience">${plan.audience}</p>
      <p class="price-amount"><strong>${amount(plan.price)}</strong><small>${plan.unit}</small></p>
      <ul>${plan.summary.map(line => `<li>${line}</li>`).join("")}</ul>
      <div class="plan-actions">
        <button type="button" class="price-link" data-plan="${index}" aria-haspopup="dialog" aria-controls="price-details"
          aria-label="查看${plan.name}明细">查看明细</button>
        <a href="#contact" data-consult="${plan.name}" aria-label="咨询${plan.name}">咨询方案</a>
      </div>
    </article>`;
  }

  function annualTable(plan) {
    let total = 0;
    const rows = Object.entries(plan.items).map(([key, quantity]) => {
      const [title, price] = services[key];
      const subtotal = price * quantity;
      total += subtotal;
      return `<tr><th scope="row">${title}</th><td>${quantity}</td>
        <td>${number(price)}</td><td>${number(subtotal)}</td></tr>`;
    }).join("");
    return `<p class="price-offer">套餐优惠价 <strong>${amount(plan.price)} / 年</strong></p>
      <p>比单项采购节省 ${amount(total - plan.price)}，约为原价的 ${(plan.price / total * 10).toFixed(1)} 折。</p>
      <table class="price-breakdown">
        <caption>单项采购明细（金额单位为元）</caption>
        <thead><tr><th scope="col">单项服务</th><th scope="col">数量</th><th scope="col">单价</th><th scope="col">合计</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><th colspan="3" scope="row">单项采购合计</th><td>${number(total)}</td></tr></tfoot>
      </table>`;
  }

  function serviceTable(title, items) {
    return `<table class="price-services"><caption>${title}</caption>
      <thead><tr><th scope="col">服务项目</th><th scope="col">单项原价</th><th scope="col">交付范围</th></tr></thead>
      <tbody>${items.map(([name, price, unit, description, starting]) => `
        <tr><th scope="row">${name}</th><td>${amount(price)}${starting ? " 起" : ""} / ${unit}</td>
        <td>${description}</td></tr>`).join("")}</tbody></table>`;
  }

  section.innerHTML = `<div class="price-wrap">
    <h2>选择适合团队的方案</h2>
    <p class="price-intro">可先用一个真实任务试单，再按团队规模选择年度陪跑或项目定制。以下价格均未含税。</p>
    <div class="price-grid">${plans.map(planBlock).join("")}</div>
    <details class="price-disclosure">
      <summary>单项服务价目表<span aria-hidden="true"></span></summary>
      <div class="price-body">
        <p>各项服务均可单独采购。套餐内的服务不重复收费，超出的部分按任务清单和单项价格确认。</p>
        ${serviceTable("工具、流程与系统连接", Object.values(services).slice(0, 6))}
        ${serviceTable("共创、培训与持续支持", Object.values(services).slice(6))}
      </div>
    </details>
    <details class="price-disclosure">
      <summary>套餐范围与额外费用<span aria-hidden="true"></span></summary>
      <dl class="price-terms">
        <div><dt>年度陪跑</dt><dd>基础和标准套餐均服务 12 个月，包含约定的配置、部署、验证与交接。</dd></div>
        <div><dt>第三方工具与模型</dt><dd>账号、模型与平台费用单独列明，按平台规则或实际用量计费。</dd></div>
        <div><dt>额外场景与系统连接</dt><dd>超出套餐范围的工作，按单项价目和任务清单逐项确认。</dd></div>
        <div><dt>现场与人员支持</dt><dd>套餐外的部署、驻场与维护按次或按月另行约定，差旅另计。</dd></div>
      </dl>
    </details>
    <dialog id="price-details" class="price-dialog" aria-labelledby="price-title">
      <div class="price-dialog-head">
        <h3 id="price-title"></h3>
        <form method="dialog"><button type="submit" aria-label="关闭明细" autofocus>×</button></form>
      </div>
      <div class="price-dialog-content"></div>
    </dialog>
  </div>`;

  const dialog = section.querySelector(".price-dialog");
  const dialogContent = dialog.querySelector(".price-dialog-content");
  section.querySelectorAll("[data-plan]").forEach(button => {
    button.addEventListener("click", () => {
      const plan = plans[Number(button.dataset.plan)];
      dialog.querySelector("h3").textContent = plan.name;
      let detail;
      if (plan.items) {
        detail = annualTable(plan);
      } else if (plan.more) {
        detail = `<p>${plan.more}</p><p class="price-offer">一次性交付 <strong>${amount(plan.price)} / 次</strong></p>`;
      } else {
        detail = `<dl class="price-custom">${customOptions.map(([name, price, scope]) => `
          <div><dt>${name}<strong>${amount(price)} 起</strong></dt><dd>${scope}</dd></div>`).join("")}</dl>`;
      }
      dialogContent.innerHTML = `<p>${plan.description}</p>${detail}
        <a class="dialog-consult primary" href="#contact" data-consult="${plan.name}">联系销售团队</a>`;
      dialog.showModal();
      dialogContent.scrollTop = 0;
    });
  });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
})();
