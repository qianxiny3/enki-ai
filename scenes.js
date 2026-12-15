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
      title:'从采集到上架',
      steps:[
        ['原图转白底主图','识别茶几轮廓，去掉仓库杂物，保留木纹和阴影，再加上店铺标志。',6600],
        ['生成商品图集','把茶几放进客厅，标出尺寸。根据买家常问的问题，补齐收拢效果、木纹和转轴特写。',10500],
        ['优化英文标题','删去重复和空泛的词，把核心品类放在前面，再写清材质、结构和使用场景。',8300],
        ['匹配证书并上架','按型号和材质关联木材来源证书。把整套图片和优化后的标题填入平台，按授权规则发布。',5200]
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

  let mode = -1, step = 0, elapsed = 0;
  let paused = reduced.matches, visible = false, last = 0, frame = 0;
  const catalog = [
    {id:'white',label:'白底主图',image:'./assets/desk-white.jpg'},
    {id:'lounge',label:'客厅场景',image:'./assets/desk-lounge.jpg'},
    {id:'drawing',label:'尺寸标注',image:'./assets/desk-drawing.jpg'},
    ...gallery.filter(item=>item.id!=='open')
  ];
  const brand = '<span class="store-mark"><img src="./assets/brand.png" alt="">ENKI AI</span>';
  const phrases = [
    ['核心品类','Rotating Coffee Table'],
    ['材质','with Two Round Ash Wood Tops'],
    ['结构','and a Fluted Pedestal Base'],
    ['使用场景','for Modern Living Rooms and Hotel Lounges']
  ];
  const core = phrases[0][1].split(' ');
  const sourceTitle = `<s>Popular Home Deco</s> Modern Minimalist Ash Wooden <b>${phrases[0][1]}</b> Living Room <s>Center Table Sofa Matching Eco-Friendly</s>`;
  const title = phrases.map(([,text])=>text).join(' ');
  const axes = `<svg class="table-axes" aria-label="上层桌面直径、桌高和展开宽度" viewBox="0 0 1248 832">
    <g class="ruler">
      <path d="M236 265V115M797 265V115M236 143H797"/><path d="m253 135-17 8 17 8m527-16 17 8-17 8"/>
      <text x="517" y="110">上层桌面直径</text>
    </g>
    <g class="ruler">
      <path d="M206 226H90M407 615H90M122 226V615"/><path d="m114 243 8-17 8 17m-16 355 8 17 8-17"/>
      <text x="65" y="420" transform="rotate(-90 65 420)">桌高</text>
    </g>
    <g class="ruler">
      <path d="M236 386V735M1002 458V735M236 709H1002"/><path d="m253 701-17 8 17 8m732-16 17 8-17 8"/>
      <text x="619" y="778">展开宽度</text>
    </g>
  </svg>`;
  const clockIcon = svg('M3 12a9 9 0 1 0 9-9 9 9 0 0 0-9 9m9-5v5l3 2');
  const sparkle = svg('m10 4 2.5 6.5L19 13l-6.5 2.5L10 22l-2.5-6.5L1 13l6.5-2.5zM19 2v6m-3-3h6');
  const compare = svg('M8 8l-4 4 4 4m8-8 4 4-4 4M12 5v14');
  const thumb = item=>`<button type="button" aria-label="${item.label}"><img src="${item.image}" alt=""><span>${item.label}</span></button>`;
  const flash = el=>{
    if (!reduced.matches) el.animate([{opacity:.18,transform:'translateY(7px)'},{opacity:1,transform:'none'}],
      {duration:380,easing:'cubic-bezier(.2,.75,.25,1)'});
  };
  let frames, slider, split, bars, wording, typed, chips, counter, lastWord, activePhoto;
  function listing() {
    view.innerHTML = `
      <div class="listing-frame compare-frame">
        <div class="split-screen">
          <img class="after-photo" src="${catalog[0].image}" alt="白底主图">
          ${brand}
          <img class="before-photo" src="./assets/desk-source.jpg" alt="仓库里的茶几">
          <span class="before-label">采集原图</span><span class="after-label">${sparkle} 白底主图</span>
          <div class="split-edge" aria-hidden="true"><span>${compare}</span></div>
          <input class="compare-slider" type="range" min="0" max="100" step="1" value="50" aria-label="拖动对比原图和白底主图">
        </div>
        <div class="compare-footer"><b>${table.label}</b><small>${sku}</small><span>${compare}拖动对比</span></div>
      </div>
      <div class="listing-frame lookbook" hidden>
        <div class="product-shot">
          ${catalog.slice(1).map(item=>`<div class="catalog-shot shot-${item.id}" hidden>
              <img src="${item.image}" alt="${item.label}">${item.id==='drawing'?axes:''}
            </div>`).join('')}
          <span class="photo-index"></span>
        </div>
        <div class="photo-strip" role="group" aria-label="查看商品图">${catalog.slice(1).map(thumb).join('')}</div>
      </div>
      <div class="listing-frame rewrite" hidden>
        <div class="raw-wording">
          <div class="wording-label">${clockIcon} 原标题</div>
          <p lang="en">${sourceTitle}</p>
        </div>
        <div class="new-wording">
          <div class="wording-label">${sparkle} 优化后标题<span class="length"><b></b> / 128</span></div>
          <p lang="en" aria-label="${title}">${phrases.map(([,phrase],i)=>`<span class="keyword group-${i}" aria-hidden="true">${phrase.split(' ').map(word=>`<span>${word}</span>`).join(' ')}</span>`).join(' ')}</p>
          <div class="title-key" role="group" aria-label="突出显示标题中的关键词">
            ${phrases.map(([name],i)=>`<button class="group-${i}" type="button" aria-pressed="false">${name}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="listing-frame assembled" hidden>
        <div class="ready-head"><b>${table.label}</b><small>${sku}</small></div>
        <div class="ready-grid">
          <div class="ready-main"><img src="${catalog[0].image}" alt="白底主图">${brand}</div>
          <div class="ready-strip" role="group" aria-label="上架图集">${catalog.map(thumb).join('')}</div>
        </div>
        <b class="ready-name" lang="en">${title}</b>
        <div class="ready-meta"><span>${file}${node('cert').label}</span><span>${check}图文已匹配</span></div>
      </div>`;
    frames = [...view.querySelectorAll('.listing-frame')];
    slider = get('.compare-slider');
    split = get('.split-screen');
    bars = [...view.querySelectorAll('.ruler')];
    wording = get('.rewrite');
    counter = get('.length b');
    typed = [...view.querySelectorAll('.keyword span')];
    chips = [...view.querySelectorAll('.title-key button')];
    slider.onpointerdown = ()=>setPaused(true);
    slider.oninput = () => {
      setPaused(true);
      // Keep playback at the chosen boundary when the visitor resumes.
      const percent=Number(slider.value);
      let left=0,right=.92;
      for(let i=0;i<14;i++){
        const mid=(left+right)/2;
        if(sweep(mid)>percent) left=mid; else right=mid;
      }
      elapsed=right*workflows[0].steps[0][2];
      progress();
    };
    slider.onkeydown = e=>{
      if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)) setPaused(true);
    };
    view.querySelectorAll('.photo-strip button').forEach((b,i) => {
      b.onclick = () => {
        setPaused(true);
        elapsed = workflows[0].steps[1][2]*(i+.78)/(catalog.length-1);
        progress();
      };
    });
    chips.forEach((b,i)=>b.onclick=()=>{
      setPaused(true);
      elapsed = workflows[0].steps[2][2]*.83;
      progress();
      highlight(b.getAttribute('aria-pressed')==='true'?-1:i);
    });
    view.querySelectorAll('.ready-strip button').forEach((b,i)=>b.onclick=()=>{
      setPaused(true);
      finalPhoto(i);
    });
  }
  function sweep(ratio) {
    return 100-49*ease(ratio,.07,.40)-51*ease(ratio,.55,.92);
  }
  function showSplit(percent) {
    split.style.setProperty('--boundary',percent+'%');
    split.style.setProperty('--edge-alpha',Math.min(1,percent/3,(100-percent)/3));
    split.style.setProperty('--show-before',Math.min(1,Math.max(0,(percent-19)/10)));
    split.style.setProperty('--show-after',Math.min(1,Math.max(0,(81-percent)/10)));
    slider.value = String(Math.round(percent));
    slider.setAttribute('aria-valuetext',Math.round(100-percent)+'% 白底主图');
  }
  function finalPhoto(i) {
    const item = catalog[i];
    const img = get('.ready-main img');
    img.src = item.image;
    img.alt = item.label;
    get('.ready-main .store-mark').hidden = i!==0;
    const ruler = get('.ready-main .table-axes');
    if(ruler)ruler.remove();
    if(item.id==='drawing')get('.ready-main').insertAdjacentHTML('beforeend',axes);
    view.querySelectorAll('.ready-strip button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    flash(img);
  }
  function highlight(i) {
    wording.classList.toggle('highlighting',i>=0);
    chips.forEach((b,j)=>{
      b.setAttribute('aria-pressed',i===j);
      get('.keyword.group-'+j).classList.toggle('spot',i===j);
    });
  }
  function startStage() {
    frames.forEach((frame,i)=>frame.hidden=i!==step);
    activePhoto = -1;
    lastWord = -1;
    if (step===2) highlight(-1);
    if (step===3) finalPhoto(0);
    if (paused) elapsed = workflows[0].steps[step][2]*[.46,.1,.83,.65][step];
    flash(frames[step]);
  }
  const ramp = (x,a,b) => Math.max(0,Math.min(1,(x-a)/(b-a)));
  function ease(x,a,b) {
    const t = ramp(x,a,b);
    return t*t*(3-2*t);
  }
  function drawListing(ratio) {
    if (step===0) {
      showSplit(sweep(ratio));
    } else if(step===1) {
      const pos = ratio*(catalog.length-1);
      const i = Math.min(catalog.length-2,Math.floor(pos));
      if(i!==activePhoto) {
        activePhoto=i;
        view.querySelectorAll('.photo-strip button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
        view.querySelectorAll('.catalog-shot').forEach((el,j)=>{
          el.hidden=i!==j;
          if(i===j)flash(el);
        });
        get('.photo-index').textContent = catalog[i+1].label;
        get('.photo-index').hidden = i===1;
      }
      if(i===1)bars.forEach((bar,k)=>{
        const reveal=ease(pos-1,k*.16,k*.16+.22);
        bar.style.opacity=reveal;
        bar.style.transform='scale('+(.87+.13*reveal)+')';
      });
    } else if(step===2) {
      wording.style.setProperty('--strike',ramp(ratio,.055,.2)*100+'%');
      wording.style.setProperty('--shimmer',(1-ramp(ratio,0,.27))*100+'%');
      wording.style.setProperty('--skeleton',1-ramp(ratio,.16,.24));
      const glide=reduced.matches?0:1-ease(ratio,.168,.30);
      wording.style.setProperty('--travel',glide*24+'%');
      wording.style.setProperty('--picked',ease(ratio,.06,.155)-ease(ratio,.235,.34));
      const count = ratio<.168?0:core.length + Math.ceil((typed.length-core.length)*ramp(ratio,.315,.73));
      if (count===lastWord)return;
      lastWord = count;
      let total=0;
      typed.forEach((word,i)=>{
        word.classList.toggle('inked',i<count);
        word.classList.toggle('cursor',i===count-1&&count<typed.length);
        if(i<count)total+=word.textContent.length+(i?1:0);
      });
      chips.forEach((chip,i)=>chip.classList.toggle('written',get('.keyword.group-'+i+' span').classList.contains('inked')));
      counter.textContent=total;
    }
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
      if (mode===0) listing(); else { reception(); flash(view); }
    }
    if (mode===1) response(); else startStage();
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
    if (mode===0) drawListing(ratio);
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
    if (!paused && mode===0 && step===2) highlight(-1);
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
  const chapter = new URLSearchParams(location.search).get('listing');
  select(0,chapter==='title'?2:0);
  setPaused(paused);
})();
