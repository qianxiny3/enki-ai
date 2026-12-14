// A parametric current drawn from strands and suspended particles. No image textures.
(() => {
  const prefers = matchMedia('(prefers-reduced-motion: reduce)');
  const button = document.querySelector('.motion-toggle');
  let paused = prefers.matches;
  const currents = [];
  function motion() {
    button.classList.toggle('paused',paused);
    button.title = paused ? '播放水流动画' : '暂停水流动画';
    button.setAttribute('aria-label', button.title);
    document.body.classList.toggle('still', paused);
    currents.forEach(flow=>flow.sync());
  }
  button.onclick=()=>{paused=!paused;motion()};
  prefers.addEventListener('change',()=>{paused=prefers.matches;motion()});
  document.addEventListener('visibilitychange',motion);
  const vertex = `
  precision highp float;
  attribute vec3 a;
  uniform float t, part, layer, aspect, dpi, fade;
  uniform vec3 mouse;
  uniform vec4 ripple;
  uniform vec2 velocity;
  varying vec4 col;
  float hash(vec2 p){return fract(sin(dot(p,vec2(35.12,82.33)))*1325.37);}
  void main() {
    float u=a.x, v=a.y, seed=a.z;
    float width=clamp(aspect,0.5,2.1);
    float tx=t*.54;
    float x=u;
    if(part>.5){
      x=fract(u+.017*t*(.6+seed*.55)+.02*cos(17.*v+tx)) * 1.16-.08;
    }
    float k=x*6.283185;
    float z=v-.5;
    float bank=sin(k*1.18+1.35+tx*.63+1.2*z);
    float fold=sin(5.4*x+2.6*z+tx*.64-.78);
    float phase=tx*.72+layer*1.34;
    float base=.773+.079*sin(k+.94+.38*sin(tx*.58))+.047*cos(k*1.58+2.34+phase*.61);
    base-=.164*pow(abs(x-.49)*2.,2.)+.056*sin(tx*.85-k*.84);
    float band=sin(k*1.08+2.1+tx*.6+layer*1.9);
    float twist=.245*z*band+.089*sin(k*1.46+tx*.81+z*3.62+layer*1.2)
                 +.046*sin(3.4*k-1.4*v+phase)*cos(2.*z+tx*.55);
    float y=base+twist+.048*layer+.09*z*z*fold+.012*sin(4.7*k+3.*v+tx*.41);
    float xshift=.026*fold*bank+.041*sin(k+.75*tx+3.*z);
    x+=xshift;
    if(part>.5) {
      float spread=pow(seed,4.);
      y+=(hash(a.xy)-.53)*(.007+.11*spread+.055*layer);
      y+=.016*spread*sin(5.*k+tx*1.4+v*3.);
    }
    float depth=.5+.5*sin(5.1*x+3.4*v+phase+.8);
    float lift=clamp((1.02-width)*.18,0.,.09);
    y=mix(y,.84+(y-.731)*.68,lift*9.);
    // Use one smooth, bounded displacement field for particles and strands.
    // The cross-stream component bends the surface gently without folding it.
    vec2 delta=vec2((x-mouse.x)*width,y-mouse.y);
    float influence=mouse.z*exp(-11.5*delta.x*delta.x-15.*delta.y*delta.y);
    float flex=(.84+.16*depth)*influence;
    x+=flex*(velocity.x*.016+.006*delta.y)/width;
    y+=flex*(velocity.y*.017-.012+.02*z*velocity.x+.014*delta.y);
    vec2 d=vec2((x-ripple.x)*width,y-ripple.y);
    float radius=sqrt(dot(d,d)+.0009);
    float wave=radius-.34*ripple.z;
    float strength=ripple.w*smoothstep(0.,.27,ripple.z)*exp(-1.85*ripple.z-37.*wave*wave);
    float displacement=.016*strength*cos(16.*wave);
    x+=displacement*d.x/(radius*width);
    y+=displacement*d.y/radius;
    float highlight=.36*influence+.45*strength;
    y+=fade*(y-.94)*.65-.13*fade;
    gl_Position=vec4(x*2.-1.,1.-2.*y,0.,1.);
    vec3 blue=vec3(.04,.205,.995);
    vec3 sky=vec3(.04,.665,1.);
    float opal=smoothstep(-.2,1.,cos(k*1.45+z*4.+phase));
    vec3 c=mix(blue,sky,opal*.88);
    c=mix(c,vec3(.255,.224,.946),.34*(1.-depth));
    float sheen=pow(.5+.5*sin(k*1.6+v*8.9+phase*1.4),5.);
    c=mix(c,vec3(.42,.896,1.),.47*sheen+.3*highlight);
    float alpha= (.085+.205*depth+.051*sin(24.*v+tx))*(.58+.42*cos(z*3.));
    alpha*=.75+.25*sin(32.*v);
    alpha*=1.-.36*layer;
    float size=1.;
    if(part>.5){
      float bright=pow(hash(a.zy),3.);
      size=(.88+2.08*bright+.29*influence)*dpi;
      c=mix(c,vec3(.96,1.,1.),smoothstep(.28,.83,seed));
      alpha=(.27+.49*bright)*smoothstep(.04,.86,width);
    } else {
      c=mix(c,vec3(.97,.995,1.),.73*smoothstep(.72,1.,seed));
      alpha+=.045*seed;
    }
    gl_PointSize=size;
    col=vec4(c,alpha);
  }`;
  const frag=`precision highp float;
    varying vec4 col;
    uniform float part;
    void main(){
      float a=col.a;
      if(part>.5) a*=1.-smoothstep(.22,.5,length(gl_PointCoord-vec2(.5)));
      gl_FragColor=vec4(col.rgb,a);
    }`;
  function create(canvas,small){
    const elem=canvas.parentNode;
    const gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true,depth:false,powerPreference:'low-power'});
    let w=1,h=1,dpr=1,visible=false,raf=0,last=0,t=small?7.9:1.85,progress=0;
    let cursorX=.5,cursorY=.72,aim=0,hover=0,mx=.5,my=.72;
    let vx=0,vy=0,dx=0,dy=0,gain=0,lastInput=0;
    const ripple=[.5,.5,8,0];
    const ease=(rate,dt)=>1-Math.exp(-rate*dt);
    const limit=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
    function point(e) {
      if(paused)return;
      const rect=canvas.getBoundingClientRect();
      const x=limit((e.clientX-rect.left)/rect.width,0,1);
      const y=limit((e.clientY-rect.top)/rect.height,0,1);
      if(!aim&&hover<.018){mx=x;my=y;vx=vy=dx=dy=0}
      cursorX=x;cursorY=y;aim=1;
      lastInput=performance.now();
    }
    elem.addEventListener('pointermove',point,{passive:true});
    elem.addEventListener('pointerdown',e=>{
      if(paused||e.button!==0||e.target.closest('a,button'))return;
      point(e);
      if(ripple[2]<1.48)return;
      ripple[0]=cursorX;ripple[1]=cursorY;ripple[2]=0;ripple[3]=1;
    },{passive:true});
    elem.addEventListener('pointerleave',()=>aim=0);
    elem.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')aim=0;});
    elem.addEventListener('pointercancel',()=>aim=0);
    window.addEventListener('blur',()=>aim=0);
    function advance(dt,now){
      // Two critically damped stages smooth changes of direction and pointer exit.
      const aspect=limit(w/h,.5,2.1);
      const offsetX=(cursorX-mx)*aspect,offsetY=cursorY-my;
      const limitSpeed=Math.min(10,1.65/Math.max(.0001,Math.hypot(offsetX,offsetY)));
      const k=ease(16,dt);
      vx+=((aim?offsetX*limitSpeed:0)-vx)*k;
      vy+=((aim?offsetY*limitSpeed:0)-vy)*k;
      mx+=vx*dt/aspect;my+=vy*dt;
      dx+=(Math.tanh(vx*.96)-dx)*ease(7,dt);
      dy+=(Math.tanh(vy*.96)-dy)*ease(7,dt);
      const idle=Math.max(0,now-lastInput-140)/1000;
      gain+=(aim*Math.exp(-idle*2.35)-gain)*ease(8.8,dt);
      hover+=(gain-hover)*ease(8,dt);
      ripple[2]=Math.min(8,ripple[2]+dt);
    }
    let render;
    if(gl){
      const program=gl.createProgram();
      function shader(type,src){
        const s=gl.createShader(type); gl.shaderSource(s,src);gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
        gl.attachShader(program,s);
      }
      shader(gl.VERTEX_SHADER,vertex);shader(gl.FRAGMENT_SHADER,frag);gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      const a=gl.getAttribLocation(program,'a');
      gl.enableVertexAttribArray(a);
      const loc={};for(const n of ['t','layer','part','aspect','dpi','fade','mouse','velocity','ripple'])loc[n]=gl.getUniformLocation(program,n);
      const thin=innerWidth<720||small;
      let seed=1452;
      const rand=()=>((seed=(seed*16807)%2147483647)-1)/2147483646;
      const mesh=(pts)=>{
        const b=gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER,b);
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pts),gl.STATIC_DRAW);
        return {length:pts.length/3,buf:b};
      };
      const strips=[],dots=[];
      const rows=thin?96:159,cols=thin?135:242;
      for(let j=0;j<rows;j++){
        const value=(j+.35*rand())/rows, opacity=rand();
        for(let i=0;i<=cols;i++){
          const u=(j%2?cols-i:i)/cols;
          strips.push(u*1.26-.13,value,opacity);
        }
      }
      for(let j=0;j<(thin?6600:14100);j++)dots.push(rand(),rand(),rand());
      const strands=mesh(strips),sparks=mesh(dots);
      const bind=b=>{gl.bindBuffer(gl.ARRAY_BUFFER,b.buf);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0)};
      render=()=>{
        gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(loc.t,t);gl.uniform1f(loc.dpi,dpr);gl.uniform1f(loc.aspect,w/h);gl.uniform1f(loc.fade,progress);
        gl.uniform3f(loc.mouse,mx,my,hover);
        gl.uniform2f(loc.velocity,dx,dy);gl.uniform4fv(loc.ripple,ripple);
        for(let k=2;k>=0;k--){
          gl.uniform1f(loc.layer,k*.84);
          bind(strands);gl.uniform1f(loc.part,0);gl.drawArrays(gl.LINE_STRIP,0,strands.length);
          bind(sparks);gl.uniform1f(loc.part,1);gl.drawArrays(gl.POINTS,0,sparks.length);
        }
      };
      canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);});
      canvas.addEventListener('webglcontextrestored',()=>{location.reload()},{once:true});
    } else {
      const ctx=canvas.getContext('2d');
      render=()=>{
        ctx.setTransform(dpr,0,0,dpr,0,0);
        ctx.clearRect(0,0,w,h);
        for(let i=0;i<135;i++) {
          const f=i/135;
          ctx.beginPath();
          ctx.strokeStyle='hsla('+(207+24*Math.sin(f*5+t*.22))+',98%,55%,.29)';
          for(let j=-2;j<=155;j++){
            const x=j/153;
            let y=.79+.12*Math.sin(x*6+f*3+t*.25)+.084*Math.sin(x*11-f*4+t*.53)-.4*(x-.5)**2+.15*(f-.5);
            const effect=hover*Math.exp(-12*(x-mx)**2-13*(y-my)**2);
            y+=effect*(dy*.017-.012+.02*(f-.5)*dx);
            const wave=Math.hypot((x-ripple[0])*w/h,y-ripple[1])-.34*ripple[2];
            y+=Math.cos(16*wave)*.012*Math.exp(-1.85*ripple[2]-37*wave*wave)*Math.min(1,ripple[2]*3.5);
            ctx.lineTo((x+.016*dx*effect)*w,h*(y-.1*progress));
          }
          ctx.stroke();
        }
      };
    }
    function resize(){
      w=elem.clientWidth;h=elem.clientHeight;if(!w||!h)return;
      dpr=Math.min(devicePixelRatio||1,1.7,2350/Math.max(w,h));
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);render();
    }
    function tick(now){
      if(!last)last=now-17;
      let dt=(now-last)/1000;
      if(dt>.014){
        dt=Math.min(.046,dt); last=now;
        t+=dt*.59;
        const slices=Math.ceil(dt/.01);
        for(let i=0;i<slices;i++)advance(dt/slices,now);
        render();
      }
      raf=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(raf); last=0;
      if(paused||!visible||document.hidden)aim=0;
      if(!paused&&visible&&!document.hidden) raf=requestAnimationFrame(tick);
      else if(visible&&!document.hidden) render();
    }
    const ob=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
    ob.observe(elem);new ResizeObserver(resize).observe(elem);resize();
    if(!small)document.addEventListener('enki:scroll',e=>{progress=e.detail});
    currents.push({sync});
  }
  create(document.getElementById('liquid'),false);
  create(document.getElementById('foot-water'),true);
  motion();
})();
