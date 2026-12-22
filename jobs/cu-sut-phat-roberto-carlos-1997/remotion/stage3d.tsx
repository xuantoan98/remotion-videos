import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { H, W } from './theme';
import { P } from './model';
import type { V3 } from './model';
import type { Cam } from './field';

/**
 * Sân đêm 3D vẽ bằng một shader WebGL2 duy nhất (không cần thư viện ngoài).
 * Cùng hệ trục mét và cùng máy quay với lớp SVG phía trên, nên chú thích luôn dính đúng chỗ.
 */
const NC = 13; // số khối mỗi người
const NP = 9; // số người tối đa

/* ---------- Người: khối bo tròn, không mô phỏng gương mặt ai ---------- */
export type Fig = {
  x: number; y: number; h?: number; color: string; shorts?: string; socks?: string;
  /** hướng mặt (rad): 0 = nhìn về khung thành, PI = nhìn về người sút */
  dir?: number;
  run?: number; amp?: number; crouch?: number; arms?: 'side' | 'cover' | 'wide' | 'head'; kick?: number; dive?: number; hair?: boolean;
};
type Cap = { a: V3; b: V3; r: number; c: string; leg?: number };
const SKIN = '#D6A180';
const caps = (f: Fig): Cap[] => {
  const s = (f.h ?? 1.8) / 1.8;
  const cr = f.crouch ?? 0;
  const d = f.dir ?? 0;
  const fw = [Math.sin(d), Math.cos(d)], rt = [Math.cos(d), -Math.sin(d)];
  const at = (r: number, fwd: number, z: number): V3 => [f.x + (rt[0] * r + fw[0] * fwd) * s, f.y + (rt[1] * r + fw[1] * fwd) * s, Math.max(0.03, z * s)];
  const hipZ = 0.93 - 0.42 * cr;
  const lean = (f.run !== undefined ? 0.16 * (f.amp ?? 1) : 0) + 0.5 * cr;
  const chest = (z: number) => lean * (z - hipZ) * 0.9;
  const shZ = hipZ + 0.5 - 0.12 * cr;
  const out: Cap[] = [];
  const shorts = f.shorts ?? '#E9EDF0';
  // thân
  out.push({ a: at(0, chest(hipZ), hipZ + 0.13), b: at(0, chest(shZ), shZ - 0.1), r: 0.165 * s, c: f.color });
  out.push({ a: at(-0.15, chest(shZ), shZ - 0.05), b: at(0.15, chest(shZ), shZ - 0.05), r: 0.098 * s, c: f.color });
  // chân
  ([-1, 1] as const).forEach((side) => {
    let sw = 0, knee = 0.06 + 1.0 * cr;
    if (f.run !== undefined) { const p = f.run + (side > 0 ? Math.PI : 0); sw = Math.sin(p) * 0.75 * (f.amp ?? 1); knee = (0.25 + 0.95 * Math.max(0, Math.cos(p))) * (f.amp ?? 1); }
    if (f.kick !== undefined && side < 0) { sw = f.kick; knee = Math.max(0.05, -f.kick * 1.1); }
    if (cr > 0) sw = 0.75 * cr;
    const hx = side * 0.1, L1 = 0.44, L2 = 0.42;
    const k: [number, number] = [Math.sin(sw) * L1, hipZ - Math.cos(sw) * L1];
    const an = sw - knee;
    const ft: [number, number] = [k[0] + Math.sin(an) * L2, Math.max(0.06, k[1] - Math.cos(an) * L2)];
    const sp = side * (0.1 + (f.arms === 'wide' ? 0.12 : 0.02));
    out.push({ a: at(hx, chest(hipZ), hipZ), b: at((hx + sp) / 2, k[0], k[1]), r: 0.098 * s, c: shorts, leg: 1 });
    out.push({ a: at((hx + sp) / 2, k[0], k[1]), b: at(sp, ft[0], ft[1]), r: 0.062 * s, c: f.socks ?? f.color });
    out.push({ a: at(sp, ft[0], ft[1] - 0.02), b: at(sp, ft[0] + 0.15, ft[1] - 0.02), r: 0.045 * s, c: '#20262B' });
  });
  // tay
  ([-1, 1] as const).forEach((side) => {
    const sh = at(side * 0.23, chest(shZ), shZ - 0.03);
    let el: V3, ha: V3;
    if (f.arms === 'cover') { el = at(side * 0.29, 0.06 + chest(shZ - 0.2), shZ - 0.3); ha = at(side * 0.05, 0.2, hipZ + 0.02); }
    else if (f.arms === 'wide') { el = at(side * 0.45, 0.08, shZ - 0.2); ha = at(side * 0.62, 0.22, shZ - 0.32); }
    else if (f.arms === 'head') { const u = Math.min(1, cr * 1.4); el = at(side * (0.29 + 0.05 * u), chest(shZ) + 0.14 * u, shZ - 0.28 + 0.38 * u); ha = at(side * (0.26 - 0.16 * u), chest(shZ) + 0.12 * u, shZ - 0.55 + 0.9 * u); }
    else { const p = f.run !== undefined ? Math.sin(f.run + (side < 0 ? Math.PI : 0)) * 0.8 * (f.amp ?? 1) : 0.05; el = at(side * 0.3, chest(shZ) + Math.sin(p) * 0.27, shZ - 0.29); ha = at(side * 0.27, chest(shZ) + Math.sin(p) * 0.27 + (f.run !== undefined ? 0.2 * (f.amp ?? 1) : 0.05), shZ - (f.run !== undefined ? 0.36 : 0.54)); }
    out.push({ a: sh, b: el, r: 0.055 * s, c: f.color });
    out.push({ a: el, b: ha, r: 0.045 * s, c: SKIN });
  });
  const hz = shZ + 0.23;
  out.push({ a: at(0, chest(hz) + 0.01, hz - 0.03), b: at(0, chest(hz) + 0.02, hz + 0.04), r: 0.105 * s, c: SKIN, leg: f.hair === false ? 0 : 2 });
  return out;
};

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;
const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes; uniform vec3 uEye,uF,uR,uU; uniform float uFoc,uTime,uShake,uSnow,uDim,uCrowd,uGoal,uSoft;
uniform int uNP; uniform vec4 uPB[${NP}]; uniform vec4 uA[${NP * NC}]; uniform vec4 uB[${NP * NC}]; uniform vec4 uC[${NP * NC}];
uniform vec4 uBall[3]; uniform vec4 uSpot;
const float D=${P.D.toFixed(1)}, G=${P.goalHalf}, GH=${P.goalH};
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float seg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,e=b-a; return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.)); }
float bx(vec2 p,vec2 a,vec2 b){ vec2 c=(a+b)*.5,h=abs(b-a)*.5; vec2 d=abs(p-c)-h; return abs(length(max(d,0.))+min(max(d.x,d.y),0.)); }
float cap(vec3 ro,vec3 rd,vec3 a,vec3 b,float r){
  vec3 ba=b-a,oa=ro-a; float baba=dot(ba,ba),bard=dot(ba,rd),baoa=dot(ba,oa),rdoa=dot(rd,oa),oaoa=dot(oa,oa);
  float A=baba-bard*bard,B=baba*rdoa-baoa*bard,C=baba*oaoa-baoa*baoa-r*r*baba,h=B*B-A*C;
  if(h>=0.){ float t=(-B-sqrt(h))/A; float y=baoa+t*bard; if(y>0.&&y<baba) return t;
    vec3 oc=(y<=0.)?oa:ro-b; B=dot(rd,oc); C=dot(oc,oc)-r*r; h=B*B-C; if(h>0.) return -B-sqrt(h); }
  return -1.; }
vec3 L1=normalize(vec3(-.55,-.5,.75)),L2=normalize(vec3(.75,-.25,.7)),L3=normalize(vec3(.2,.9,.55));
vec3 crowd(vec2 c,float px,float up){
  // mỗi ô một khán giả; mờ dần thành màu trung bình khi ô nhỏ hơn điểm ảnh
  vec2 g=c/vec2(.62,.8),id=floor(g),f=fract(g)-.5; float r=h21(id),r2=h21(id+7.7);
  f.x+=(r-.5)*.25; f.y+=.06*sin(uTime*(2.+3.*r)+r2*20.);
  float e=uSoft; float head=smoothstep(.2+e*.2,.12-e*.10,length((f-vec2(0,.18))*vec2(1.,1.25))),body=smoothstep(.34+e*.25,.24-e*.2,length((f+vec2(0,.24))*vec2(.85,1.)));
  vec3 cl=r2<.32?vec3(.10,.17,.42):r2<.5?vec3(.55,.56,.55):r2<.62?vec3(.6,.42,.06):r2<.72?vec3(.42,.08,.09):vec3(.07,.09,.11);
  vec3 col=mix(vec3(.012,.02,.03),cl*(.35+.5*r),body); col=mix(col,vec3(.5,.38,.3)*(.4+.6*r),head);
  col=mix(vec3(.075,.085,.105),col,smoothstep(2.,5.,.62/px));
  float fl=step(.9975,h21(id+floor(uTime*3.+r*9.))); col+=fl*vec3(1.6,1.8,2.)*smoothstep(.5,.0,length(f));
  return col*uCrowd*mix(1.,.28,up)*(1.-.55*uSoft); }
vec3 shade(vec2 fc){
  vec3 rd=normalize(uF*uFoc+uR*(fc.x-uRes.x*.5)+uU*(fc.y-uRes.y*.5)),ro=uEye;
  float T=1e5; vec3 col=mix(vec3(.018,.04,.055),vec3(.004,.010,.018),smoothstep(0.,.35,rd.z));
  float pxA=1./uFoc;
  // khán đài sau khung thành
  { vec3 n=normalize(vec3(0,-1.,1.25)); float t=dot(vec3(0,D+9.5,1.1)-ro,n)/dot(rd,n); vec3 p=ro+rd*t;
    if(t>0.&&p.z>1.1&&p.z<17.){ T=t; col=crowd(vec2(p.x,p.z*1.55),t*pxA,(p.z-1.)/16.); float ais=abs(mod(p.x+7.,14.)-7.); col=mix(col,vec3(.02,.03,.04),smoothstep(6.4,6.6,ais)); }
    float tr=(D+30.-ro.y)/rd.y; vec3 q=ro+rd*tr; if(tr>0.&&T>1e4&&q.z>13.&&q.z<21.){ T=tr; col=vec3(.010,.018,.024); } }
  for(int s=0;s<2;s++){ float sx=s==0?-1.:1.; vec3 n=normalize(vec3(-sx,0,1.25)); float t=dot(vec3(sx*43.,0,1.1)-ro,n)/dot(rd,n); vec3 p=ro+rd*t;
    if(t>0.&&t<T&&p.z>1.1&&p.z<17.&&p.y<D+12.){ T=t; col=crowd(vec2(p.y,p.z*1.55),t*pxA,(p.z-1.)/16.); } }
  // biển bao quanh
  { float y=D+7.5,t=(y-ro.y)/rd.y; vec3 p=ro+rd*t; if(t>0.&&t<T&&p.z>0.&&p.z<1.05&&abs(p.x)<41.){ T=t; float k=floor((p.x+100.)/6.),r=h21(vec2(k,3.)); vec3 c=r<.33?vec3(.05,.16,.30):r<.66?vec3(.30,.24,.05):vec3(.07,.22,.19); float u=fract((p.x+100.)/6.);
      float bars=smoothstep(.5,.45,abs(p.z-.52)*1.7)*step(.12,u)*step(u,.12+.6*fract(r*7.)); col=c*(.9+.35*bars*1.6)*smoothstep(0.,.02,u)*smoothstep(1.,.98,u); } }
  // mặt sân
  float tg=-ro.z/rd.z;
  if(rd.z<0.&&tg<T&&tg>0.){ T=tg; vec2 p=(ro+rd*tg).xy; float px=tg*pxA/max(.12,-rd.z);
    float pxl=tg*pxA*1.3;
    float st=smoothstep(-.03-px*.02,.03+px*.02,sin((D-p.y)*3.14159/5.5)); 
    float n=vn(p*1.3)*.5+vn(p*5.)*.3*smoothstep(.4,.05,px)+vn(p*38.)*.55*smoothstep(.05,.008,px)+vn(vec2(p.x*90.,p.y*26.))*.5*smoothstep(.022,.004,px);
    vec3 g=mix(vec3(.022,.125,.062),vec3(.034,.168,.080),st); g*=.70+.42*n;
    g*=mix(1.,.8,vn(p*.16));
    bool on=abs(p.x)<34.&&p.y<D&&p.y>D-105.; if(!on) g*=.62;
    if(uSnow>0.) g=mix(g,vec3(.62,.70,.78)*(.72+.35*n)*(.92+.08*st),uSnow*.93);
    float d=bx(p,vec2(-34,D-105.),vec2(34,D)); d=min(d,seg(p,vec2(-34,D-52.5),vec2(34,D-52.5)));
    d=min(d,bx(p,vec2(-20.16,D-16.5),vec2(20.16,D))); d=min(d,bx(p,vec2(-9.16,D-5.5),vec2(9.16,D)));
    d=min(d,abs(length(p-vec2(0,D-52.5))-9.15)); float da=abs(length(p-vec2(0,D-11.))-9.15); if(p.y<D-16.5) d=min(d,da);
    d=min(d,max(0.,length(p-vec2(0,D-11.))-.1));
    float lw=max(.06,pxl*.75),ln=smoothstep(lw+pxl,lw-pxl*.2,d)*min(1.,.06/pxl*1.5+.35);
    vec3 lc=uSnow>0.?vec3(.05,.16,.10):vec3(.80,.86,.80); g=mix(g,lc*(.85+.2*n),ln*.88);
    // đèn cao áp: vùng sáng rộng và bóng đổ bốn hướng
    float lit=.50+1.15*exp(-dot(p-vec2(2.,D-14.),p-vec2(2.,D-14.))/900.); 
    float sh=1.; for(int i=0;i<uNP;i++){ vec2 c=uPB[i].xy; float hh=uPB[i].w*2.; vec2 q=p-c; if(dot(q,q)>9.) continue;
      sh*=1.-.62*smoothstep(.42,.05,length(q)); 
      sh*=1.-.42*smoothstep(.3,.06,seg(p,c,c+vec2(1.25,1.05)*hh*.62))*smoothstep(hh*1.2,0.,length(q));
      sh*=1.-.42*smoothstep(.3,.06,seg(p,c,c+vec2(-1.35,.6)*hh*.62))*smoothstep(hh*1.2,0.,length(q));
      sh*=1.-.16*smoothstep(.3,.06,seg(p,c,c+vec2(.5,-1.25)*hh*.62))*smoothstep(hh*1.2,0.,length(q)); }
    for(int i=0;i<3;i++) if(uBall[i].w>0.){ float r=uBall[i].w*(1.+uBall[i].z*.25); sh*=1.-(.72/(1.+uBall[i].z*.55))*smoothstep(r*1.5,r*.35,length(p-uBall[i].xy)); }
    col=g*lit*sh*1.95;
    if(uSpot.w>0.){ float q=length(p-uSpot.xy); col*=mix(1.,.22+1.15*smoothstep(uSpot.z*1.25,uSpot.z*.55,q),uSpot.w); }
    col=mix(col,vec3(.020,.050,.060),smoothstep(35.,150.,tg)*.75);
  }
  // cột dọc, xà ngang
  if(uGoal>0.){ float t; vec3 A=vec3(-G-.06,D,0),B=vec3(-G-.06,D,GH+.06),C=vec3(G+.06,D,GH+.06),E=vec3(G+.06,D,0);
    float r=max(.06,length(ro-vec3(0,D,1.))*pxA*1.3);
    for(int i=0;i<3;i++){ vec3 a=i==0?A:i==1?B:C,b=i==0?B:i==1?C:E; t=cap(ro,rd,a,b,r); if(t>0.&&t<T){ T=t; vec3 p=ro+rd*t; vec3 n=normalize(p-(a+(b-a)*clamp(dot(p-a,b-a)/dot(b-a,b-a),0.,1.))); col=vec3(.93,.95,.93)*(.45+.45*max(0.,dot(n,L1))+.35*max(0.,dot(n,L2))); } }
  }
  // người
  for(int i=0;i<uNP;i++){ vec3 oc=ro-uPB[i].xyz; float R=uPB[i].w*1.15,b=dot(oc,rd),c=dot(oc,oc)-R*R; if(b*b-c<0.) continue;
    int hit=-1; float tb=T; for(int k=0;k<${NC};k++){ int j=i*${NC}+k; float t=cap(ro,rd,uA[j].xyz,uB[j].xyz,uA[j].w); if(t>0.&&t<tb){ tb=t; hit=j; } }
    if(hit>=0){ T=tb; vec3 p=ro+rd*tb,a=uA[hit].xyz,ba=uB[hit].xyz-a; vec3 n=normalize(p-a-ba*clamp(dot(p-a,ba)/dot(ba,ba),0.,1.));
      vec3 k=uC[hit].rgb; float al=dot(p-a,ba)/dot(ba,ba); if(uB[hit].w>1.5){ float fd=dot(n.xy,vec2(sin(uC[hit].w),cos(uC[hit].w))); k=mix(k,vec3(.045,.032,.026),smoothstep(.0,.08,n.z*.95-fd*.8-.12)); } else if(uB[hit].w>.5) k=mix(k,vec3(.74,.47,.32),smoothstep(.66,.69,al)); float df=.22+.62*max(0.,dot(n,L1))+.5*max(0.,dot(n,L2)); float rim=pow(1.-max(0.,-dot(n,rd)),3.);
      col=k*df*(.55+.45*smoothstep(0.,.9,p.z))*1.05+rim*vec3(.30,.42,.46)*(.4+.6*max(0.,dot(n,L3)+.4)); col=mix(col,vec3(.020,.050,.060),smoothstep(45.,150.,tb)*.6); } }
  // lưới
  if(uGoal>0.){ float a=0.; for(int i=0;i<4;i++){ float t; vec2 g; vec3 p; bool in_;
      if(i==0){ t=(D+2.-ro.y)/rd.y; p=ro+rd*t; float e=uShake*exp(-dot(p.xz-vec2(3.,.8),p.xz-vec2(3.,.8))/1.1); g=p.xz+e*(p.xz-vec2(3.,.8))*.8; in_=abs(p.x)<G&&p.z>0.&&p.z<GH; a+=in_&&t>0.&&t<T+.4?e*.35:0.; }
      else if(i==1){ t=(GH-ro.z)/rd.z; p=ro+rd*t; g=p.xy; in_=abs(p.x)<G&&p.y>D&&p.y<D+2.; }
      else { float s=i==2?-G:G; t=(s-ro.x)/rd.x; p=ro+rd*t; g=p.yz; in_=p.y>D&&p.y<D+2.&&p.z>0.&&p.z<GH; }
      if(t>0.&&t<T+.02&&in_){ float w=t*pxA; vec2 f=abs(fract(g/.24)-.5)*.24; float m=.12-max(f.x,f.y); a+=.42*smoothstep(.012+w,.004,m)*min(1.,.02/w+.25); } }
    col=mix(col,vec3(.85,.9,.9),clamp(a,0.,.75)); }
  // dàn đèn: quầng sáng cộng thêm
  for(int i=0;i<4;i++){ vec3 l=vec3(i<2?-39.:39.,(i&1)==0?D+26.:-6.,27.); vec3 v=l-ro; if(dot(v,uF)<0.) continue; float dl=length(v),cs=length(cross(rd,v))/dl; float g=.00050/(cs*cs+.0004)+.010/(cs+.06)*.5; col+=vec3(.80,.93,1.)*g*.42*uCrowd; }
  return col; }
void main(){
  vec2 f=gl_FragCoord.xy; vec3 c=(shade(f+vec2(-.25,-.12))+shade(f+vec2(.25,.12)))*.5;
  vec2 q=f/uRes-.5; c*=1.-.75*dot(q*vec2(1.,.92),q*vec2(1.,.92))*1.35; c*=uDim;
  c=c/(1.+c*.28); c=pow(c,vec3(.82)); c+=(h21(f+fract(uTime)*91.)-.5)*.014; o=vec4(c,1.); }`;

type GLState = { gl: WebGL2RenderingContext; u: (n: string) => WebGLUniformLocation | null };
const init = (cv: HTMLCanvasElement): GLState => {
  const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('Cần WebGL2. Render với --gl=angle.');
  const prg = gl.createProgram()!;
  ([[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const).forEach(([t, src]) => {
    const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    gl.attachShader(prg, s);
  });
  gl.linkProgram(prg); gl.useProgram(prg);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prg, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  return { gl, u: (n) => gl.getUniformLocation(prg, n) };
};
const rgb = (h: string) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 1.6);

export type SceneProps = { cam: Cam; time: number; figs?: Fig[]; shake?: number; snow?: number; dim?: number; crowd?: number; goal?: boolean; balls?: { p: V3; r: number }[]; spot?: { x: number; y: number; r: number; k: number } };
const norm = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const Stage3D: React.FC<SceneProps> = ({ cam, time, figs = [], shake = 0, snow = 0, dim = 1, crowd = 1, goal = true, balls = [], spot }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<GLState | null>(null);
  useEffect(() => () => { st.current?.gl.getExtension('WEBGL_lose_context')?.loseContext(); st.current = null; }, []);
  useLayoutEffect(() => {
    if (!ref.current) return;
    if (!st.current) st.current = init(ref.current);
    const { gl, u } = st.current;
    const F = norm([cam.target[0] - cam.eye[0], cam.target[1] - cam.eye[1], cam.target[2] - cam.eye[2]]);
    const R = norm(cross(F, [0, 0, 1])); const U = cross(R, F);
    gl.viewport(0, 0, W, H);
    gl.uniform2f(u('uRes'), W, H); gl.uniform3fv(u('uEye'), cam.eye); gl.uniform3fv(u('uF'), F); gl.uniform3fv(u('uR'), R); gl.uniform3fv(u('uU'), U);
    gl.uniform1f(u('uFoc'), H / 2 / Math.tan((cam.fov * Math.PI) / 360));
    gl.uniform1f(u('uTime'), time); gl.uniform1f(u('uShake'), shake); gl.uniform1f(u('uSnow'), snow); gl.uniform1f(u('uDim'), dim); gl.uniform1f(u('uCrowd'), crowd); gl.uniform1f(u('uSoft'), Math.max(0, Math.min(1, (26 - cam.fov) / 14))); gl.uniform1f(u('uGoal'), goal ? 1 : 0);
    const A = new Float32Array(NP * NC * 4), B = new Float32Array(NP * NC * 4), Cc = new Float32Array(NP * NC * 4), PB = new Float32Array(NP * 4);
    figs.slice(0, NP).forEach((f, i) => {
      const h = f.h ?? 1.8;
      PB.set([f.x, f.y, h * 0.5, h * 0.62], i * 4);
      caps(f).forEach((c, k) => { const j = (i * NC + k) * 4; A.set([...c.a, c.r], j); B.set([...c.b, c.leg ?? 0], j); Cc.set([...rgb(c.c), f.dir ?? 0], j); });
    });
    gl.uniform1i(u('uNP'), Math.min(NP, figs.length)); gl.uniform4fv(u('uPB'), PB); gl.uniform4fv(u('uA'), A); gl.uniform4fv(u('uB'), B); gl.uniform4fv(u('uC'), Cc);
    const bl = new Float32Array(12); balls.slice(0, 3).forEach((b, i) => bl.set([b.p[0], b.p[1], Math.max(0, b.p[2] - P.R), b.r], i * 4)); gl.uniform4fv(u('uBall'), bl);
    gl.uniform4f(u('uSpot'), spot?.x ?? 0, spot?.y ?? 0, spot?.r ?? 1, spot?.k ?? 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
  });
  return <canvas ref={ref} width={W} height={H} style={{ position: 'absolute', inset: 0, width: W, height: H }} />;
};
