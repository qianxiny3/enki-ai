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
  const head=get('.header'),hamburger=get('.menu-toggle'),links=all('nav a, .nav-contact'),sections=links.map(a=>get(a.hash));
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
