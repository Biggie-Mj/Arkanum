/* Galaxy — adapted from the React Bits shader supplied by the user for Arkanum's
   dependency-free PWA. Four golden depth layers, pointer repulsion and click warp.
   No network dependencies, and a static star field remains if WebGL2 is unavailable. */
(()=>{
'use strict';
const container=document.createElement('div');container.id='arkanum-galaxy';container.setAttribute('aria-hidden','true');
const canvas=document.createElement('canvas');canvas.className='galaxy-canvas';container.append(canvas);document.body.prepend(container);
const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
if(!gl)return;
const vertex=`#version 300 es
in vec2 aPosition;
void main(){gl_Position=vec4(aPosition,0.0,1.0);}`;
const fragment=`#version 300 es
precision highp float;
precision highp int;
uniform float uTime,uGloss,uDepth,uRotationAngle,uWarp,uActive,uReveal,uDensity,uGlow,uFlare,uTwinkle,uOpacity;
uniform vec2 uResolution,uMouse;
uniform vec3 uColors[3];
out vec4 outColor;
#define MAT45 mat2(0.7071,-0.7071,0.7071,0.7071)
#define PERIOD 3.0
float Hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float tri(float x){return abs(fract(x)*2.0-1.0);}
float tris(float x){float t=fract(x);return 1.0-smoothstep(0.0,1.0,abs(2.0*t-1.0));}
float trisn(float x){return 2.0*(1.0-smoothstep(0.0,1.0,abs(2.0*fract(x)-1.0)))-1.0;}
float Star(vec2 p,float flare,vec2 radial,float invReach){
 float stretch=1.0+uWarp*5.0;
 float squash=1.0-1.0/(stretch*stretch);
 float along=dot(p,radial);
 float d=sqrt(max(dot(p,p)-squash*along*along,0.000001));
 float m=uGlow/(max(d,0.001)*pow(stretch,0.6));
 float rays=smoothstep(0.0,1.0,1.0-abs(p.x*p.y*1000.0));
 m+=rays*flare*uFlare;p*=MAT45;
 rays=smoothstep(0.0,1.0,1.0-abs(p.x*p.y*1000.0));m+=rays*0.3*flare*uFlare;
 m*=1.0-smoothstep(0.2,1.0,d*invReach);
 m*=mix(1.0,1.0-smoothstep(0.55,1.0,length(p)*invReach),min(uWarp*4.0,1.0));
 return m;
}
vec3 StarLayer(vec2 uv,vec2 radial,vec2 repelAt,float pushCells,float spread){
 vec3 col=vec3(0.0);vec2 gv=fract(uv)-0.5;vec2 id=floor(uv);
 for(int y=-1;y<=1;y++){for(int x=-1;x<=1;x++){
  vec2 offset=vec2(float(x),float(y));vec2 si=id+offset;
  float seed=Hash21(si),size=fract(seed*345.32);
  float glossLocal=tri(uGloss/(PERIOD*seed+1.0)),flareSize=smoothstep(0.9,1.0,size)*glossLocal;
  vec3 base=uColors[int(min(floor(Hash21(si+7.0)*3.0),2.0))];
  vec2 pad=vec2(tris(seed*34.0+uTime/10.0),tris(seed*38.0+uTime/30.0))-0.5;
  vec2 shift=vec2(0.0);float invReach=1.0;
  if(uActive>0.001){
   vec2 away=si+0.5+pad-repelAt;float dist=length(away),q=dist*spread;
   float cells=pushCells*exp(-q*q),moved=cells*inversesqrt(1.0+cells*cells*2.78);
   shift=away*(moved/max(dist,0.0001));invReach=1.0/(1.0-moved);
  }
  float star=Star(gv-offset-pad-shift,flareSize,radial,invReach);
  float twinkle=mix(1.0,trisn(uTime+seed*6.2831)*0.5+1.0,uTwinkle);
  col+=star*twinkle*size*base;
 }}return col;
}
void main(){
 vec2 uv=(gl_FragCoord.xy-0.5*uResolution)/uResolution.y;
 vec2 repelAt=(uMouse*uResolution-0.5*uResolution)/uResolution.y;
 vec2 radial=length(uv)>0.0001?normalize(uv):vec2(1.0,0.0);
 float angle=uRotationAngle;
 mat2 rot=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
 uv=rot*uv;radial=rot*radial;repelAt=rot*repelAt;
 vec3 col=vec3(0.0);
 for(int k=0;k<4;k++){
   float i=float(k)/4.0,depth=fract(i+uDepth),scale=mix(20.0*uDensity,0.5*uDensity,depth);
   float fade=depth*(1.0-smoothstep(0.9,1.0,depth));
   vec2 offset=vec2(i*453.32);
   col+=StarLayer(uv*scale+offset,radial,repelAt*scale+offset,0.1*uActive*scale,1.0/(scale*0.24))*fade;
 }
 col*=uReveal;
 float a=min(smoothstep(0.0,0.3,length(col)),1.0)*uOpacity;
 outColor=vec4(col*a,a);
}`;
function compile(kind,source){const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null}return s}
const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
if(!vs||!fs){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);return}
const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.bindAttribLocation(program,0,'aPosition');gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
const vao=gl.createVertexArray(),buffer=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const names=['uTime','uGloss','uDepth','uRotationAngle','uWarp','uActive','uReveal','uDensity','uGlow','uFlare','uTwinkle','uOpacity','uResolution','uMouse','uColors[0]'];
const uniforms=Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(program,n)]));
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
const palette=new Float32Array(['#fff6e0','#ffd27a','#ffb35c'].flatMap(rgb));
const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)'),coarse=matchMedia('(pointer:coarse)');
const state={time:0,depth:0,gloss:0,angle:0,boost:0,reveal:reduce.matches?1:0,x:0.5,y:0.5,active:0};
const pointer={x:0.5,y:0.5,inside:false};
let raf=0,last=0,drawn=0,lost=false,hidden=false;
const paused=()=>reduce.matches||root.hasAttribute('data-am-paused')||root.dataset.amLevel==='minimal';
function render(){
 if(lost||!canvas.width||!canvas.height)return;
 gl.viewport(0,0,canvas.width,canvas.height);gl.useProgram(program);gl.bindVertexArray(vao);
 const f=(n,v)=>gl.uniform1f(uniforms[n],v);
 f('uTime',state.time);f('uGloss',state.gloss);f('uDepth',state.depth);f('uRotationAngle',state.angle);f('uWarp',state.boost);f('uActive',state.active);
 const fade=Math.min(1,state.reveal/.35);f('uReveal',fade*fade*(3-2*fade));
 f('uDensity',1.1);f('uGlow',.05*.4*1.65);f('uFlare',.4*1);f('uTwinkle',.4);f('uOpacity',1);
 gl.uniform2f(uniforms.uResolution,canvas.width,canvas.height);gl.uniform2f(uniforms.uMouse,state.x,state.y);gl.uniform3fv(uniforms['uColors[0]'],palette);gl.drawArrays(gl.TRIANGLES,0,3);
 container.classList.add('galaxy-ready');
}
function wake(){if(!raf&&!lost&&!document.hidden)raf=requestAnimationFrame(frame)}
function frame(now){
 raf=0;if(lost||document.hidden)return;
 if(paused()){state.boost=0;state.active=0;state.reveal=1;state.depth=state.depth||.17;render();last=0;return;}
 const fps=coarse.matches?24:30;
 if(drawn&&now-drawn<1000/fps-2){wake();return}
 const dt=last?Math.min(.08,Math.max(.0005,(now-last)/1000)):1/30;last=now;drawn=now;
 if(state.reveal<1){state.reveal=Math.min(1,state.reveal+dt/2.2);state.boost=Math.max(state.boost,Math.pow(1-state.reveal,2)*1.4)}
 state.time+=dt;state.gloss+=dt*.05;state.depth+=dt*.05*(1+state.boost*14);state.angle+=dt*.1;state.boost*=Math.exp(-dt*1.3);if(state.boost<.001)state.boost=0;
 const follow=1-Math.exp(-dt/.325);if(pointer.inside){state.x+=(pointer.x-state.x)*follow;state.y+=(pointer.y-state.y)*follow}
 state.active+=((pointer.inside?1:0)-state.active)*follow;
 render();wake();
}
function resize(){
 if(lost)return;
 const w=Math.max(1,container.clientWidth),h=Math.max(1,container.clientHeight);
 // Cap the pixel budget especially on Retina phones/tablets. The four-layer shader is unchanged.
 const ratio=Math.min(window.devicePixelRatio||1,coarse.matches?.85:1.2,Math.sqrt(1000000/(w*h)));
 canvas.width=Math.max(1,Math.round(w*ratio));canvas.height=Math.max(1,Math.round(h*ratio));
 if(paused()){state.reveal=1;state.depth=state.depth||.17;}render();wake();
}
function locate(e){const rect=container.getBoundingClientRect();pointer.x=(e.clientX-rect.left)/Math.max(1,rect.width);pointer.y=1-(e.clientY-rect.top)/Math.max(1,rect.height);pointer.inside=pointer.x>=0&&pointer.x<=1&&pointer.y>=0&&pointer.y<=1}
function move(e){if(paused())return;locate(e);wake()}
function down(e){if(paused())return;locate(e);if(pointer.inside){state.boost=Math.min(1.6,state.boost+1);wake()}}
function up(e){if(e.pointerType!=='mouse')pointer.inside=false}
const leave=()=>{pointer.inside=false};
function visibility(){last=drawn=0;if(document.hidden){cancelAnimationFrame(raf);raf=0}else wake()}
function setting(){last=drawn=0;wake()}
window.addEventListener('pointermove',move,{passive:true});window.addEventListener('pointerdown',down,{passive:true});window.addEventListener('pointerup',up,{passive:true});window.addEventListener('pointercancel',up,{passive:true});
root.addEventListener('pointerleave',leave,{passive:true});
window.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',visibility);
reduce.addEventListener?.('change',setting);coarse.addEventListener?.('change',resize);
new MutationObserver(setting).observe(root,{attributes:true,attributeFilter:['data-am-paused','data-am-level']});
canvas.addEventListener('webglcontextlost',()=>{lost=true;cancelAnimationFrame(raf);raf=0;container.classList.remove('galaxy-ready')});
resize();
})();
