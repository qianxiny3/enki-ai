(() => {
  const {nodes,edges,routes,orderBook,groups}=window.ENKI_DATA;
  const select=s=>document.querySelector(s);
  const atlas=select('.atlas'), net=select('.network'), area=select('#map-nodes'), canvas=select('#edge-lines');
  const ctx=canvas.getContext('2d');
  const search=select('#node-query'), results=select('#search-list'), answer=select('.trace-answer'), choices=select('.trace-options'), legend=select('.map-legend');
  const dialog=select('.atlas-dialog'), home=select('#graph-home'), expand=select('.expand');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const palette={
    '国家':['#279cf9','#2172d5','<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>'],
    '客户':['#616dff','#4142e1','<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a8 7 0 0 1 16 0v1"/>'],
    '历史询盘':['#06bccf','#0288af','<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>'],
    '订单':['#2a74ff','#093cd9','<path d="M7 3h10l3 3v14H4V3zM8 9h8M8 13h8M8 17h4"/>'],
    '商品':['#29b4fe','#1057ec','<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5"/>'],
    '厂家':['#8763ef','#5035bf','<path d="M3 21V4h4l1 8 6-5v5l7-5v14zM8 17h1m5 0h2"/>'],
    '采购要求':['#f7924c','#b1510d','<rect x="5" y="4" width="15" height="17" rx="3"/><path d="M10 3h5M9 13l2 2 5-5"/>'],
    '报价':['#eea43c','#bb6403','<path d="M3 4h9l10 9-9 9-10-10z"/><circle cx="8" cy="9" r="1.5"/>'],
    '履约与发运':['#5196dd','#164283','<path d="M3 17V5h11v12H9m5-9h4l4 5v4h-2m-6 0h2"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>'],
    '客户经理':['#e67fae','#9d3088','<circle cx="12" cy="7" r="4"/><path d="M4 21a8 7 0 0 1 16 0M10 15l2 4 2-4"/>'],
    '商品图片':['#38bbed','#025bb6','<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="1.7"/><path d="m5 19 9-9 7 7"/>'],
    '证书':['#1dc29d','#087763','<circle cx="12" cy="9" r="6"/><path d="m8 14-1 8 5-3 5 3-1-8M10 9l1.5 1.5 3-3"/>'],
    '商品属性':['#10b6a8','#02868b','<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>']
  };
  const byId=new Map(nodes.map(n=>[n.id,n]));
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const btn=(label,action)=>{
    const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;return b;
  };
  const icon=body=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+body+'</svg>';
  let route=-1,focus=null,category='',ids=[],major=new Set(),activeLinks=new Set(),backdrop=[],shown=nodes,over=null,drag=null;
  let w=0,h=0,dpr=1,zoom=1,panX=0,panY=0,phase=0,raf=0,last=0,visible=false,needs=0;
  let pointer=null,mouseX=0,mouseY=0,energy=0,sel=-1,matches=[],moved=false,skipClick=0;
  const pins=new Map();
  const mapButtons=Array.from(document.querySelectorAll('.map-zoom button'));
  const orderById=new Map(orderBook.map(order=>[order.id,order]));
  const switcher=select('.order-switch');
  const overview={
    ids:['HL-PO-01','table','RW-PO-01','dresser','NL-PO-01','NL-PO-02','TB-PO-01'],
    links:[[0,1],[1,2],[2,3],[3,4],[3,5],[3,6],[4,5]]
  };
  const historyOf=id=>orderBook.flatMap(order=>{
    const record=order.records.find(r=>r.id===id);
    return record?[{order,record}]:[];
  }).sort((a,b)=>a.record.group-b.record.group);
  const isOverview=()=>route===-1&&!focus&&!category;
  switcher.append(btn('全部订单',()=>showOverview()));
  for(const order of orderBook){
    const b=btn(order.label,()=>showOrder(order.id,orderById.has(focus)?null:focus));
    b.title=order.id+' · '+order.name;
    b.dataset.order=order.id;
    switcher.append(b);
  }
  function orderRow(order,caption,open){
    const b=btn('',open);
    b.className='order-row';
    b.dataset.order=order.id;
    b.innerHTML='<b>'+order.id+'</b><span>'+caption+'</span>'+icon('<path d="m9 6 6 6-6 6"/>');
    b.title=order.name+' · '+order.city;
    return b;
  }
  function showOverview(){
    route=-1;category='';focus=null;ids=[...overview.ids];
    answer.innerHTML='<h3>哪些订单选了同款家具？</h3><p>德国零售商和悉尼展厅都选了旋转茶几。德国订单中的六斗柜，还出现在温哥华和里斯本的三笔酒店订单里。</p>';
    const block=document.createElement('div');
    block.className='order-links';
    for(const order of orderBook)block.append(orderRow(order,order.city+' · '+order.status,()=>showOrder(order.id)));
    answer.append(block);
    change();
  }
  function orderLinks(id){
    const records=historyOf(id);
    if(!records.length)return;
    const block=document.createElement('div');
    block.className='order-links';
    const heading=document.createElement('h4');
    heading.textContent='关联订单 · '+records.length;
    block.append(heading);
    for(const {order,record} of records){
      const b=orderRow(order,order.label+' · '+(record.group===3?'同款参考':record.rel),()=>showOrder(order.id,id));
      if(record.group===3)b.classList.add('reference');
      block.append(b);
    }
    answer.append(block);
  }
  function showOrder(id,origin=null,group=0){
    const order=orderById.get(id);
    const source=order.records.find(r=>r.id===origin);
    if(source)group=source.group;
    focus=id;category='';
    const records=order.records.filter(r=>r.group===group);
    // Preserve the evidence trail even when opening an order from a distant node.
    const path=source?source.path.slice(1):[];
    ids=[...new Set([id,...path,...records.map(r=>r.id)])].slice(0,7);
    answer.innerHTML='<h3>'+id+'</h3><p class="order-meta">'+order.name+' · '+order.city+'</p>'+
      '<div class="order-summary"><b>'+order.amount+'</b><span>'+order.status+'</span></div>';
    if(source){
      const trail=document.createElement('div');
      trail.className='order-trail';
      const title=document.createElement('strong');
      title.textContent=group===3?'同款参考 · '+source.rel:'关联路径 · '+source.rel;
      trail.append(title);
      [...source.path].reverse().forEach((key,i)=>{
        if(i)trail.append(' → ');
        if(key===id){
          const code=document.createElement('span');
          code.textContent=id;trail.append(code);
        }
        else trail.append(btn(byId.get(key).label,()=>showNode(key)));
      });
      answer.append(trail);
    }
    const tabs=document.createElement('div');
    tabs.className='order-groups';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','订单关联资料');
    groups.forEach((label,i)=>{
      const b=btn(label,()=>{
        showOrder(id,null,i);
        answer.querySelector('.order-groups [aria-pressed=true]').focus({preventScroll:true});
      });
      b.setAttribute('aria-pressed',i===group);
      tabs.append(b);
    });
    answer.append(tabs);
    if(group===3){
      const note=document.createElement('p');
      note.className='reference-hint';
      note.textContent='按相同商品匹配其他订单和询价记录。询价方仅供选品参考。';
      answer.append(note);
    }
    const list=document.createElement('div');list.className='link-list order-records';
    for(const record of records){
      const n=byId.get(record.id);
      const b=btn('',()=>showNode(n.id));
      b.dataset.record=n.id;
      b.classList.toggle('picked',origin===n.id);
      b.innerHTML='<span>'+record.rel+'</span><b>'+n.label+'</b>';
      b.title=record.path.map(key=>byId.get(key).label).join(' → ');
      list.append(b);
    }
    answer.append(list);
    change(source?.path);
  }

  routes.forEach((item,i)=>choices.append(btn(item.title,()=>showRoute(i))));
  Object.keys(palette).forEach(type=>{
    const b=btn(type,()=>category===type?reset():showCategory(type));
    b.style.setProperty('--hue',palette[type][0]);b.prepend(document.createElement('i'));legend.append(b);
  });
  function neighborhood(n){
    return edges.filter(e=>e.from===n.id||e.to===n.id)
      .map(e=>({other:byId.get(e.from===n.id?e.to:e.from),out:e.from===n.id,rel:e.rel}));
  }
  for(const [i,n] of nodes.entries()){
    const b=btn('',e=>{if(performance.now()>skipClick||!e.detail)showNode(n.id)});
    n.index=i;n.neighbors=neighborhood(n);n.b=b;n.x=0;n.y=0;
    const [c,d,pic]=palette[n.type];
    b.className='g-node';b.dataset.id=n.id;b.setAttribute('aria-label',n.type+' '+n.label);
    b.style.setProperty('--hue',c);b.style.setProperty('--shade',d);b.style.setProperty('--halo',c+'50');
    b.style.setProperty('--size',(9+Math.min(10,n.neighbors.length*1.5))+'px');
    b.innerHTML='<span class="bead">'+icon(pic)+'</span><span class="g-label">'+n.label+'</span>';
    b.onpointerenter=e=>{if(!drag&&e.pointerType!=='touch')mark(n)};
    b.onpointerleave=()=>{if(!drag&&over===n)mark(null)};
    b.onfocus=()=>{if(b.matches(':focus-visible'))mark(n)};
    b.onblur=()=>{if(over===n)mark(null)};
    b.onkeydown=e=>{
      if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();
      const list=ids.map(id=>byId.get(id));
      const delta=['ArrowRight','ArrowDown'].includes(e.key)?1:-1;
      const next=(list.indexOf(n)+delta+list.length)%list.length;
      list[next].b.focus({preventScroll:true});
    };
    area.append(b);
  }
  for(const e of edges){e.a=byId.get(e.from);e.b=byId.get(e.to)}
  function mark(n){
    over=n;
    for(const item of nodes){
      item.b.classList.toggle('peek',item===n);
      item.b.classList.toggle('closeby',!!n&&n.neighbors.some(link=>link.other===item)&&!major.has(item.id));
    }
    request();
  }
  function list(items){
    const row=document.createElement('div');row.className='path-list';
    for(const n of items){
      const b=btn(n.label,()=>showNode(n.id));b.prepend(document.createElement('i'));
      b.style.setProperty('--hue',palette[n.type][0]);b.title=n.type+' · '+n.label;row.append(b);
    }
    answer.append(row);
  }
  function change(path=[]){
    major=new Set(ids);
    const order=orderById.get(focus);
    const scope=order?new Set([focus,...order.records.map(r=>r.id)]):null;
    shown=scope?nodes.filter(n=>scope.has(n.id)):nodes;
    const trace=route===-1?overview:routes[route];
    // Shortcuts appear only for the selected record. Drawing every shortcut at once
    // would obscure the actual relationships between the surrounding nodes.
    const visibleEdges=edges.filter(e=>(!scope||(scope.has(e.from)&&scope.has(e.to)))&&
      (!e.shortcut||e.from===focus||e.to===focus));
    const onPath=e=>path.some((id,i)=>i>0&&((id===e.to&&path[i-1]===e.from)||(id===e.from&&path[i-1]===e.to)));
    activeLinks=new Set(visibleEdges.filter(e=>focus?
      onPath(e)||((e.from===focus||e.to===focus)&&major.has(e.from)&&major.has(e.to)):
      !category&&major.has(e.from)&&major.has(e.to)&&trace.links.some(([a,b])=>
        (ids[a]===e.from&&ids[b]===e.to)||(ids[b]===e.from&&ids[a]===e.to))));
    backdrop=visibleEdges.filter(e=>!activeLinks.has(e));
    select('.node-count').textContent=order?order.records.length+' 条关联记录':nodes.length+' 个节点 · '+edges.length+' 条关系';
    [...switcher.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===0?isOverview():focus===b.dataset.order));
    [...choices.children].forEach((b,i)=>b.setAttribute('aria-pressed',!focus&&!category&&i===route));
    [...legend.children].forEach((b,i)=>b.setAttribute('aria-pressed',Object.keys(palette)[i]===category));
    for(const n of nodes){
      n.b.hidden=!!scope&&!scope.has(n.id);
      n.major=major.has(n.id);
      n.b.classList.toggle('purchase',orderById.has(n.id));
      n.b.classList.toggle('major',n.major);n.b.classList.toggle('focus',n.id===focus);
      n.b.tabIndex=n.major?0:-1;
      n.b.setAttribute('aria-pressed',n.id===focus);
    }
    mark(null);pins.clear();zoom=1;panX=panY=0;phase=0;
    select('.readout').scrollTop=0;
    if(!reduce.matches)answer.animate([{opacity:.15,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:310,easing:'ease-out'});
    layout();request();
  }
  function reset(){
    if(route<0)showOverview();else showRoute(route);
  }
  function showRoute(i){
    route=i;category='';focus=null;
    const current=routes[i];ids=[...current.ids];
    answer.innerHTML='<h3>'+current.question+'</h3><p>'+current.answer+'</p><span class="sub">查询依据</span>';
    list(ids.map(id=>byId.get(id)));
    if(current.demo!==undefined){
      const go=btn(current.demo?'查看自动接待 →':'查看自动上品 →',()=>{
        if(dialog.open)dialog.close();
        document.dispatchEvent(new CustomEvent('enki:desk',{detail:i}));
      });
      go.className='see-desk';
      answer.append(go);
    }
    change();
  }
  function showCategory(type){
    category=type;focus=null;
    const filtered=nodes.filter(n=>n.type===type);ids=filtered.map(n=>n.id);
    answer.innerHTML='<h3>'+type+'</h3><p>共 '+filtered.length+' 个节点，选择一项查看关联记录。</p>';
    list(filtered);change();
  }
  function showNode(id){
    const n=byId.get(id);if(!n)return;
    if(orderById.has(id)){showOrder(id,focus);return}
    category='';focus=id;
    // Keep the map legible on small screens. Every direct record stays in the side panel.
    const related=[...new Set(n.neighbors.map(obj=>obj.other.id))];
    const featured=routes[route]?.ids||overview.ids;
    related.sort((a,b)=>Number(featured.includes(b))-Number(featured.includes(a)));
    ids=[...new Set([id,...historyOf(id).map(entry=>entry.order.id),...related])].slice(0,7);
    answer.innerHTML='<span class="sub"><strong>'+n.type+'</strong></span><h3>'+n.label+'</h3><p>'+n.description+'</p>';
    orderLinks(id);
    answer.insertAdjacentHTML('beforeend',n.facts.map(([k,v])=>'<dl><dt>'+k+'</dt><dd>'+v+'</dd></dl>').join('')+
      '<p class="link-title">关联资料</p>');
    if(n.image){
      const img=new Image();
      img.src=n.image;img.alt=n.label;img.className='detail-photo';
      answer.querySelector('.order-links').after(img);
    }
    const links=document.createElement('div');links.className='link-list';
    for(const rel of n.neighbors){
      if(rel.other.type==='订单')continue;
      const b=btn('',()=>showNode(rel.other.id));
      const name=document.createElement('b');name.textContent=rel.other.label;
      const word=document.createElement('span');word.textContent=rel.rel;
      if(rel.out)b.append(word,name);else b.append(name,word);
      b.setAttribute('aria-label',rel.out?n.label+rel.rel+rel.other.label:rel.other.label+rel.rel+n.label);
      links.append(b);
    }
    answer.append(links);change();
  }
  // Lay out the current trace before distributing the surrounding connected records.
  function layout(){
    if(!w||!h)return;
    const slim=w<486,tall=w/h<1.14;
    const trace=isOverview()?(tall
      ? [[.22,.10],[.76,.10],[.23,.32],[.69,.38],[.235,.59],[.745,.62],[.50,.825]]
      : [[.112,.51],[.237,.18],[.377,.433],[.605,.41],[.788,.132],[.877,.518],[.635,.77]])
      : route===0?(tall
      ? [[.20,.095],[.27,.317],[.75,.095],[.74,.316],[.32,.534],[.26,.777],[.76,.777],[.735,.535]]
      : [[.12,.20],[.28,.46],[.135,.76],[.485,.32],[.67,.57],[.855,.23],[.86,.762],[.468,.758]])
      : tall?[[.22,.115],[.71,.125],[.76,.365],[.29,.366],[.21,.605],[.69,.605],[.64,.856]]:
      [[.105,.32],[.27,.159],[.303,.541],[.5,.409],[.577,.766],[.763,.537],[.867,.199]];
    const targets=ids.map(id=>byId.get(id));
    const order=[...targets];
    if(focus||category){
      const count=targets.length;
      if(focus){
        const circle=targets.slice(1);
        circle.forEach((n,k)=>{
          const a=Math.PI*2*k/Math.max(circle.length,2)-(circle.length<3?0:Math.PI/2);
          n.tx=w*(.5+.384*Math.cos(a));n.ty=h*(.443+.336*Math.sin(a));
        });
        targets[0].tx=w*.5;targets[0].ty=h*.45;
      }else{
        const cols=Math.min(count,slim?(count>8?3:2):count>9&&w>570?4:3);
        const rows=Math.ceil(count/cols);
        order.forEach((n,i)=>{
          const row=Math.floor(i/cols),inRow=Math.min(cols,count-row*cols);
          n.tx=w*(.5+((i%cols)-(inRow-1)*.5)*(.94/cols));
          n.ty=rows===1?h*.44:38+row*(h-144)/(rows-1);
        });
      }
    } else targets.forEach((n,i)=>{n.tx=w*trace[i][0];n.ty=h*trace[i][1]});
    const outer=shown.filter(n=>!n.major);
    const maxLabel=category ? (slim&&targets.length>8?w*.30:w*.45) :
      focus&&targets.length>4?w*.296:w*.455;
    area.style.setProperty('--label-limit',Math.floor(maxLabel)+'px');
    for(const n of targets) {
      const pad=Math.min(maxLabel/2+4,Math.max(42,n.halfWidth||n.label.length*4.6+14));
      n.tx=clamp(n.tx,pad,w-pad);n.ty=clamp(n.ty,34,h-(h<391?62:66));
      if(n.tx<153&&n.ty>h-98)n.ty=h-105;
    }
    // A golden-angle distribution avoids regular rows. Use collision forces to clear labels.
    outer.forEach((n,i)=>{
      const a=n.index*2.399963+.68,r=Math.sqrt((i+1)/outer.length)*.538;
      n.tx=w*(.5+r*Math.cos(a));n.ty=h*(.46+.89*r*Math.sin(a));
    });
    for(let step=0;step<34;step++){
      for(const n of outer){
        for(const m of shown){
          if(m===n)continue;
          const dx=n.tx-m.tx,dy=n.ty-m.ty-(m.major?12:0);
          const len=Math.max(.01,Math.hypot(dx,dy));
          const r=m.major?(slim?46:63):Math.min(56,Math.sqrt(w*h/shown.length)*.58);
          if(len<r){n.tx+=dx/len*(r-len)*.44;n.ty+=dy/len*(r-len)*.44}
        }
        n.tx=clamp(n.tx,18,w-18);n.ty=clamp(n.ty,11,h-43);
      }
    }
    for(const n of nodes){
      n.labelPad=maxLabel/2+4;
      if(!n.x||reduce.matches){n.x=n.tx;n.y=n.ty}
    }
    request();
  }
  function resize(){
    const box=net.getBoundingClientRect();
    if(!box.width||!box.height)return;
    w=box.width;h=box.height;dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    area.style.removeProperty('--label-limit');
    for(const n of shown)n.halfWidth=n.b.lastElementChild.offsetWidth/2+4;
    pins.clear();panX=panY=0;zoom=1;
    layout();
  }
  function project(n){
    const pos=pins.get(n.id);
    let x=pos?pos.x:n.tx,y=pos?pos.y:n.ty;
    if(!pos&&!reduce.matches){
      const amt=n.major?2.7:6;
      x+=Math.cos(phase*.83+n.index*1.5)*amt;y+=Math.sin(phase*.63+n.index)*amt;
      if(!n.major&&energy>.01){
        const dx=x-mouseX,dy=y-mouseY;
        const force=.135*energy*Math.exp(-(dx*dx+dy*dy)/5900);
        x+=force*dx;y+=force*dy;
      }
      if(drag&&drag.node&&n.neighbors.some(o=>o.other===drag.node)){
        const p=pins.get(drag.node.id);
        if(p){x+=clamp((p.x-drag.node.tx)*.25,-72,72);y+=clamp((p.y-drag.node.ty)*.25,-58,58)}
      }
    }
    const amount=reduce.matches||drag?.node===n?1:needs;
    n.x+=(x-n.x)*amount;n.y+=(y-n.y)*amount;
    n.sx=(n.x-w*.5)*zoom+w*.5+panX;
    n.sy=(n.y-h*.5)*zoom+h*.5+panY;
    const el=n.b;
    el.style.transform='translate3d('+n.sx.toFixed(2)+'px,'+n.sy.toFixed(2)+'px,0) translate(-50%,-50%)';
    if(n===over||n.major){
      const pad=n===over?n.halfWidth:Math.min(n.halfWidth||46,n.labelPad);
      el.lastElementChild.style.left='calc(50% + '+(clamp(n.sx,pad,w-pad)-n.sx)+'px)';
    }
  }
  function line(e,hot=false){
    const {a,b}=e,dx=b.sx-a.sx,dy=b.sy-a.sy;
    const x=(a.sx+b.sx)/2-dy*(hot?.062:.135),y=(a.sy+b.sy)/2+dx*(hot?.062:.135);
    ctx.moveTo(a.sx,a.sy);ctx.quadraticCurveTo(x,y,b.sx,b.sy);
    if(!hot)return;
    ctx.stroke();
    if(!reduce.matches){
      const mix=(phase*.47+a.index*.074)%1,u=1-mix;
      ctx.beginPath();ctx.arc(u*u*a.sx+2*mix*u*x+mix*mix*b.sx,u*u*a.sy+2*u*mix*y+mix*mix*b.sy,2.7,0,Math.PI*2);
      ctx.fillStyle='#1b67ff';ctx.fill();
    }
    if(!activeLinks.has(e)||w<650||category||Math.hypot(dx,dy)<135)return;
    const tx=(a.sx+b.sx)*.25+x*.5,ty=(a.sy+b.sy)*.25+y*.5;
    ctx.font='13px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    const width=ctx.measureText(e.rel).width+14;
    if(nodes.some(n=>n.major&&Math.abs(n.sx-tx)<n.halfWidth+width*.5&&Math.abs(n.sy+40-ty)<23))return;
    ctx.beginPath();ctx.fillStyle='rgba(244,250,255,.95)';
    ctx.roundRect(tx-width*.5,ty-11,width,22,11);ctx.fill();ctx.fillStyle='#365ba1';ctx.fillText(e.rel,tx,ty);
  }
  function frame(now){
    raf=0;
    const dt=last?Math.min((now-last)/1000,.065):.017;last=now;
    if(!reduce.matches)phase+=dt;
    needs=1-Math.exp(-dt*9.5);
    if(pointer){
      if(energy<.01){mouseX=pointer.x;mouseY=pointer.y}
      mouseX+=(pointer.x-mouseX)*needs;mouseY+=(pointer.y-mouseY)*needs;
    }
    energy+=((pointer&&!drag?1:0)-energy)*(1-Math.exp(-dt*6.2));
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    for(const n of shown)project(n);
    ctx.lineWidth=1;ctx.strokeStyle=orderById.has(focus)?'#538be544':'#508ae531';ctx.beginPath();
    for(const e of backdrop)line(e);
    ctx.stroke();
    if(over||category){
      ctx.lineWidth=1.3;ctx.strokeStyle='#4689f58c';
      for(const e of backdrop)if(over===e.a||over===e.b||e.a.type===category||e.b.type===category){
        ctx.beginPath();line(e,true);
      }
    }
    ctx.lineWidth=2.25;ctx.strokeStyle='#337afa';
    for(const e of activeLinks){ctx.beginPath();line(e,true)}
    if(!reduce.matches&&visible&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  function request(){if(!raf)raf=requestAnimationFrame(frame)}
  function visibility(){cancelAnimationFrame(raf);raf=0;last=0;if(!document.hidden&&visible)request()}
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;visibility()}).observe(net);
  new ResizeObserver(resize).observe(net);document.addEventListener('visibilitychange',visibility);
  reduce.addEventListener('change',()=>{layout();visibility()});
  function mousePoint(e){
    const box=net.getBoundingClientRect();
    return {x:(e.clientX-box.x-w/2-panX)/zoom+w/2,y:(e.clientY-box.y-h/2-panY)/zoom+h/2};
  }
  function clampView(){
    const mx=w*(zoom*.5+.14),my=h*(zoom*.5+.14);
    panX=clamp(panX,-mx,mx);panY=clamp(panY,-my,my);
  }
  net.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.target.closest('.map-zoom'))return;
    const el=e.target.closest('.g-node');
    const n=el?byId.get(el.dataset.id):null;
    if(e.pointerType==='touch'&&!n&&!dialog.open)return;
    moved=false;drag={id:e.pointerId,node:n,startX:e.clientX,startY:e.clientY,panX,panY,x:n?.x,y:n?.y};
    (el||net).setPointerCapture(e.pointerId);net.classList.add('holding');mark(n);
  });
  net.addEventListener('pointermove',e=>{
    pointer=mousePoint(e);
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
    if(!moved&&Math.hypot(dx,dy)<5)return;
    moved=true;
    if(drag.node){
      const pad=drag.node.major?39:15;
      const x=clamp(drag.x+dx/zoom,(pad-w/2-panX)/zoom+w/2,(w/2-pad-panX)/zoom+w/2);
      const y=clamp(drag.y+dy/zoom,(24-h/2-panY)/zoom+h/2,(h/2-50-panY)/zoom+h/2);
      pins.set(drag.node.id,{x,y});
    }else{panX=drag.panX+dx;panY=drag.panY+dy;clampView()}
    request();
  });
  function release(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(moved)skipClick=performance.now()+270;
    drag=null;moved=false;net.classList.remove('holding');mark(null);
  }
  net.addEventListener('pointerup',release);net.addEventListener('pointercancel',release);
  net.addEventListener('pointerleave',()=>{pointer=null;if(!drag)mark(null)});
  function scale(f,x=w/2,y=h/2){
    const old=zoom;zoom=clamp(old*f,.65,2.4);
    panX=(panX+w/2-x)*zoom/old+x-w/2;panY=(panY+h/2-y)*zoom/old+y-h/2;
    clampView();request();
  }
  mapButtons[0].onclick=()=>scale(1.22);mapButtons[1].onclick=()=>scale(1/1.22);
  mapButtons[2].onclick=()=>{search.value='';hide();showOverview()};
  net.addEventListener('wheel',e=>{
    if(!dialog.open&&!e.ctrlKey)return;
    e.preventDefault();
    const box=net.getBoundingClientRect();scale(Math.exp(-e.deltaY*.0017),e.clientX-box.x,e.clientY-box.y);
  },{passive:false});
  expand.onclick=()=>{
    if(dialog.open){dialog.close();return}
    home.style.height=home.offsetHeight+'px';expand.setAttribute('autofocus','');dialog.append(atlas);dialog.showModal();hide();
    expand.innerHTML=icon('<path d="m5 5 14 14M19 5 5 19"/>');expand.title='退出全屏';
    expand.setAttribute('aria-label',expand.title);expand.focus({preventScroll:true});resize();
  };
  dialog.onclose=()=>{
    home.append(atlas);home.style.height='';expand.removeAttribute('autofocus');hide();
    expand.innerHTML=icon('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>');expand.title='全屏查看';
    expand.setAttribute('aria-label',expand.title);expand.focus({preventScroll:true});resize();
  };
  function hide(){results.hidden=true;search.setAttribute('aria-expanded',false);search.removeAttribute('aria-activedescendant');sel=-1}
  function pick(n){search.value='';hide();showNode(n.id);search.blur()}
  function display(){
    const q=search.value.toLowerCase().trim();
    const rank=n=>n.label.toLowerCase()===q?0:n.label.toLowerCase().includes(q)?1:n.type===q?2:3;
    matches=nodes.filter(n=>[n.label,n.type,n.id,n.description,...n.facts.flat()].join(' ').toLowerCase().includes(q)).sort((a,b)=>rank(a)-rank(b));
    if(!q)matches=ids.map(id=>byId.get(id));
    results.replaceChildren();sel=-1;
    matches.forEach((n,i)=>{
      const b=btn(n.label,()=>pick(n));b.id='result-'+i;b.setAttribute('role','option');b.tabIndex=-1;
      const t=document.createElement('small');t.textContent=n.type;b.append(t);results.append(b);
    });
    if(!matches.length)results.innerHTML='<p>未找到匹配项，请试试订单号或型号。</p>';
    results.hidden=false;search.setAttribute('aria-expanded',true);
  }
  search.addEventListener('input',display);search.addEventListener('focus',display);search.addEventListener('click',display);
  search.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!results.hidden){e.preventDefault();e.stopPropagation();hide();return}
    if(e.key==='Tab'){hide();return}
    if(e.isComposing)return;
    if(e.key==='Enter'&&!results.hidden&&matches.length){e.preventDefault();pick(matches[Math.max(0,sel)]);return}
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();if(results.hidden)display();if(!matches.length)return;
    sel=sel<0?(e.key==='ArrowUp'?matches.length-1:0):(sel+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length;
    [...results.children].forEach((b,i)=>b.setAttribute('aria-selected',sel===i));
    search.setAttribute('aria-activedescendant','result-'+sel);
    results.children[sel].scrollIntoView({block:'nearest',behavior:'instant'});
  });
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.node-search'))hide()});
  document.addEventListener('enki:trace',({detail})=>{
    if(!routes[detail])return;
    search.value='';hide();showRoute(detail);
    const target=matchMedia('(max-width:860px)').matches?select('.readout'):atlas;
    target.scrollIntoView({block:'center'});
    choices.children[detail].focus({preventScroll:true});
  });
  showOverview();resize();
})();
