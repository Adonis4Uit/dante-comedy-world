// La lente (0.1.19): guarda la scena finita e la ridisegna in un altro modo, con la scheda grafica. Quattro verdi, matita, colori rubati, linee luminose, lettere d'ambra, quattro colori, quadrettoni, tubo catodico.
// Chi la vuole mette app.lente = { tipo, forza, a, b, t }: vale per un disegno solo, poi si rimette. Senza WebGL ci sono i veli di sempre.
import { g, W, H, Z, buf } from './core.js';
import { app } from './scenes.js';

export const TIPI9 = { verde: 1, matita: 2, colori: 3, vettori: 4, lettere: 5, quattro: 6, quadri: 7, tubo: 8, inchiostro: 9, fumetto: 10 };
const VS = '#version 300 es\nin vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D s;uniform vec2 R;uniform float T,F,t;uniform vec4 A;uniform vec4 L;
const vec2 V=vec2(320.,180.);
vec3 C(vec2 p){return texture(s,clamp(p,vec2(.001),vec2(.999))).rgb;}
float Y(vec3 c){return dot(c,vec3(.3,.59,.11));}
float H(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
float B(vec2 p){ivec2 q=ivec2(mod(p,4.));int k=q.x+q.y*4;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(m[k])+.5)/16.;}
float E(vec2 p,float d){vec2 e=vec2(d)/V;float a=Y(C(p+vec2(-e.x,0))),b=Y(C(p+vec2(e.x,0))),c=Y(C(p+vec2(0,-e.y))),f=Y(C(p+vec2(0,e.y)));vec3 k=C(p),q=C(p+e*.7);return length(vec2(b-a,f-c))+distance(k,q)*.55;}
vec3 hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.),p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g)),q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-6)),d/(q.x+1e-6),q.x);}
float vicino(float h,float c,float r){float d=abs(h-c);d=min(d,1.-d);return 1.-smoothstep(r*.72,r,d);}
void main(){
 vec2 p=vec2(u.x,1.-u.y),q=p;vec3 c=C(p),r=c;int k=int(T+.5);
 if(k==1){vec2 i=floor(p*V);vec3 z=C((i+.5)/V);float y=pow(Y(z),.85)*1.12+(B(i)-.5)*.2;y=floor(clamp(y,0.,.999)*4.);vec3 G[4]=vec3[4](vec3(.06,.22,.06),vec3(.19,.38,.19),vec3(.55,.67,.06),vec3(.61,.74,.06));r=G[int(y)];vec2 f=fract(p*V);r*=.94+.06*step(.12,f.x)*step(.12,f.y);}
 else if(k==2){float b=floor(t*8.);vec2 w=(vec2(N(p*V*.09+b*3.1),N(p*V*.09+b*7.7+40.))-.5)*1.5/V;float e=smoothstep(.16,.6,E(p+w,.6))+.35*smoothstep(.2,.7,E(p-w*1.4,1.));float y=Y(C(p+w));vec2 v=p*V;float h1=smoothstep(.36,.62,abs(fract((v.x+v.y)*.22+N(v*.2)*.3)-.5)*2.),h2=smoothstep(.36,.62,abs(fract((v.x-v.y)*.22+N(v*.2+9.)*.3)-.5)*2.);float o1=(1.-smoothstep(.3,.5,y))*(1.-h1)*.42+(1.-smoothstep(.12,.26,y))*(1.-h2)*.5;float g9=.9+.1*N(v*1.7);vec3 carta=vec3(.97,.945,.88)*(.965+.035*N(v*.8))-vec3(.02,.03,.03)*N(v*.03);float riga=1.-smoothstep(0.,.05,abs(fract(v.y/12.)-.5)-.0)*1.;carta=mix(carta,vec3(.62,.76,.92),.0+.22*step(.93,fract(v.y/12.)));float n=clamp(e*g9+o1*.8,0.,1.);vec3 z=mix(vec3(Y(c)),c,.35);r=mix(carta*mix(vec3(1.),z*.5+.55,.45),vec3(.17,.17,.21),n*.9);}
 else if(k==3){vec3 z=hsv(c);float m=0.;m=max(m,A.x*max(vicino(z.x,.0,.075),vicino(z.x,.93,.07)));m=max(m,A.y*vicino(z.x,.32,.17));m=max(m,A.z*vicino(z.x,.62,.2));m=max(m,A.w*vicino(z.x,.115,.075));m=max(m,step(3.5,A.x+A.y+A.z+A.w));float y=Y(c);vec3 gr=mix(vec3(y),vec3(.62,.66,.72)*y*1.35,.35);r=mix(c,gr,clamp(m,0.,1.)*smoothstep(.04,.16,z.y));}
 else if(k==4){float e=smoothstep(.1,.5,E(p,.8)),a=smoothstep(.08,.6,E(p,2.4));vec3 v=mix(vec3(.2,1.,.45),normalize(C(p)+.02)*1.5,.6);r=vec3(.0,.035,.02)+v*e*1.1+v*a*.22;r+=vec3(.6,.9,.7)*pow(e,4.)*.35;r*=.86+.14*sin(p.y*V.y*6.2831853);r*=.95+.05*sin(t*50.);}
 else if(k==5){vec2 cs=vec2(4.,6.),i=floor(p*V/cs),f=fract(p*V/cs);vec3 z=C((i+.5)*cs/V)*.5+C((i+vec2(.25,.75))*cs/V)*.25+C((i+vec2(.75,.25))*cs/V)*.25;float y=pow(Y(z),.7);int G[10]=int[10](0,8192,8338,145536,11746,448,184320,373080,252783,513791);int n=int(clamp(y*10.5,0.,9.));ivec2 g2=ivec2(int(f.x*4.),int(f.y*6.));float b=0.;if(g2.x<3&&g2.y<6)b=float((G[n]>>(17-(g2.y*3+g2.x)))&1);if(n==9)b=max(b,.55);vec3 am=vec3(1.,.66,.12);r=vec3(.05,.02,.0)+am*b*(.45+.75*y);r*=.88+.12*sin(p.y*V.y*6.2831853);}
 else if(k==6){vec2 i=floor(p*V*vec2(.5,1.));vec3 z=C((i+.5)/(V*vec2(.5,1.)));z=clamp((z-.5)*1.35+.55,0.,1.);float d=(B(i)-.5)*.5;vec3 P[4]=vec3[4](vec3(.02,.0,.06),vec3(.15,.85,.9),vec3(.95,.2,.75),vec3(.98));float m=9.;for(int j=0;j<4;j++){float x=distance(z+d,P[j]);if(x<m){m=x;r=P[j];}}}
 else if(k==7){vec2 n=V/max(1.,A.x);r=C((floor(p*n)+.5)/n);}
 else if(k==8){vec2 v=p*2.-1.;v*=1.+dot(v.yx*v.yx,vec2(.055,.075))*A.x;vec2 w=v*.5+.5;float d=.0016*A.y;r=vec3(C(w+vec2(d,0)).r,C(w).g,C(w-vec2(d,0)).b);r*=.84+.16*sin(w.y*V.y*6.2831853);r*=step(0.,w.x)*step(w.x,1.)*step(0.,w.y)*step(w.y,1.);r*=1.12-.35*dot(v,v)*.5;}
 else if(k==9){float y=Y(c)+(B(floor(p*V*2.))-.5)*.5;r=y>.5?vec3(.96,.93,.84):vec3(.07,.05,.08);}
 else if(k==10){vec2 v=p*V;float y0=Y(c),sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)),y=clamp(pow(y0,.52)*1.06+sat*.05,0.,1.);float e=E(p,.45),nero=smoothstep(.34,.6,e)*(1.-step(.8,y0));mat2 M=mat2(.7071,-.7071,.7071,.7071);vec2 a=fract(M*v/1.75)-.5;float n=1.-y,R0=sqrt(n)*.66,pt=smoothstep(R0+.13,R0-.13,length(a));if(y>.82)pt=0.;if(y<.33)pt=1.;r=mix(vec3(.985,.975,.945),vec3(.06,.05,.08),max(pt,nero*.95));}
 float f=F;if(L.z>0.){float x=p.x*320.-L.x-(p.y-.5)*L.y;f*=L.z>1.5?step(0.,x):step(x,0.);}
 o=vec4(mix(c,r,f),1.);}`;
let cv9 = null, gl = null, pr = null, tx = null, U = {}, rotta = false;
function prepara9() {
  if (gl || rotta) return !!gl; try {
    cv9 = document.createElement('canvas'); gl = cv9.getContext('webgl2', { alpha: false, antialias: false, depth: false, premultipliedAlpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!gl) throw 0;
    const S = (t, c) => { const s = gl.createShader(t); gl.shaderSource(s, c); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('lente: ' + gl.getShaderInfoLog(s)); return s; };
    pr = gl.createProgram(); gl.attachShader(pr, S(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, S(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    for (const n of ['R', 'T', 'F', 't', 'A', 'L']) U[n] = gl.getUniformLocation(pr, n); cv9.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; rotta = true; }); return true;
  } catch (e) { if (e && e.message) console.warn(e.message); gl = null; rotta = true; return false; }
}
const velo9 = (op, c, f) => { g.save(); g.globalAlpha = f; g.globalCompositeOperation = op; g.fillStyle = c; g.fillRect(0, 0, W, H); g.restore(); };
const RISERVA = { verde: [['saturation', '#808080'], ['multiply', '#a8c830'], ['lighten', '#183818']], matita: [['saturation', '#808080'], ['screen', '#a09888']], colori: [['saturation', '#808080']], vettori: [['saturation', '#808080'], ['multiply', '#30ff70']], lettere: [['saturation', '#808080'], ['multiply', '#ffa020']], quattro: [['hue', '#e040c0']], inchiostro: [['saturation', '#808080']], fumetto: [['saturation', '#808080'], ['color-dodge', '#484848']] };
// Una passata: legge il disegno, lo cambia, lo rimette al suo posto.
export function passata(l) {
  if (!l || !TIPI9[l.tipo]) return; const f = l.forza === undefined ? 1 : l.forza; if (f <= 0) return; if (!prepara9()) { for (const [op, c] of RISERVA[l.tipo] || []) velo9(op, c, f); return; }
  const w = Math.min(W * Z, 1280), h = w * H / W; if (cv9.width !== w || cv9.height !== h) { cv9.width = w; cv9.height = h; } gl.viewport(0, 0, w, h); gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, buf);
  const A = l.a || [0, 0, 0, 0], L = l.lama || [0, 0, 0]; gl.uniform2f(U.R, w, h); gl.uniform1f(U.T, TIPI9[l.tipo]); gl.uniform1f(U.F, f); gl.uniform1f(U.t, (l.t || 0) / 60); gl.uniform4f(U.A, A[0] || 0, A[1] || 0, A[2] || 0, A[3] || 0); gl.uniform4f(U.L, L[0], L[1], L[2], 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  g.save(); g.setTransform(Z, 0, 0, Z, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(cv9, 0, 0, W, H); g.restore();
}
export function lente() { const L = app.lente; app.lente = null; if (L) for (const l of Array.isArray(L) ? L : [L]) passata(l); }
