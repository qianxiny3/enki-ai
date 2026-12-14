(()=>{const get=s=>document.querySelector(s);
  const affiliations = [
    ['硕博教育背景', ['香港科技大学','斯坦福大学','杜克大学','北京大学','清华大学','剑桥大学'],4],
    ['工作经历', ['奇绩创坛','DeepSeek','字节跳动','汉能投资集团','阿里巴巴','TapNow'],10],
    ['项目涉及机构', ['绿色金融60人论坛','能源基金会','江南农村商业银行','剑桥大学 CHIA','国家自然科学基金','美国国家科学基金会'],15]
  ];
  for (const [group, names, start] of affiliations) {
    const row = document.createElement('div');
    row.className = 'affiliation entrance';
    const heading = document.createElement('h3');
    heading.textContent = group;
    const logos = document.createElement('div');
    logos.className = 'logos';
    for (const [i,name] of names.entries()) {
      const figure = document.createElement('figure');
      const mark = document.createElement('div');
      mark.className = 'mark';
      const img = new Image();
      img.loading = 'lazy';
      img.alt = '';
      img.src = './assets/' + (name==='TapNow' ? 'tapnow' : 'org-'+(start+i)) + '.png';
      const caption = document.createElement('figcaption');
      caption.textContent = name;
      mark.append(img);
      figure.append(mark, caption);
      logos.append(figure);
    }
    row.append(heading,logos);
    get('.partners').append(row);
  }
})();(() => {
  const get=s=>document.querySelector(s);
  const all=s=>Array.from(document.querySelectorAll(s));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const samples=[
    ['询盘分析','客户邮件 · Nordlicht','保温杯首单询价','我们需要 1,200 只岩灰色保温杯，480 mL，316L 内胆。杯底能刻上品牌标志吗？','询盘 RFQ-26041 · 德国',
      [['采购需求','岩灰色保温杯，1,200 只。'],['匹配型号','VM-480，容量 480 mL，内胆为 316L 不锈钢。'],['待补信息','标志源文件、刻印尺寸和期望到货日。']],'业务员确认刻字工艺后，再向客户回复。'],
    ['产品资料','产品规格表 · VM-480','整理通勤杯参数','资料来自产品表和工艺说明，需要合并为一份门店用的产品介绍。','产品目录 · 材质与加工说明',
      [['商品名称','岩灰色通勤保温杯'],['主要规格','容量 480 mL，316L 不锈钢内胆。'],['定制选项','杯底预留激光刻字区，可按确认图稿刻印。']],'产品负责人核对参数，确认可对外展示的工艺。'],
    ['回复准备','客户邮件 · Sora Kissa','手冲壶什么时候出货？','样壶已确认。请再核实一下首批数量、出货日期，以及能否按门店分装。','历史沟通记录 · JP-26042',
      [['回复草稿','首批为 600 把哑黑色 PK-700 手冲壶，每把 700 mL。'],['交付安排','约定于 2026 年 10 月 28 日出货，按门店清单分装。'],['核对依据','订单 JP-26042 与样壶确认记录。']],'业务负责人核实当前发运状态和门店清单后发送。'],
    ['报价资料','采购清单 · Riet Studio','磨芯如何计入报价？','采购 240 台手摇咖啡磨，按整机数量的 5% 另配陶瓷磨芯，备件需要独立包装。','询盘 RFQ-26043 · 产品规格表',
      [['整机','MG-38 手摇咖啡磨，240 台。'],['另配磨芯','240 × 5% = 12 枚，直径 38 mm，陶瓷材质。'],['报价待填','整机单价、磨芯单价和独立包装费。']],'负责人核定价格和运费条件后，再按流程审批。'],
    ['订单交接','销售交接 · DE-26041','从销售转交生产与仓库','Nordlicht 已确认 VM-480 订单，杯底激光刻标，按色号分箱发往汉堡。','销售订单 · 工艺要求 · 包装说明',
      [['生产','按确认图稿刻标，核对 1,200 只岩灰色杯体。'],['质检','抽查容量、316L 内胆和刻字位置。'],['仓库','按色号分箱，核对箱单，约定出货日为 10 月 22 日。']],'各岗位确认责任人、交接数量和实际发运状态。'],
    ['岗位培训','新人练习 · 订单复核','独立复核一笔出口订单','使用荷兰客户的咖啡磨订单，核实产品型号、备件数量和包装要求。','岗位操作手册 · NL-26043',
      [['查找依据','打开客户询盘，核对订单与型号 MG-38。'],['计算备件','检查 240 台整机是否另配了 12 枚陶瓷磨芯。'],['复核包装','确认备件单独装箱，并在交接记录中注明。']],'带教人对照订单验收，检查新人能否独立完成。']
  ];
  const tabs=get('.scene-tabs'),view=get('.task-view');
  function choose(i,animate=true){
    const [label,who,title,content,source,items,check]=samples[i];
    Array.from(tabs.children).forEach((b,j)=>{b.setAttribute('aria-selected',i===j);b.tabIndex=i===j?0:-1});
    view.setAttribute('aria-labelledby','task-'+i);
    get('.paper-tag').textContent=who;
    get('#task-title').textContent=title;
    get('.source-body').textContent=content;
    get('.source-list').textContent=source;
    get('.task-output').innerHTML=items.map(([key,value])=>'<dl><dt>'+key+'</dt><dd>'+value+'</dd></dl>').join('');
    get('.task-confirm').textContent=check;
    if(animate&&!reduced.matches)for(const [j,card] of Array.from(view.children).entries()){
      card.animate([{opacity:.1,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:410,easing:'cubic-bezier(.2,.7,.3,1)',delay:j*62,fill:'backwards'});
    }
  }
  samples.forEach(([name],i)=>{
    const b=document.createElement('button');b.setAttribute('role','tab');b.id='task-'+i;b.textContent=name;b.setAttribute('aria-controls','task-view');
    b.onclick=()=>choose(i);
    b.onkeydown=e=>{
      const inc={ArrowRight:1,ArrowLeft:-1,ArrowDown:3,ArrowUp:-3,Home:-i,End:5-i};
      if(!(e.key in inc))return;
      e.preventDefault();const next=(i+6+inc[e.key])%6;choose(next);tabs.children[next].focus();
    };
    tabs.append(b);
  });
  choose(0,false);
  const head=get('.header'),hamburger=get('.menu-toggle'),links=all('nav a'),sections=links.map(a=>get(a.hash));
  function toggle(value){head.classList.toggle('expanded',value);hamburger.setAttribute('aria-expanded',value);hamburger.setAttribute('aria-label',value?'收起导航':'打开导航')}
  hamburger.onclick=()=>toggle(!head.classList.contains('expanded'));
  document.addEventListener('click',e=>{if(!head.contains(e.target)||e.target.closest('a'))toggle(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&head.classList.contains('expanded')){toggle(false);hamburger.focus()}});
  matchMedia('(min-width:921px)').onchange=()=>toggle(false);
  const reveal=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){
      e.target.classList.add('shown');reveal.unobserve(e.target);
    }
  },{rootMargin:'0px 0px -4% 0px'});
  all('.entrance,.price-wrap h2,.price-grid').forEach(n=>{n.classList.add('entrance','ready');reveal.observe(n)});
  all('.questions details').forEach(n=>n.addEventListener('toggle',()=>{
    if(n.open&&!reduced.matches)n.querySelector('p').animate([{opacity:0,translate:'0 -6px'},{opacity:1,translate:'0 0'}],{duration:260});
  }));
  const hero=get('.hero'),stage=get('.hero-stage'),content=get('.hero-content'),bottom=get('.hero-controls');
  const steps=all('.steps li'),bars=all('.meter i');
  let scheduled=false,lastProgress=-1,active=-1,lastStep=-1;
  function paint(){
    scheduled=false;
    const sh=innerHeight,top=window.scrollY;
    const t=reduced.matches?0:Math.min(1,Math.max(0,top/Math.max(1,hero.offsetHeight-stage.offsetHeight)));
    let selected=-1;
    sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<sh*.42)selected=i});
    let step=0;
    steps.forEach((s,i)=>{if(s.getBoundingClientRect().top<sh*.57)step=i});
    head.classList.toggle('scrolled',top>20);
    if(t!==lastProgress){
      const progress=t*t*(3-2*t);
      lastProgress=t;
      content.style.transform='translate3d(0,calc(-50% - '+(progress*sh*.115)+'px),0) scale('+(1-.073*progress)+')';
      content.style.opacity=1-progress*.99;
      bottom.style.opacity=Math.max(0,1-3*t);
      content.inert=progress>.91;bottom.inert=t>.31;
      document.dispatchEvent(new CustomEvent('enki:scroll',{detail:progress}));
    }
    if(active!==selected){
      active=selected;links.forEach((a,i)=>{
        a.classList.toggle('active',i===selected);if(selected===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
      });
    }
    if(lastStep!==step){
      lastStep=step;steps.forEach((node,i)=>{node.classList.toggle('current',step===i);bars[i].classList.toggle('now',step===i);bars[i].classList.toggle('done',i<=step)});
    }
  }
  function scroll(){if(!scheduled){scheduled=true;requestAnimationFrame(paint)}}
  addEventListener('scroll',scroll,{passive:true});addEventListener('resize',scroll);
  new ResizeObserver(scroll).observe(document.body);reduced.addEventListener('change',scroll);paint();
})();
