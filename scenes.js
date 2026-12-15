(() => {
  const {nodes, routes, gallery} = window.ENKI_DATA;
  const node = id => nodes.find(item => item.id === id);
  const table = node('table');
  const sku = Object.fromEntries(table.facts).型号;
  const desk = document.querySelector('.desk');
  const get = selector => desk.querySelector(selector);
  const view = get('.desk-window'), steps = get('.desk-steps'), play = get('.desk-play');
  const modes = [...desk.querySelectorAll('.desk-switch button')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const svg = path => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
  const check = svg('m5 12 5 5L20 7');
  const file = svg('M5 2h10l5 5v15H5zM14 3v5h5M9 12h7M9 16h5');
  const workflows = [
    {
      title:'从商品链接到自动上架',
      steps:[
        ['抓取商品信息','抓取型号、材质和旋转结构，结合平台搜索词生成英文标题。',4800],
        ['补上买家下单前想看的细节','按同款成交记录和买家常问的问题，补上收拢图、木纹和转轴特写。',7800],
        ['匹配证书，自动上架','按型号、材质和厂家匹配木材来源证书，连同图文按平台规则发布。',5500]
      ]
    },
    {
      title:'从老客询盘到自动回复',
      steps:[
        ['按采购偏好推荐商品','沿用客户上次的选款和单件寄送要求，优先推荐白蜡木旋转茶几。',6000],
        ['对比相似询盘，判断成交意愿','买家给出了样品数量和追加条件，比只问包装的询盘更值得优先跟进。',6500],
        ['自动回复，跟进寄样','自动发出选款建议和商品图，询问收件地址。寄样报价和交期交给客户经理。',7600]
      ]
    }
  ];
  const casesData = [
    ['组合报价','18 张餐桌，该配多少把椅子？','标准套装含 108 把椅子，客户只要 72 把。按询盘拆分报价，避免多算 36 把。','M5 2h14v20H5zM8 6h8M9 11h.2M15 11h.2M9 15h.2M15 15h.2M9 19h.2M15 19h.2'],
    ['复购补单','二期客房，沿用哪版色板？','12 件新斗柜沿用首单确认的胡桃色板。新增的床和沙发另寄面料样。','M4 9a8 8 0 0 1 14-3l2 3m0-6v6h-6M20 15a8 8 0 0 1-14 3l-2-3m0 6v-6h6'],
    ['售后备件','展厅的沙发，该配哪款电机？','从售后消息查到原订单和 SU11 批次，核对电机接口与面套色号，再向厂家查询库存。','M4 12V9a8 8 0 0 1 16 0v6a5 5 0 0 1-5 5h-3M4 10h3v7H4a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2M20 10h-3v7h3a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2M10 20h3']
  ];
  const trace = detail => document.dispatchEvent(new CustomEvent('enki:trace',{detail}));
  const cases = document.querySelector('.scene-cases');
  casesData.forEach(([tag,title,body,icon],i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = '<span>'+svg(icon)+tag+'</span><strong>'+title+'</strong><p>'+body+
      '</p><span>查看关联记录'+svg('M4 12h16m-6-6 6 6-6 6')+'</span>';
    button.onclick = () => trace(i+3);
    cases.append(button);
  });

  let mode = -1, step = 0, photo = -1, elapsed = 0;
  let paused = reduced.matches, visible = false, last = 0, frame = 0;
  function showPhoto(i) {
    if (photo === i) return;
    photo = i;
    view.querySelectorAll('.photo-strip button').forEach((b,j) => b.setAttribute('aria-pressed',j===i));
    view.querySelectorAll('.product-shot img').forEach((img,j) => img.hidden = j!==i);
    get('.photo-index').textContent = gallery[i].label+'   '+(i+1)+' / '+gallery.length;
  }
  function listing() {
    view.innerHTML = `
      <div class="listing-head"><strong>${table.label}</strong><span>${sku}</span></div>
      <div class="product-gallery">
        <div class="product-shot">
          ${gallery.map(item=>`<img src="${item.image}" alt="${item.label}" hidden>`).join('')}
          <span class="photo-index"></span>
          <div class="capture" aria-hidden="true"></div>
          <div class="certificate">${file}<div><b>${node('cert').label}</b><small>${sku} · 白蜡木</small></div></div>
        </div>
        <div class="photo-strip" role="group" aria-label="查看商品细节">
          ${gallery.map(item=>`<button type="button" aria-label="${item.label}"><img src="${item.image}" alt=""></button>`).join('')}
        </div>
      </div>
      <div class="product-title"><span>商品标题</span><strong lang="en">Two-Tier Rotating Coffee Table in Ash Wood</strong></div>`;
    view.querySelectorAll('.photo-strip button').forEach((b,i) => {
      b.onclick = () => {
        setPaused(true);
        select(0,1);
        elapsed = workflows[0].steps[1][2] * i / gallery.length;
        progress();
      };
    });
  }
  function reception() {
    view.innerHTML = `
      <div class="buyer-line"><span>RW</span><div><strong>${node('RW').label}</strong><small>德国 · 汉堡</small></div><em>平台询盘</em></div>
      <div class="incoming">${node('RW-02').description}</div>
      <div class="response"></div>`;
  }
  function response() {
    const stages = [
      `<div class="match-product">
        <div class="match-label">${check} 根据上次选品记录推荐</div>
        <div class="recommended">
          <img src="${gallery[0].image}" alt="茶几展开">
          <img src="${gallery[1].image}" alt="茶几收拢">
          <div><b>${table.label}</b><small>${sku}</small></div>
        </div>
        <small>上次询价 40 张 · 关注单件包装</small>
      </div>`,
      `<div class="intent">
        <div><b>成交意愿较强</b><span>优先跟进</span></div>
        <dl><dt>同类历史询盘</dt><dd>进展</dd></dl>
        <dl><dt>只询问加固包装与装配</dt><dd>仍在询价</dd></dl>
        <dl><dt>确认数量并要求先寄样</dt><dd>已下单</dd></dl>
      </div>`,
      `<div class="outgoing">推荐您上次选的 DLT-260526 白蜡木款，附上展开和收拢图。两张样品寄到汉堡哪个地址？您希望何时验样？我会把对应的外箱跌落测试标准发给您。
        <div><img src="${gallery[0].image}" alt="展开图"><img src="${gallery[1].image}" alt="收拢图"><span>${check} 自动回复</span></div>
      </div>`
    ];
    get('.response').innerHTML = stages[step];
  }
  function select(nextMode, nextStep) {
    const changed = mode !== nextMode;
    mode = nextMode;
    step = nextStep;
    elapsed = 0;
    last = 0;
    const current = workflows[mode];
    desk.dataset.step = step;
    desk.dataset.mode = mode;
    if (changed) {
      modes.forEach((b,i) => b.setAttribute('aria-pressed',i===mode));
      get('.desk-title h3').textContent = current.title;
      steps.innerHTML = current.steps.map(([title,body],i) => `
        <button type="button">
          <span class="desk-num">${i+1}</span>
          <span><strong>${title}</strong><span>${body}</span></span>
          <i aria-hidden="true"></i>
        </button>`).join('');
      [...steps.children].forEach((button,i) => button.onclick = () => select(mode,i));
      photo = -1;
      if (mode===0) listing(); else reception();
      if (!reduced.matches) view.animate([{opacity:.28,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:400});
    }
    if (mode===1) response();
    get('.desk-title span').textContent = '0'+(step+1)+' / 0'+current.steps.length;
    [...steps.children].forEach((button,i) => {
      button.setAttribute('aria-pressed',i===step);
      button.classList.toggle('done',i<step);
      button.firstElementChild.innerHTML = i<step ? check : String(i+1);
    });
    progress();
  }
  function progress() {
    const ratio = elapsed / workflows[mode].steps[step][2];
    steps.children[step].style.setProperty('--played',String(ratio));
    if (mode===0) showPhoto(step===1?Math.min(gallery.length-1,Math.floor(ratio*gallery.length)):0);
  }
  function tick(now) {
    if (last) elapsed += Math.min(now-last,150);
    last = now;
    const flow = workflows[mode];
    if (elapsed >= flow.steps[step][2]) {
      if (step+1 === flow.steps.length) select((mode+1)%workflows.length,0);
      else select(mode,step+1);
    } else progress();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    const running = !paused && visible && !document.hidden;
    desk.classList.toggle('desk-still',!running);
    if (running) frame = requestAnimationFrame(tick);
  }
  function setPaused(value) {
    paused = value;
    play.classList.toggle('stopped',paused);
    play.title = paused?'继续播放':'暂停播放';
    play.setAttribute('aria-label',play.title);
    sync();
  }
  play.onclick = () => setPaused(!paused);
  modes.forEach((b,i) => b.onclick = () => select(i,0));
  get('.desk-trace').onclick = () => trace(mode===0?0:step===1?2:1);
  document.addEventListener('enki:desk',({detail}) => {
    select(routes[detail].demo,detail===2?1:0);
    desk.scrollIntoView({block:'center'});
    modes[mode].focus({preventScroll:true});
  });
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',() => setPaused(reduced.matches));
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio>=.2;
    sync();
  },{threshold:[0,.2]}).observe(desk);
  select(0,0);
  setPaused(paused);
})();
