// Introduction figure: a small 3D scene (ray-marched in WebGL) and the variables behind it.
// One variable changes at a time; the graph shows which others follow.
{
const FRAG = `precision highp float;
uniform vec2 R; uniform vec3 B,E,W; uniform float P,L,S; uniform vec3 C,F,K; uniform float T,G;
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h,float e){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
vec2 mn(vec2 a,vec2 b){return a.x<b.x?a:b;}
float obj(vec3 p){vec3 q=p-vec3(P,.42,0.);float c=cos(.5),s=sin(.5);vec3 b=vec3(c*q.x-s*q.z,q.y,s*q.x+c*q.z);return mix(length(q)-.42,box(b,vec3(.37,.42,.37),.05),S);}
vec2 map(vec3 p){
 vec2 d=vec2(p.y,1.);
 d=mn(d,vec2(obj(p),2.));
 float a=cyl(p-vec3(B.x,.13,B.z),.42,.13,.04);
 a=min(a,cap(p,vec3(B.x,.2,B.z),B,.2));
 a=min(a,cap(p,B,E,.135)); a=min(a,cap(p,E,W,.105)); 
 d=mn(d,vec2(a,3.));
 vec3 u=normalize(cross(E-B,vec3(0.,1.,0.)));
 float j=cap(p,B-u*.2,B+u*.2,.19); j=min(j,cap(p,E-u*.17,E+u*.17,.155)); j=min(j,cap(p,W-u*.12,W+u*.12,.125));
 d=mn(d,vec2(j,4.));
 vec3 g=p-vec3(P,0.,0.); float t=W.y-.3;
 float h=cap(p,W,vec3(P,t,0.),.07); h=min(h,box(g-vec3(0.,t,0.),vec3(.64,.055,.12),.03));
 g.x=abs(g.x); h=min(h,box(g-vec3(.59,t-.27,0.),vec3(.035,.3,.1),.02));
 d=mn(d,vec2(h,5.));
 vec3 l=p-vec3(L,2.42,.5);
 float s=max(length(l*vec3(1.,1.,1.)-vec3(0.,-.02,0.))-.27,-(length(l-vec3(0.,-.06,0.))-.25)); s=max(s,-l.y-.03);
 s=min(s,cap(p,vec3(L,2.66,.5),vec3(L,5.,.5),.014));
 d=mn(d,vec2(s,6.)); d=mn(d,vec2(length(l-vec3(0.,.02,0.))-.115,7.));
 return d;}
float solid(vec3 p){float d=obj(p);d=min(d,cap(p,B,E,.135));d=min(d,cap(p,E,W,.105));d=min(d,cyl(p-vec3(B.x,.13,B.z),.42,.13,.04));d=min(d,cap(p,vec3(B.x,.2,B.z),B,.2));
 vec3 g=p-vec3(P,0.,0.);float t=W.y-.3;d=min(d,cap(p,W,vec3(P,t,0.),.07));d=min(d,box(g-vec3(0.,t,0.),vec3(.64,.055,.12),.03));g.x=abs(g.x);return min(d,box(g-vec3(.59,t-.27,0.),vec3(.035,.3,.1),.02));}
float shade(vec3 o,vec3 d,float m){float r=1.,t=.03;for(int i=0;i<34;i++){float h=solid(o+d*t);r=min(r,9.*h/t);t+=clamp(h,.025,.3);if(r<.01||t>m)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
vec3 nor(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec3 ground(vec2 p){
 if(T<.5){vec2 g=abs(fract(p*1.25)-.5);float l=smoothstep(.485,.497,max(g.x,g.y));return F*(1.-.10*l);}
 if(T<1.5){float b=floor(p.y*2.6);float n=noise(vec2(p.x*1.3+b*7.,p.y*26.));return F*(.8+.26*n)*(.9+.16*hash(vec2(b,3.)))*(1.-.35*smoothstep(.46,.5,abs(fract(p.y*2.6)-.5)));}
 return F*(.82+.22*noise(p*5.)+.12*noise(p*23.));}
void main(){
 vec2 q=(gl_FragCoord.xy*2.-R)/R.y;
 vec3 o=vec3(.75,2.0,5.4),f=normalize(vec3(0.,1.12,-.1)-o),r=normalize(cross(f,vec3(0,1,0))),d=normalize(q.x*r+q.y*cross(r,f)+2.85*f);
 float t=2.5;vec2 h;float id=0.;
 for(int i=0;i<90;i++){h=map(o+d*t);if(h.x<.0012*t){id=h.y;break;}t+=h.x*.92;if(t>16.)break;}
 vec3 wall=K*(.86+.2*d.y),c=wall,lp=vec3(L,2.36,.5);
 if(id>.5){
  vec3 p=o+d*t,n=nor(p),lv=lp-p;float ld=length(lv);lv/=ld;
  vec3 al=id<1.5?ground(p.xz):id<2.5?C:id<3.5?vec3(.86,.87,.89):id<4.5?vec3(.13,.29,.5):id<5.5?vec3(.24,.26,.29):vec3(.16,.18,.21);
  float sh=id>5.5?1.:shade(p+n*.012,lv,ld-.3);
  float dif=max(dot(n,lv),0.)*sh, cone=smoothstep(.12,.62,lv.y), at=6.6/(1.+ld*ld*.62);
  float ao=1.,s=1.;for(int i=1;i<5;i++){float e=.07*float(i);ao-=s*max(e-map(p+n*e).x,0.)*1.5;s*=.72;}ao=clamp(ao,.25,1.);
  vec3 hv=normalize(lv-d);float sp=pow(max(dot(n,hv),0.),id<1.5?18.:70.)*sh*(id<1.5?.06:.55);
  float fr=pow(1.-max(dot(n,-d),0.),4.);
  vec3 amb=mix(K*.5+.08,vec3(.95,.98,1.05),.5+.5*n.y)*G;
  c=al*(amb*ao+vec3(1.,.93,.82)*dif*at*cone)+vec3(1.,.95,.88)*sp*at*cone+K*fr*.25*ao;
  if(id>6.5)c=vec3(1.7,1.45,1.05);
  if(id<1.5)c=mix(c,wall,smoothstep(5.5,13.,t));
 }
 vec3 l=lp-o;float a=length(cross(l,d));c+=vec3(1.,.8,.5)*.018/(a*a+.03)*step(dot(l,d)-.4,t);
 c=c*(1.+c*.12)/(1.+c*.55);c=pow(c,vec3(1./2.0));
 gl_FragColor=vec4(c+(hash(gl_FragCoord.xy)-.5)*.012,1.);}`

const B=[0,.52,-1.35]
// Two-link arm: where the elbow goes for a wrist at w
const elbow=w=>{const d=w.map((v,i)=>v-B[i]),h=Math.hypot(d[0],d[2]),r=Math.hypot(h,d[1]),a=1.3,b=1.2
  const g=Math.atan2(d[1],h)+Math.acos(Math.min(1,(a*a+r*r-b*b)/(2*a*r)))
  return [B[0]+d[0]/h*a*Math.cos(g),B[1]+a*Math.sin(g),B[2]+d[2]/h*a*Math.cos(g)]}

const renderer=canvas=>{
  const gl=canvas.getContext('webgl',{antialias:false,preserveDrawingBuffer:true}); if(!gl) return null
  const pr=gl.createProgram()
  for(const [t,s] of [[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,FRAG]]){
    const sh=gl.createShader(t); gl.shaderSource(sh,s); gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(sh));return null}
    gl.attachShader(pr,sh)}
  gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) return null
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr,0,'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0)
  const u=n=>gl.getUniformLocation(pr,n), U=Object.fromEntries([...'RBEWPLSCFKTG'].map(n=>[n,u(n)]))
  return s=>{
    gl.viewport(0,0,canvas.width,canvas.height)
    const w=[s.pos,1.25,0], e=elbow(w)
    gl.uniform2f(U.R,canvas.width,canvas.height); gl.uniform3fv(U.B,B); gl.uniform3fv(U.E,e); gl.uniform3fv(U.W,w)
    gl.uniform1f(U.P,s.pos); gl.uniform1f(U.L,s.light); gl.uniform1f(U.S,s.shape)
    gl.uniform3fv(U.C,s.colour); gl.uniform3fv(U.F,s.floor||[.62,.64,.67]); gl.uniform3fv(U.K,s.wall||[.62,.67,.73])
    gl.uniform1f(U.T,s.floorType||0); gl.uniform1f(U.G,s.ambient||.27)
    gl.drawArrays(gl.TRIANGLES,0,3)}
}
window.ideaRenderer=renderer   // also used to make the still images

const fig=document.getElementById('idea'); if(fig){
const canvas=fig.querySelector('canvas'), draw=renderer(canvas), say=fig.querySelector('.say')
const RED=[.72,.07,.13], BLUE=[.04,.24,.66]
const now={pos:-.75,light:-1.2,shape:0,colour:[...BLUE]}
const steps={
  pos:{to:()=>({pos:now.pos<0?.75:-.75}),on:['arm','position','shadow'],say:'The arm moves the object. Its position changes, and the shadow follows.'},
  light:{to:()=>({light:now.light<0?1.2:-1.2}),on:['light','shadow'],say:'Only the light changes. The shadow follows, and the object stays the same.'},
  colour:{to:()=>({colour:now.colour[0]>.4?BLUE:RED}),on:['colour'],say:'Only the colour changes. Nothing else depends on it.'},
  shape:{to:()=>({shape:now.shape<.5?1:0}),on:['shape','shadow'],say:'Only the shape changes. The shadow follows, and the position stays the same.'}}
const order=Object.keys(steps)
const cards=[...fig.querySelectorAll('[data-v]')], edges=[...fig.querySelectorAll('[data-e]')], btns=[...fig.querySelectorAll('[data-step]')], play=fig.querySelector('.play')
const N=64, hist=Object.fromEntries(cards.map(c=>[c.dataset.v,[]]))
const read=()=>({arm:(now.pos+.75)/1.5,position:(now.pos+.75)/1.5,light:(now.light+1.2)/2.4,shape:now.shape,colour:(now.colour[0]-BLUE[0])/(RED[0]-BLUE[0]),
  shadow:Math.max(0,Math.min(1,.5+(now.pos*1.4-now.light*.62)/3.7+(now.shape-.5)*.16))})
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
let auto=!calm, cur=null, t0=0, from, to, i=0, seen=false, last=0, idle=0
const start=(k,t)=>{cur=k; t0=t; from={...now,colour:[...now.colour]}; to=steps[k].to(); idle=0
  say.textContent=steps[k].say
  for(const c of cards) c.classList.toggle('on',steps[k].on.includes(c.dataset.v))
  for(const e of edges) e.classList.toggle('on',e.dataset.e.split(' ').every(v=>steps[k].on.includes(v)))
  for(const b of btns) b.setAttribute('aria-pressed',b.dataset.step===k)}
const lines=()=>{for(const c of cards){const h=hist[c.dataset.v]; c.querySelector('polyline').setAttribute('points',h.map((v,j)=>`${(66+j/(N-1)*62).toFixed(1)},${(42-v*26).toFixed(1)}`).join(' '))
    if(c.dataset.v==='colour') c.querySelector('polyline').style.stroke=`rgb(${now.colour.map(v=>Math.round(Math.pow(v,.5)*235)).join()})`}}
const push=()=>{const r=read(); for(const k in hist){hist[k].push(r[k]); if(hist[k].length>N) hist[k].shift()}}
let q=1, slow=0   // render scale, lowered on slow devices
const size=()=>{const w=Math.min(1000,Math.round(canvas.clientWidth*Math.min(devicePixelRatio||1,1.75)*q)); canvas.width=w; canvas.height=Math.round(w*.75)}
const tick=t=>{
  if(!seen||document.hidden){raf=0;return}
  raf=requestAnimationFrame(tick)
  const gap=t-last; if(gap<32) return; last=t
  if(draw&&!idle&&gap>70&&gap<1000){if(++slow>8&&q>.4){q*=.7; slow=0; size()}}
  if(auto&&(!cur||t-t0>3600)) start(order[i++%4],t)
  const x=cur?Math.min(1,(t-t0)/1500):1, z=x*x*(3-2*x)
  if(cur&&x<=1&&!(x===1&&idle)){for(const k in to) now[k]=Array.isArray(to[k])?to[k].map((v,j)=>from[k][j]+(v-from[k][j])*z):from[k]+(to[k]-from[k])*z
    draw&&draw(now); if(x===1) idle=1}
  push(); lines()}
let raf=0
const wake=()=>{if(seen&&!raf&&!document.hidden) raf=requestAnimationFrame(tick)}
for(const b of btns) b.addEventListener('click',()=>{auto=false; label(); start(b.dataset.step,performance.now()); if(calm) t0-=1500; wake()})
const label=()=>{play.textContent=auto?'Pause':'Play'}
play.addEventListener('click',()=>{auto=!auto; label(); wake()})
for(let j=0;j<N;j++) push()
label(); lines()
if(draw){size(); draw(now); canvas.classList.add('ready'); const ro=new ResizeObserver(()=>{size();draw(now)}); ro.observe(canvas)}
const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting; wake()}); io.observe(fig)
document.addEventListener('visibilitychange',wake)
// for still images: jump to a step part-way through
window.ideaJump=(k,ms)=>{auto=false; start(k,performance.now()); for(let m=0;m<=ms;m+=33){const x=Math.min(1,m/1500),z=x*x*(3-2*x); for(const v in to) now[v]=Array.isArray(to[v])?to[v].map((a,j)=>from[v][j]+(a-from[v][j])*z):from[v]+(to[v]-from[v])*z; push()} t0=-1e9; idle=1; draw&&draw(now); lines()}
}}
