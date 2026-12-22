// The three research areas: small animations drawn on canvas.
// The human figure is ray-marched with WebGL; the other two use recorded frames and dataset images.
{
const NC=18, NB=9
const FRAG=`precision highp float;
uniform vec2 R; uniform vec3 O,X,Y,Z; uniform float F,G; uniform vec4 A[${NC}],B[${NC}]; uniform vec3 C[${NC}]; uniform vec3 P[${NB}],H[${NB}]; uniform vec3 Q[${NB}]; uniform vec3 K,L1,L2; uniform float D;
float cap(vec3 p,vec4 a,vec4 b){vec3 q=p-a.xyz,d=b.xyz-a.xyz;float h=clamp(dot(q,d)/max(dot(d,d),1e-5),0.,1.);return length(q-d*h)-mix(a.w,b.w,h);}
float box(vec3 p,vec3 b){vec3 q=abs(p)-b+.03;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.03;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float solid(vec3 p){float d=9.;for(int i=0;i<${NC};i++)if(A[i].w>0.)d=smin(d,cap(p,A[i],B[i]),.035);for(int i=0;i<${NB};i++)if(H[i].y>.01)d=min(d,box(p-P[i],H[i]));return d;}
vec3 col(vec3 p){float m=9.;vec3 c=vec3(0.);float ws=0.;for(int i=0;i<${NC};i++)if(A[i].w>0.){float d=cap(p,A[i],B[i]);float w=exp(-max(d,0.)*90.);c+=C[i]*w;ws+=w;m=min(m,d);}c/=max(ws,1e-6);for(int i=0;i<${NB};i++)if(H[i].y>.01){float d=box(p-P[i],H[i]);if(d<m){m=d;c=Q[i];}}return c;}
vec3 nor(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*solid(p+e.xyy)+e.yyx*solid(p+e.yyx)+e.yxy*solid(p+e.yxy)+e.xxx*solid(p+e.xxx));}
float shade(vec3 o,vec3 d){float r=1.,t=.03;for(int i=0;i<26;i++){float h=solid(o+d*t);r=min(r,11.*h/t);t+=clamp(h,.03,.35);if(r<.01||t>5.)break;}return clamp(r,0.,1.);}
void main(){vec2 q=(gl_FragCoord.xy*2.-R)/R.y;vec3 d=normalize(q.x*X+q.y*Y+F*Z),sun=normalize(vec3(-.45,1.,.5));
 float tf=d.y<0.?-O.y/d.y:99.,t=0.,hit=0.;
 for(int i=0;i<64;i++){float h=solid(O+d*t);if(h<.002){hit=1.;break;}t+=h;if(t>tf||t>20.)break;}
 vec3 c=K;
 if(hit>.5&&t<tf){vec3 p=O+d*t,n=nor(p),a=col(p);float sh=shade(p+n*.012,sun),df=max(dot(n,sun),0.)*sh;float ao=clamp(.45+solid(p+n*.12)*4.6,0.,1.);
  c=a*((.42+.22*n.y)*ao+.95*df)+pow(max(dot(n,normalize(sun-d)),0.),50.)*.3*sh+pow(1.-max(dot(n,-d),0.),3.)*.12;}
 else if(tf<30.){vec3 p=O+d*tf;vec2 g=p.xz+vec2(0.,G);vec3 a=mod(floor(g.x*D+.5)+floor(g.y*D+.5),2.)<.5?L1:L2;
  float sh=shade(p+vec3(0.,.01,0.),sun),ao=clamp(.35+solid(p+vec3(0.,.1,0.))*6.,0.,1.);c=a*(.38*ao+.62*sh);c=mix(c,K,smoothstep(4.,9.,length(p.xz)));}
 gl_FragColor=vec4(pow(c,vec3(.77)),1.);}`

const gc=document.createElement('canvas'), gl=gc.getContext('webgl',{antialias:false,preserveDrawingBuffer:true})
let U=null
if(gl){const pr=gl.createProgram(); let ok=true
  for(const [t,s] of [[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,FRAG]]){const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(sh));ok=false}gl.attachShader(pr,sh)}
  gl.linkProgram(pr); if(ok&&gl.getProgramParameter(pr,gl.LINK_STATUS)){gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)
    U=Object.fromEntries([...'RXYZOFGABCPHQKD','L1','L2'].map(n=>[n,gl.getUniformLocation(pr,n)]))}}
const sub=(a,b)=>a.map((v,i)=>v-b[i]), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], unit=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)}, mix=(a,b,t)=>a+(b-a)*t, mix3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)), ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const camera=(o,to,f)=>{const z=unit(sub(to,o)),x=unit(cross(z,[0,1,0])),y=cross(x,z);return {o,x,y,z,f,on:p=>{const d=sub(p,o),w=dot(d,z);return [W/2+dot(d,x)/w*f*S/2,S/2-dot(d,y)/w*f*S/2]}}}
const W=360, S=270, HH=366   // drawing units: picture 360x270, strip of variables below
const flat=(l,n,k)=>{const a=new Float32Array(n*k);l.forEach((v,i)=>a.set(v,i*k));return a}
let q=1
const render3d=(ctx,scale,cam,caps,boxes,look)=>{
  if(!U) return
  const w=Math.round(W*scale*q),h=Math.round(S*scale*q); if(gc.width!==w||gc.height!==h){gc.width=w;gc.height=h}
  gl.viewport(0,0,w,h); gl.uniform2f(U.R,w,h); gl.uniform3fv(U.O,cam.o);gl.uniform3fv(U.X,cam.x);gl.uniform3fv(U.Y,cam.y);gl.uniform3fv(U.Z,cam.z);gl.uniform1f(U.F,cam.f)
  gl.uniform4fv(U.A,flat(caps.map(c=>c.a),NC,4));gl.uniform4fv(U.B,flat(caps.map(c=>c.b),NC,4));gl.uniform3fv(U.C,flat(caps.map(c=>c.c),NC,3))
  gl.uniform3fv(U.P,flat(boxes.map(b=>b.p),NB,3));gl.uniform3fv(U.H,flat(boxes.map(b=>b.h),NB,3));gl.uniform3fv(U.Q,flat(boxes.map(b=>b.c),NB,3))
  gl.uniform3fv(U.K,look.back);gl.uniform3fv(U.L1,look.f1);gl.uniform3fv(U.L2,look.f2);gl.uniform1f(U.D,look.tile);gl.uniform1f(U.G,look.scroll||0)
  gl.drawArrays(gl.TRIANGLES,0,3); ctx.drawImage(gc,0,0,W,S)}
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n)
let ink={}
const theme=()=>{const p=document.createElement('i');document.body.append(p);for(const n of ['ink','soft','line','link','mark','field','bg']){p.style.color=`var(--${n})`;ink[n]=getComputedStyle(p).color}p.remove()}
const text=(c,t,x,y,col,size=14,w=600,al='left')=>{c.font=`${w} ${size}px "Instrument Sans",sans-serif`;c.textAlign=al;c.fillStyle=col;c.fillText(t,x,y)}
const tag=(c,t,x,y)=>{c.font='600 13px "Instrument Sans",sans-serif';const w=c.measureText(t).width;c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.roundRect(x,y,w+16,24,5);c.fill();text(c,t,x+8,y+16.5,'#1d2126',13)}
const BLUE=[.05,.25,.6],RED=[.62,.07,.17],GREY=[.62,.65,.69]

// 1. Human motion: a walking body whose arm motion is replaced while the legs go on
const human=()=>{
  const cam=camera([2.55,1.5,3.15],[0,.97,-.12],3.55), look={back:[.74,.77,.8],f1:[.66,.69,.73],f2:[.73,.76,.79],tile:1.6}
  let ph=0, arms=0, target=0, since=0, scroll=0; const hist={arm:[],leg:[]}, trail=[[],[]]
  const pose=()=>{
    const leg=(s,p)=>{const th=.5*Math.sin(p)+.06, kn=.12+1.05*Math.pow(Math.max(0,Math.cos(p)),2)*(1), hip=[s*.105,0,0]
      const k=[hip[0],hip[1]-.43*Math.cos(th),.43*Math.sin(th)], sh=th-kn, a=[k[0],k[1]-.42*Math.cos(sh),k[2]+.42*Math.sin(sh)], ft=sh*.45+.02
      return {hip,k,a,t:[a[0],a[1]-.045+.16*Math.sin(ft),a[2]+.17*Math.cos(ft)],th}}
    const l=[leg(-1,ph),leg(1,ph+Math.PI)], y=-Math.min(...l.flatMap(v=>[v.a[1]-.055,v.t[1]-.04]))
    const lift=p=>[p[0],p[1]+y,p[2]], sway=.018*Math.sin(ph)
    const chest=[sway,.47,.03], neck=[sway,.56,.035], head=[sway,.71,.06], tw=.13*Math.sin(ph)
    const arm=(s,p)=>{const sw=-.55*Math.sin(p), e=.35+.25*Math.max(0,-Math.sin(p)), sx=[s*.205*Math.cos(tw)+sway,.49,.03+s*.205*Math.sin(tw)*-1]
      const w1=unit([s*.2,-Math.cos(sw),Math.sin(sw)]), w2=unit([s*.12,-Math.cos(sw+e),Math.sin(sw+e)])
      const g=.55*Math.sin(ph*1.5+(s>0?0:.9)), v1=unit([s*.92,.38,.1]), v2=unit([s*(.12)+g*.75,1,.12])
      const u1=unit(mix3(w1,v1,arms)), u2=unit(mix3(w2,v2,arms)), el=sx.map((v,i)=>v+u1[i]*.29), wr=el.map((v,i)=>v+u2[i]*.26), hd=wr.map((v,i)=>v+u2[i]*.08)
      return {sx,el,wr,hd,rot:mix(sw/.55,1.25+g*.9,arms)}}
    return {l:l.map(o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,Array.isArray(v)?lift(v):v]))),r:[arm(-1,ph),arm(1,ph+Math.PI)].map(o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,Array.isArray(v)?lift(v):v]))),chest:lift(chest),neck:lift(neck),head:lift(head),pel:lift([0,.04,0])}}
  let p=pose()
  const step=dt=>{ph+=dt*4.6; scroll+=dt*1.15; since+=dt; if(since>5){since=0;target=1-target}
    arms+=Math.sign(target-arms)*Math.min(Math.abs(target-arms),dt*1.1); p=pose()
    hist.arm.push(p.r[1].rot); hist.leg.push(p.l[1].th/.56); for(const k in hist) if(hist[k].length>110) hist[k].shift()
    const hand=p.r[1].hd, foot=p.l[1].a; [hand,foot].forEach((v,i)=>{for(const o of trail[i]) o[2]-=dt*1.15; trail[i].push([...v]); if(trail[i].length>34) trail[i].shift()})}
  const draw=(c,k)=>{const a=ease(arms), cp=(a1,b1,r1,r2,col)=>({a:[...a1,r1],b:[...b1,r2],c:col}), body=[.72,.75,.79]
    const caps=[cp(p.pel,p.chest,.125,.135,body),cp(p.r[0].sx,p.r[1].sx,.065,.065,body),cp(p.neck,p.head,.05,.05,body),cp(p.head,[p.head[0],p.head[1]+.06,p.head[2]],.098,.1,body)]
    p.l.forEach(l=>caps.push(cp(l.hip,l.k,.085,.06,BLUE),cp(l.k,l.a,.06,.042,BLUE),cp(l.a,l.t,.045,.035,BLUE)))
    p.r.forEach(r=>caps.push(cp(r.sx,r.el,.052,.042,RED),cp(r.el,r.wr,.042,.032,RED),cp(r.wr,r.hd,.036,.03,RED)))
    render3d(c,k,cam,caps,[],{...look,scroll})
    trail.forEach((t,i)=>{for(let j=1;j<t.length;j++){const u=cam.on(t[j-1]),v=cam.on(t[j]);c.strokeStyle=i?`rgba(23,85,155,${j/t.length*.85})`:`rgba(163,42,75,${j/t.length*.85})`;c.lineWidth=1+2*j/t.length;c.beginPath();c.moveTo(...u);c.lineTo(...v);c.stroke()}})
    tag(c,target?'arms: waving':'arms: walking',12,S-36)
    const row=(t,h,y,col,on)=>{text(c,t,14,y+5,on?col:ink.soft); c.strokeStyle=col;c.lineWidth=2.2;c.lineJoin='round';c.beginPath();h.forEach((v,i)=>c.lineTo(74+i*2.5,y-v*13+(t==='arms'?4:0)));c.stroke()}
    row('arms',hist.arm,S+30,ink.mark,true); row('legs',hist.leg,S+72,ink.link,true)}
  return {step,draw,warm:4.2}}

const load=src=>{const i=new Image(); i.src=src; return i}, ready=i=>i.complete&&i.naturalWidth>0
// a row of variables: the active one is filled
const chips=(c,names,on,col)=>{const g=6, w=(W-28-g*(names.length-1))/names.length; names.forEach((n,i)=>{const x=14+i*(w+g), a=n===on; c.fillStyle=a?col:ink.bg; c.strokeStyle=a?col:ink.line; c.lineWidth=1.5; c.beginPath(); c.roundRect(x,S+14,w,32,6); c.fill(); c.stroke(); text(c,n,x+w/2,S+35,a?ink.bg:ink.ink,names.length>4?13:14,600,'center')})}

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
let run=!calm, raf=0, last=0, slow=0
theme()
const items=[...document.querySelectorAll('canvas[data-area]')].map(cv=>{const m=kinds[cv.dataset.area](); for(let s=0;s<m.warm;s+=1/30) m.step(1/30); return {cv,m,c:cv.getContext('2d'),seen:false}})
const paint=o=>{const k=o.cv.width/W; o.c.setTransform(k,0,0,k,0,0); o.c.clearRect(0,0,W,HH); o.m.draw(o.c,k)}
const fit=o=>{const w=Math.round(o.cv.clientWidth*Math.min(devicePixelRatio||1,2)); if(w&&w!==o.cv.width){o.cv.width=w;o.cv.height=Math.round(w*HH/W)} paint(o)}
const tick=t=>{if(!run||document.hidden||!items.some(o=>o.seen)){raf=0;return}
  raf=requestAnimationFrame(tick); const gap=t-last; if(gap<32) return; last=t
  if(gap>75&&gap<1000&&++slow>8&&q>.4){q*=.75;slow=0}
  for(const o of items) if(o.seen){o.m.step(Math.min(gap,60)/1000); paint(o)}}
const wake=()=>{if(run&&!raf) raf=requestAnimationFrame(t=>{last=t;tick(t)})}
const ro=new ResizeObserver(e=>e.forEach(x=>fit(items.find(o=>o.cv===x.target)))), io=new IntersectionObserver(e=>{e.forEach(x=>items.find(o=>o.cv===x.target).seen=x.isIntersecting);wake()})
for(const o of items){ro.observe(o.cv);io.observe(o.cv);for(const s of o.m.sheets||[]) s.addEventListener('load',()=>paint(o))}
window.areaViews=items
document.fonts?.ready.then(()=>items.forEach(paint))
const mo=new MutationObserver(()=>{theme();items.forEach(paint)}); mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
document.addEventListener('visibilitychange',wake)
const name=()=>btn.textContent=run?'Pause animations':'Play animations'
btn.addEventListener('click',()=>{run=!run;name();wake()}); name()
}
