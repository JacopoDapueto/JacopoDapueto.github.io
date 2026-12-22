// The three research areas: small animations drawn on canvas from recorded frames and dataset images.
{
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const W=360, S=270, HH=366   // drawing units: picture 360x270, strip of variables below
let ink={}
const theme=()=>{const p=document.createElement('i');document.body.append(p);for(const n of ['ink','soft','line','link','mark','field','bg']){p.style.color=`var(--${n})`;ink[n]=getComputedStyle(p).color}p.remove()}
const text=(c,t,x,y,col,size=14,w=600,al='left')=>{c.font=`${w} ${size}px "Instrument Sans",sans-serif`;c.textAlign=al;c.fillStyle=col;c.fillText(t,x,y)}
const tag=(c,t,x,y)=>{c.font='600 13px "Instrument Sans",sans-serif';const w=c.measureText(t).width;c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.roundRect(x,y,w+16,24,5);c.fill();text(c,t,x+8,y+16.5,'#1d2126',13)}
const load=src=>{const i=new Image(); i.src=src; return i}, ready=i=>i.complete&&i.naturalWidth>0
// a row of variables: the active one is filled
const chips=(c,names,on,col)=>{const g=6, w=(W-28-g*(names.length-1))/names.length; names.forEach((n,i)=>{const x=14+i*(w+g), a=n===on; c.fillStyle=a?col:ink.bg; c.strokeStyle=a?col:ink.line; c.lineWidth=1.5; c.beginPath(); c.roundRect(x,S+14,w,32,6); c.fill(); c.stroke(); text(c,n,x+w/2,S+35,a?ink.bg:ink.ink,names.length>4?13:14,600,'center')})}

// 1. Human motion: rendered clips. The upper body of motion A is combined with the legs of motion B
const human=()=>{
  const A=load('resrc/motion-a.jpg'), B=load('resrc/motion-b.jpg'), AB=load('resrc/motion-swap.jpg'), N=33, COL=6, F=320, FPS=12, REST=8
  let t=0
  const step=dt=>{t=(t+dt)%(2*(N+REST)/FPS)}
  const draw=c=>{const j=t*FPS, f=Math.floor(Math.max(0,Math.min(N-1,j<N+REST?j:2*N+REST-1-j)))
    c.fillStyle=ink.bg; c.fillRect(0,0,W,S)
    const clip=(s,sx,sw,x,y,w,h)=>{c.fillStyle=ink.field; c.fillRect(x,y,w,h); if(ready(s)) c.drawImage(s,f%COL*F+sx,Math.floor(f/COL)*F,sw,F,x,y,w,h)}
    clip(A,0,320,0,0,134,134); clip(B,0,320,0,136,134,134); clip(AB,28,266,136,0,224,270)
    tag(c,'motion A',5,105); tag(c,'motion B',5,241); tag(c,'combined',142,6)
    const half=(W-34)/2
    ;[['upper body from A',ink.mark],['legs from B',ink.link]].forEach(([n,col],i)=>{const x=14+i*(half+6); c.fillStyle=col; c.beginPath(); c.roundRect(x,S+14,half,32,6); c.fill(); text(c,n,x+half/2,S+35,ink.bg,14,600,'center')})
    text(c,'Each body part is its own variable',14,S+73,ink.ink,15)}
  return {step,draw,warm:1.9,sheets:[A,B,AB]}}

// 2. Reinforcement learning: three recorded Robosuite episodes (Stack task, Panda arm). s: first frame, n: frames, p: gripper position in the picture
const agent=()=>{
  const E=[{"s":0,"n":34,"p":[[0.448,0.365],[0.413,0.439],[0.365,0.509],[0.316,0.551],[0.282,0.571],[0.264,0.582],[0.26,0.644],[0.26,0.708],[0.26,0.745],[0.259,0.764],[0.259,0.774],[0.259,0.779],[0.259,0.781],[0.259,0.743],[0.258,0.675],[0.257,0.614],[0.256,0.578],[0.271,0.554],[0.318,0.534],[0.371,0.525],[0.424,0.521],[0.476,0.519],[0.512,0.518],[0.534,0.525],[0.543,0.587],[0.546,0.626],[0.547,0.646],[0.547,0.657],[0.547,0.662],[0.547,0.665],[0.547,0.627],[0.547,0.559],[0.548,0.503],[0.548,0.471]]},{"s":34,"n":41,"p":[[0.457,0.342],[0.421,0.418],[0.375,0.5],[0.325,0.546],[0.288,0.569],[0.267,0.581],[0.26,0.643],[0.258,0.707],[0.259,0.745],[0.259,0.764],[0.259,0.774],[0.259,0.779],[0.259,0.782],[0.259,0.744],[0.259,0.676],[0.258,0.615],[0.257,0.578],[0.273,0.546],[0.321,0.511],[0.372,0.497],[0.421,0.49],[0.469,0.487],[0.516,0.485],[0.565,0.484],[0.616,0.483],[0.669,0.482],[0.71,0.481],[0.735,0.482],[0.746,0.536],[0.748,0.58],[0.747,0.605],[0.748,0.617],[0.749,0.623],[0.749,0.626],[0.749,0.627],[0.748,0.628],[0.747,0.628],[0.745,0.592],[0.742,0.528],[0.743,0.472],[0.748,0.439]]},{"s":75,"n":41,"p":[[0.439,0.342],[0.404,0.419],[0.357,0.501],[0.311,0.546],[0.28,0.569],[0.263,0.581],[0.259,0.643],[0.258,0.707],[0.259,0.745],[0.259,0.764],[0.259,0.774],[0.259,0.78],[0.259,0.782],[0.259,0.744],[0.259,0.676],[0.257,0.615],[0.257,0.578],[0.273,0.546],[0.321,0.511],[0.372,0.497],[0.421,0.491],[0.468,0.487],[0.516,0.485],[0.565,0.484],[0.616,0.483],[0.668,0.482],[0.71,0.482],[0.735,0.482],[0.746,0.536],[0.748,0.58],[0.747,0.605],[0.747,0.617],[0.748,0.623],[0.749,0.626],[0.749,0.627],[0.748,0.628],[0.747,0.628],[0.744,0.576],[0.742,0.512],[0.744,0.462],[0.749,0.434]]}], sheet=load('resrc/robosuite.jpg'), FW=440, FH=330, COL=8
  const say=['Plans how to stack the cubes','The green cube moves: new plan','The colour changes: same plan'], what=['arm','position','colour'], HOLD=1.5, END=1.1, FPS=9
  let e=0, t=0
  const step=dt=>{t+=dt; if(t>HOLD+E[e].n/FPS+END){t=0; e=(e+1)%E.length}}
  const frame=(c,i)=>c.drawImage(sheet,i%COL*FW,Math.floor(i/COL)*FH,FW,FH,0,0,W,S)
  const draw=c=>{const ep=E[e], f=Math.max(0,Math.min(ep.n-1,Math.floor((t-HOLD)*FPS))), last=E[(e+2)%3]
    c.fillStyle=ink.field; c.fillRect(0,0,W,S)
    if(ready(sheet)){frame(c,ep.s+f); if(t<.45){c.globalAlpha=1-t/.45; frame(c,last.s+last.n-1); c.globalAlpha=1}}
    const dots=(p,from,to,col)=>{for(let i=from;i<to;i++){c.fillStyle=col;c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=1.4;c.beginPath();c.arc(p[i][0]*W,p[i][1]*S,3.6,0,7);c.fill();c.stroke()}}
    if(e===1&&t>.45&&t<HOLD) dots(last.p,17,last.n-4,`rgba(163,42,75,${1-(t-.45)/(HOLD-.45)})`)
    if(t>.45) dots(ep.p,f+1,Math.min(ep.n-4,Math.floor((t-.45)*46)),'#17559b')
    const on=t<HOLD+.6?what[e]:'arm'; chips(c,['arm','position','colour'],on,on==='arm'?ink.link:ink.mark)
    text(c,t<HOLD+.6?say[e]:'Follows its plan',14,S+73,ink.ink,15)}
  return {step,draw,warm:3.4,sheets:[sheet]}}

// 3. Syn2Real: Texture-dSprites, composed as in the dataset code (sprite x colour x texture), beside real plankton
const syn=()=>{
  const masks=load('resrc/dsprites-masks.png'), tex=load('resrc/textures.png'), real=load('resrc/plankton.jpg')
  const RGB=['255,255,255','232,150,93','162,177,92','96,186,152','101,180,201','178,159,229','232,141,191']
  const names=['texture','colour','shape','scale','angle'], T=2.1
  const f={texture:0,colour:1,shape:1,scale:4,angle:4}, next={texture:0,colour:0,shape:0,scale:0,angle:0}
  const seq={texture:[3,4,1,0,2],colour:[4,2,6,3,5,1],shape:[2,0,1],scale:[1,5,3,4],angle:[14,27,38,4]}
  let k=0,t=0,n=0, was={...f}, buf=document.createElement('canvas'); buf.width=buf.height=336
  const advance=()=>{was={...f}; const v=names[k]; f[v]=seq[v][next[v]++%seq[v].length]}
  advance()
  const step=dt=>{t+=dt; if(t>=T){t=0; k=(k+1)%names.length; n++; advance()}}
  const sprite=v=>{const b=buf.getContext('2d'), N=buf.width; b.globalCompositeOperation='source-over'; b.fillStyle='#000'; b.fillRect(0,0,N,N)
    if(ready(masks)) b.drawImage(masks,v.angle*64+16,(v.shape*6+v.scale)*64+16,32,32,0,0,N,N)
    b.globalCompositeOperation='multiply'; b.fillStyle=`rgb(${RGB[v.colour]})`; b.fillRect(0,0,N,N)
    if(ready(tex)) b.drawImage(tex,v.texture*224+56,56,112,112,0,0,N,N); return buf}
  const draw=c=>{const z=174, y0=62, x1=W-2-z, v=names[k], u=ease((t-.15)/.8)
    c.fillStyle=ink.field; c.fillRect(0,0,W,S)
    const pic=(x,fn)=>{c.save(); c.beginPath(); c.roundRect(x,y0,z,z,6); c.clip(); fn(); c.restore()}
    pic(2,()=>{if(v==='angle'||v==='scale'){const m={...f}; let d=f[v]-was[v]; if(v==='angle'&&d>20)d-=40; if(v==='angle'&&d<-20)d+=40; m[v]=(Math.round(was[v]+d*u)+40)%40; c.drawImage(sprite(m),2,y0,z,z)}
      else {c.drawImage(sprite(was),2,y0,z,z); c.globalAlpha=u; c.drawImage(sprite(f),2,y0,z,z)}})
    pic(x1,()=>{if(!ready(real)) return; const g=i=>c.drawImage(real,i%5*224,0,224,224,x1,y0,z,z); g(n+4); c.globalAlpha=u; g(n)})
    text(c,'synthetic',2+z/2,46,ink.ink,15,600,'center'); text(c,'real',x1+z/2,46,ink.ink,15,600,'center')
    chips(c,names,v,ink.link)
    text(c,'Learnt on synthetic data, found in real data',14,S+73,ink.ink,15)}
  return {step,draw,warm:1.4,sheets:[masks,tex,real]}}

const kinds={human,agent,syn}, btn=document.getElementById('motion'), calm=matchMedia('(prefers-reduced-motion:reduce)').matches
let run=!calm, raf=0, last=0
theme()
const items=[...document.querySelectorAll('canvas[data-area]')].map(cv=>{const m=kinds[cv.dataset.area](); for(let s=0;s<m.warm;s+=1/30) m.step(1/30); return {cv,m,c:cv.getContext('2d'),seen:false}})
const paint=o=>{const k=o.cv.width/W; o.c.setTransform(k,0,0,k,0,0); o.c.clearRect(0,0,W,HH); o.m.draw(o.c,k)}
const fit=o=>{const w=Math.round(o.cv.clientWidth*Math.min(devicePixelRatio||1,2)); if(w&&w!==o.cv.width){o.cv.width=w;o.cv.height=Math.round(w*HH/W)} paint(o)}
const tick=t=>{if(!run||document.hidden||!items.some(o=>o.seen)){raf=0;return}
  raf=requestAnimationFrame(tick); const gap=t-last; if(gap<32) return; last=t
  for(const o of items) if(o.seen){o.m.step(Math.min(gap,60)/1000); paint(o)}}
const wake=()=>{if(run&&!raf) raf=requestAnimationFrame(t=>{last=t;tick(t)})}
const ro=new ResizeObserver(e=>e.forEach(x=>fit(items.find(o=>o.cv===x.target)))), io=new IntersectionObserver(e=>{e.forEach(x=>items.find(o=>o.cv===x.target).seen=x.isIntersecting);wake()})
for(const o of items){ro.observe(o.cv);io.observe(o.cv);for(const s of o.m.sheets) s.addEventListener('load',()=>paint(o))}
window.areaViews=items
document.fonts?.ready.then(()=>items.forEach(paint))
const mo=new MutationObserver(()=>{theme();items.forEach(paint)}); mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
document.addEventListener('visibilitychange',wake)
const name=()=>btn.textContent=run?'Pause animations':'Play animations'
btn.addEventListener('click',()=>{run=!run;name();wake()}); name()
}
