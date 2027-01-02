// La resa: WebGL2 scritto da noi. Ombre vere, luci, nebbia, cielo dipinto, acqua, particelle, bagliori, colori da cinema, e gli occhialini rossi e blu.
import { M, PI, TAU, sin, cos, min, max, floor, clamp, lerp, norma, meno, piu, per, croce, dot, colore, lin, hyp } from './base.js';
import { TERRE } from './scultore.js';

export let gl = null, qual = 2; let cv = null, P = {}, bianca, terre, cieli = {}, ombraT, ombraF, ombraN = 2048, HDR = false, tele = null, LL = 0, AA = 0, quad;
export const conta = { tri: 0, dis: 0 };
// Gli agganci della versione Advance (tre/avanti.js): qui non fanno niente finché quel file non c'è.
export const AV9 = { modelli: {} }, dentroAV = () => ({ VSQ: VS_Q, cieli, bianca, tele, w: LL, h: AA, ombraT, quad, uni });
// La precisione alta va chiesta anche per le sampler2D: di serie i telefoni le leggono (e ci fanno i conti) con 16 bit. Prova: tests/telefono3d.mjs.
const TESTA = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler2DShadow;\n';
const VS = `
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aM;
#ifdef IST
layout(location=4) in vec4 iP;layout(location=5) in vec4 iR;layout(location=6) in vec4 iE;
#endif
uniform mat4 uM,uVP,uL;uniform vec4 uTinta;uniform float uT,uOgg;uniform vec3 uVento,uOnda;
out vec3 vP,vN,vO;out vec4 vC,vL;out vec3 vM;flat out float vS;
void main(){
#ifdef IST
 float c=cos(iR.x),s=sin(iR.x);vec3 q=aP*vec3(iP.w,iP.w*iE.y,iP.w);q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);vec3 n=vec3(aN.x*c+aN.z*s,aN.y,-aN.x*s+aN.z*c);
 vec3 w=q+iP.xyz;float o=iE.x*aP.y*aP.y;w.xz+=vec2(sin(uT*1.7+iP.x*.6+iP.z*.4),cos(uT*1.3+iP.z*.7))*o+uVento.xz*o*2.;vP=w;vN=n;vO=mix(w,aP*iP.w,.0);vC=vec4(aC.rgb*iR.yzw,aC.a);vM=vec3(aM.y/255.,aM.z/255.+iE.z,aM.w/255.);
#else
 vec3 p9=aP,n9=aN;if(uOnda.x>0.){float g=max(0.,-aP.y),f=aP.y*uOnda.y+aP.x*1.7+uT*uOnda.z,a=uOnda.x*g;p9.z+=sin(f)*a+cos(f*.37)*a*.5;n9=normalize(n9-vec3(cos(f)*a*1.7,cos(f)*a*uOnda.y,0.)*sign(n9.z+.001));}
 vec4 w=uM*vec4(p9,1.);vP=w.xyz;vN=mat3(uM)*n9;vO=uOgg>.5?aP:w.xyz;vC=vec4(aC.rgb*uTinta.rgb,aC.a);vM=aM.yzw/255.;
#endif
 vS=floor(aM.x+.5);vL=uL*vec4(vP,1.);gl_Position=uVP*vec4(vP,1.);}`;
const LUCI_G = `
uniform sampler2DShadow uOm;uniform vec3 uSole,uSoleC,uSu,uGiu,uOcchio,uNebC,uBordo;uniform vec4 uNeb;uniform vec4 uLP[8];uniform vec3 uLC[8];uniform int uNL;uniform float uOmF,uOmT;
float ombra(vec4 L,float nl){vec3 p=L.xyz/L.w*.5+.5;if(p.x<.002||p.y<.002||p.x>.998||p.y>.998||p.z>1.)return 1.;p.z-=.0007+.0022*(1.-nl);float s=0.;
#ifdef FINE
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)s+=texture(uOm,p+vec3(vec2(float(i),float(j))*uOmT*1.25,0.));s/=9.;
#else
 s=(texture(uOm,p+vec3(-.6,-.4,0.)*uOmT)+texture(uOm,p+vec3(.6,-.3,0.)*uOmT)+texture(uOm,p+vec3(0.,.7,0.)*uOmT))/3.;
#endif
 vec2 b=min(p.xy,1.-p.xy)*12.;float k=clamp(min(b.x,b.y),0.,1.);return mix(1.,s,k*uOmF);}
uniform float uNebD;vec3 nebbia(vec3 c,vec3 w){float d=max(0.,length(w-uOcchio)-uNebD);float f=1.-exp(-max(0.,d-uNeb.x)*uNeb.y);float h=clamp((uNeb.z-w.y)*uNeb.w,0.,1.);f=max(f,h*(1.-exp(-d*.05)));float s=pow(max(0.,dot(normalize(w-uOcchio),uSole)),6.);return mix(c,uNebC+uSoleC*s*.18,clamp(f,0.,1.));}`;
const FS = `
in vec3 vP,vN,vO;in vec4 vC,vL;in vec3 vM;flat in float vS;uniform sampler2DArray uTe;uniform float uTS,uEm,uAl,uT;uniform vec3 uEmC;layout(location=0) out vec4 o;
${LUCI_G}
uniform sampler2D uMa;uniform vec4 uMaR,uMaS;
// Tre proiezioni; quelle che non si vedono non si leggono. Le derivate si prendono prima, fuori dai rami.
vec3 tri(vec3 p,vec3 n,float s,vec3 dx,vec3 dy){vec3 b=pow(abs(n),vec3(5.));b/=b.x+b.y+b.z;b=max(b-.04,0.);b/=b.x+b.y+b.z;vec3 c=vec3(0.);if(b.x>0.)c+=textureGrad(uTe,vec3(p.zy,s),dx.zy,dy.zy).rgb*b.x;if(b.y>0.)c+=textureGrad(uTe,vec3(p.xz,s),dx.xz,dy.xz).rgb*b.y;if(b.z>0.)c+=textureGrad(uTe,vec3(p.xy,s),dx.xy,dy.xy).rgb*b.z;return c;}
uniform float uVic;void main(){vec3 n=normalize(vN),v=normalize(uOcchio-vP);
 if(dot(n,v)<-.08)n=-n; // una stoffa vista da dietro: senza questo la luce di bordo la faceva diventare bianca e rosa
 if(uVic>.5&&n.y<.62){float dq=length(uOcchio-vP);if(dq<1.9&&fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00583))))>(dq-.75)/1.15)discard;}
#ifdef TRASP
 if(uAl<.99){vec2 q=gl_FragCoord.xy;if(fract(sin(dot(floor(q),vec2(12.9898,78.233)))*43758.5453)>uAl)discard;}
#endif
 vec3 a=vC.rgb;float ru=vM.x,sp=.04+.5*vM.z;
 if(vS>.5){vec3 q=vO*uTS,gx=dFdx(q),gy=dFdy(q),t=tri(q,n,vS-1.,gx,gy);const vec3 L=vec3(.3,.59,.11);float y=dot(t,L),su=0.;vec2 mm=vec2(0.,1.);
  if(uMaS.x>.5&&abs(vS-uMaS.x)<.5&&n.y>.35){vec4 w=texture(uMa,(vP.xz-uMaR.xy)*uMaR.zw);mm=w.rg;vec3 z=textureGrad(uTe,vec3(q.xz*1.15,uMaS.y-1.),gx.xz*1.15,gy.xz*1.15).rgb;float yz=dot(z,L);su=smoothstep(.36,.64,mm.x+(yz-y)*.75);t=mix(t,z*uMaS.z/max(vec3(.2),vC.rgb),su);y=mix(y,yz,su);
   float gr=textureLod(uTe,vec3(vP.xz*.043,vS-1.),3.5).g;a*=mix(.78,1.3,smoothstep(.2,.6,gr));a*=mix(1.,.34,1.-mm.y);}
#ifdef RILIEVO
  float di=length(uOcchio-vP);if(di<46.){vec3 dx=dFdx(vP),dy=dFdy(vP),r1=cross(dy,n),r2=cross(n,dx);float dt=dot(dx,r1);float k=smoothstep(46.,16.,di);float a1,a2;if(su>.5){a1=dot(textureGrad(uTe,vec3((q.xz+gx.xz)*1.15,uMaS.y-1.),gx.xz*1.15,gy.xz*1.15).rgb,L)-y;a2=dot(textureGrad(uTe,vec3((q.xz+gy.xz)*1.15,uMaS.y-1.),gx.xz*1.15,gy.xz*1.15).rgb,L)-y;}else{a1=dot(tri(q+gx,n,vS-1.,gx,gy),L)-y;a2=dot(tri(q+gy,n,vS-1.,gx,gy),L)-y;}vec3 g=sign(dt)*(a1*r1+a2*r2);n=normalize(abs(dt)*n-g*.17*k*smoothstep(.5,.35,abs(su-.5)));}
#endif
  a*=t*1.12;ru=mix(ru,1.-y*.5,.35);}
 a=a*a*(a*.305+.695)+a*.0; // da colori dipinti a luce
 float nl=dot(n,uSole),w=clamp((nl+.32)/1.32,0.,1.);w*=w;float s=nl>-.32?ombra(vL,clamp(nl,0.,1.)):0.;s=mix(s,1.,.0);
 vec3 amb=mix(uGiu,uSu,n.y*.5+.5)*vC.a;vec3 c=a*(amb+uSoleC*w*s*mix(.7,1.,vC.a));
 vec3 h=normalize(uSole+v);float g=1.-ru;g=8.+g*g*220.;c+=uSoleC*s*step(0.,nl)*pow(max(0.,dot(n,h)),g)*(g+8.)*.012*sp*3.;
 float f=pow(1.-clamp(dot(n,v),0.,1.),3.2);float bo=vS>.5?.16:mix(1.,.12,smoothstep(.86,.97,ru));c+=uBordo*f*(.35+.65*s)*vC.a*(1.-ru*.5)*bo;c+=uSu*f*sp*.6*bo;
 for(int i=0;i<8;i++){if(i>=uNL)break;vec3 l=uLP[i].xyz-vP;float d=length(l);float k=clamp(1.-d/uLP[i].w,0.,1.);k*=k;l/=d+.001;float q=clamp((dot(n,l)+.25)/1.25,0.,1.);c+=a*uLC[i]*k*q*mix(.6,1.,vC.a)+uLC[i]*k*pow(max(0.,dot(n,normalize(l+v))),g)*sp*.5;}
 c+=a*vM.y*5.+uEmC*uEm;c=nebbia(c,vP);o=vec4(c,1.);}`;
// Le foglie (tre/verde.js): si ritagliano dal disegno, si piegano col vento e quando passa qualcuno, e controluce si accendono.
const VS_FO = `
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aM;layout(location=4) in vec4 iP;layout(location=5) in vec4 iR;layout(location=6) in vec4 iE;layout(location=7) in vec2 aU;
uniform mat4 uVP,uL;uniform float uT;uniform vec4 uPie[3];uniform vec4 uLon;out vec3 vP,vN;out vec4 vC,vL;out vec2 vU;
void main(){float c=cos(iR.x),s=sin(iR.x);vec3 q=aP*vec3(iP.w,iP.w*iE.y,iP.w);q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);vN=vec3(aN.x*c+aN.z*s,aN.y,-aN.x*s+aN.z*c);q.y*=mix(1.,smoothstep(uLon.w,uLon.w*.72,length(iP.xyz-uLon.xyz)),step(.5,uLon.w));vec3 w=q+iP.xyz;float d=aM.x/255.*iP.w;
 vec2 on=vec2(sin(uT*1.5+w.x*.35+w.z*.22)+.4*sin(uT*3.7+w.x*1.9),cos(uT*1.2+w.z*.41)+.4*sin(uT*4.1+w.z*2.1));w.xz+=on*d*.055;w.y+=sin(uT*2.3+w.x*1.3+w.z*1.7)*d*.02;
 for(int i=0;i<3;i++){vec3 k=iP.xyz-uPie[i].xyz;float l=length(k);if(uPie[i].w>.5&&l<1.15){float f=(1.-l/1.15)*d;w.xz+=normalize(k.xz+vec2(.001))*f*.5;w.y-=f*.34;}}
 vP=w;vC=vec4(aC.rgb*2.*iR.yzw,aC.a);vU=aU;vL=uL*vec4(w,1.);gl_Position=uVP*vec4(w,1.);}`;
const FS_FO = `
in vec3 vP,vN;in vec4 vC,vL;in vec2 vU;uniform sampler2D uFo;uniform float uVic;layout(location=0) out vec4 o;
${LUCI_G}
void main(){if(uVic>.5){float dq=length(uOcchio-vP);if(dq<2.1&&fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00583))))>(dq-.8)/1.3)discard;}
 vec4 t=texture(uFo,vU);vec2 z=fwidth(vU)*1024.;float al=t.a*(1.+max(0.,log2(max(max(z.x,z.y),1.)))*.28);
#ifdef MORBIDO
 al=clamp((al-.45)/max(fwidth(al),.02)+.5,0.,1.);if(al<.04)discard;
#else
 if(al<.45)discard;al=1.;
#endif
 vec3 a=t.rgb*vC.rgb;a=a*a*(a*.305+.695);vec3 n=normalize(vN),v=normalize(uOcchio-vP);float nl=dot(n,uSole),w=clamp((nl+.45)/1.45,0.,1.);w*=w;float s=ombra(vL,.6);
 vec3 c=a*(mix(uGiu,uSu,n.y*.5+.5)*1.15*vC.a+uSoleC*w*s*mix(.6,1.,vC.a));float co=pow(max(0.,dot(-v,uSole)),4.),pa=clamp(-nl*.6+.25,0.,1.);c+=a*vec3(1.05,1.3,.55)*uSoleC*s*(pa*.35+co*.9)*vC.a;
 c+=uBordo*pow(1.-clamp(dot(n,v),0.,1.),3.)*.22*vC.a*(.4+.6*s);
 for(int i=0;i<8;i++){if(i>=uNL)break;vec3 l=uLP[i].xyz-vP;float d=length(l);float k=clamp(1.-d/uLP[i].w,0.,1.);k*=k;l/=d+.001;c+=a*uLC[i]*k*clamp((dot(n,l)+.6)/1.6,0.,1.)*mix(.6,1.,vC.a);}
 o=vec4(nebbia(c,vP),al);}`;
const VS_FOM = `
layout(location=0) in vec3 aP;layout(location=3) in vec4 aM;layout(location=4) in vec4 iP;layout(location=5) in vec4 iR;layout(location=6) in vec4 iE;layout(location=7) in vec2 aU;uniform mat4 uL;uniform float uT;out vec2 vU;
void main(){float c=cos(iR.x),s=sin(iR.x);vec3 q=aP*vec3(iP.w,iP.w*iE.y,iP.w);vec3 w=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c)+iP.xyz;float d=aM.x/255.*iP.w;vec2 on=vec2(sin(uT*1.5+w.x*.35+w.z*.22)+.4*sin(uT*3.7+w.x*1.9),cos(uT*1.2+w.z*.41)+.4*sin(uT*4.1+w.z*2.1));w.xz+=on*d*.055;vU=aU;gl_Position=uL*vec4(w,1.);}`;
const FS_FOM = 'in vec2 vU;uniform sampler2D uFo;void main(){if(texture(uFo,vU).a<.4)discard;}';
const VS_OM = `
layout(location=0) in vec3 aP;
#ifdef IST
layout(location=4) in vec4 iP;layout(location=5) in vec4 iR;layout(location=6) in vec4 iE;
#endif
uniform mat4 uM,uL;uniform float uT;void main(){
#ifdef IST
 float c=cos(iR.x),s=sin(iR.x);vec3 q=aP*vec3(iP.w,iP.w*iE.y,iP.w);q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c)+iP.xyz;float o=iE.x*aP.y*aP.y;q.xz+=vec2(sin(uT*1.7+iP.x*.6+iP.z*.4),cos(uT*1.3+iP.z*.7))*o;gl_Position=uL*vec4(q,1.);
#else
 gl_Position=uL*uM*vec4(aP,1.);
#endif
}`;
const VS_Q = 'layout(location=0) in vec2 aP;out vec2 u;void main(){u=aP*.5+.5;gl_Position=vec4(aP,1.,1.);}';
const FS_CIELO = `
in vec2 u;out vec4 o;uniform sampler2D uC;uniform mat4 uI;uniform vec3 uTop,uBot,uSole,uSoleC;uniform vec4 uK;uniform float uT;
void main(){vec4 a=uI*vec4(u*2.-1.,1.,1.),b=uI*vec4(u*2.-1.,-1.,1.);vec3 d=normalize(a.xyz/a.w-b.xyz/b.w);float x=atan(d.x,-d.z)/6.2831853*uK.x+uK.w,y=(d.y/max(.05,length(d.xz))-uK.y)/uK.z;vec3 c=texture(uC,vec2(x,1.-clamp(y,.004,.996))).rgb;c=c*c*(c*.305+.695);c=mix(c,uTop,smoothstep(.72,1.05,y));c=mix(uBot,c,smoothstep(-.12,.14,y));float s=max(0.,dot(d,uSole));c+=uSoleC*(pow(s,420.)*3.+pow(s,18.)*.12);o=vec4(c,1.);}`;
const VS_ACQ = `
layout(location=0) in vec3 aP;uniform mat4 uM,uVP,uL;uniform float uT;uniform vec4 uO;out vec3 vP;out vec4 vL;out float vH;
void main(){vec4 w=uM*vec4(aP,1.);float h=sin(w.x*.55+uT*1.1)*.5+sin(w.z*.7-uT*.9)*.4+sin((w.x+w.z)*.33+uT*.7)*.6;w.y+=h*uO.x;vH=h;vP=w.xyz;vL=uL*w;gl_Position=uVP*w;}`;
const FS_ACQ = `
in vec3 vP;in vec4 vL;in float vH;out vec4 o;uniform float uT;uniform vec4 uO;uniform vec3 uA,uB,uSch;uniform sampler2DArray uTe;uniform sampler2D uCie;uniform vec4 uK;uniform vec3 uTop,uBot;
${LUCI_G}
vec3 cielo9(vec3 d,float l){float x=atan(d.x,-d.z)/6.2831853*uK.x+uK.w,y=(d.y/max(.05,length(d.xz))-uK.y)/uK.z;vec3 c=textureLod(uCie,vec2(x,1.-clamp(y,.004,.996)),l).rgb;c=c*c*(c*.305+.695);c=mix(c,uTop,smoothstep(.72,1.05,y));return mix(uBot,c,smoothstep(-.12,.14,y));}
float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
float F(vec2 p){return N(p)*.6+N(p*2.3+4.)*.28+N(p*5.1)*.12;}
void main(){vec2 q=vP.xz*uO.z;vec2 m=vec2(uT*.11,uT*.07)*uO.w;float a=F(q+m),b=F(q*1.7-m*1.4+3.);vec2 e=vec2(.08,0);vec3 n=normalize(vec3((F(q+m-e.xy)-F(q+m+e.xy))*2.2,1.,(F(q+m-e.yx)-F(q+m+e.yx))*2.2));vec3 v=normalize(uOcchio-vP);float s=ombra(vL,1.);
 if(uO.y>.5){float r=abs(a-b);float c=smoothstep(.0,.3,r);vec3 t=texture(uTe,vec3(vP.xz*.16+m*.4,4.)).rgb;vec3 k=mix(uB*3.4,uA*(.35+t.r*.8),c);k+=uB*pow(max(0.,1.-r*3.4),3.)*2.2;o=vec4(nebbia(k,vP),1.);return;}
 float f=.05+.95*pow(1.-clamp(dot(n,v),0.,1.),4.);vec3 c=mix(uA,uB,clamp(a*.9+vH*.12,0.,1.));c*=(uSu*1.3+uSoleC*.55*s);{vec3 r=reflect(-v,normalize(vec3(n.x*.55,n.y,n.z*.55)));r.y=abs(r.y)+.02;c=mix(c,cielo9(r,2.2)*1.15+uNebC*.25,clamp(f*1.05,0.,.86));}vec3 h=normalize(uSole+v);c+=uSoleC*s*pow(max(0.,dot(n,h)),240.)*2.6;float w=smoothstep(.0,.05,.045-abs(a-b)*1.)+smoothstep(.62,.8,a*b*1.9+vH*.08)*.5;c+=uSch*w*.28*(uSu+uSoleC*s*.6);o=vec4(nebbia(c,vP),1.);}`;
const VS_PA = `
layout(location=0) in vec2 aP;layout(location=4) in vec4 iP;layout(location=5) in vec4 iC;layout(location=6) in vec4 iE;uniform mat4 uVP;uniform vec3 uDx,uSu3;out vec2 u;out vec4 vC;flat out vec2 vK;
void main(){float c=cos(iE.y),s=sin(iE.y);vec2 q=vec2(aP.x*c-aP.y*s,aP.x*s+aP.y*c)*iP.w;u=aP;vC=iC;vK=iE.xz;gl_Position=uVP*vec4(iP.xyz+uDx*q.x+uSu3*q.y,1.);}`;
const FS_PA = `
in vec2 u;in vec4 vC;flat in vec2 vK;uniform sampler2D uS;out vec4 o;void main(){float r=length(u),a;int k=int(vK.x+.5);
 if(k>9){float z=vK.x-10.;vec2 q=vec2(u.x*.5+.5,.5-u.y*.5)*.246+.002;a=texture(uS,vec2(mod(z,4.),floor(z*.25+.01))*.25+q).r*vC.a;if(a<.004)discard;vec3 c=mix(vC.rgb,vec3(1.),smoothstep(.7,1.,a)*.35*vK.y);o=vec4(c*a*(1.+vK.y*.5),a*(1.-vK.y));return;}if(k==0)a=smoothstep(1.,.0,r);else if(k==1){float t=atan(u.x,u.y);a=1.-smoothstep(.0,.08,r-(.42+.3*cos(t*5.)));}else if(k==2){a=smoothstep(1.,.55,r)*.85;}else if(k==3)a=smoothstep(.16,.0,abs(r-.82));else if(k==4){vec2 q=u*1.25;q.y=q.y-.18-sqrt(abs(q.x))*.62;a=1.-smoothstep(.62,.72,length(q));}else {a=step(max(abs(u.x),abs(u.y)),.7);}
 a*=vC.a;if(a<.004)discard;vec3 c=vC.rgb;if(k==2)c*=.72+.28*(u.y*.5+.5);o=vec4(c*a,k==0||k==3?a*.0:a);}`;
const FS_GIU = 'in vec2 u;out vec4 o;uniform sampler2D uA;uniform vec4 uK;void main(){vec2 d=uK.xy;vec3 c=texture(uA,u).rgb*4.+texture(uA,u+vec2(-d.x,-d.y)).rgb+texture(uA,u+vec2(d.x,-d.y)).rgb+texture(uA,u+vec2(-d.x,d.y)).rgb+texture(uA,u+d).rgb;c/=8.;if(uK.z>0.){float y=max(c.r,max(c.g,c.b));c*=max(0.,y-uK.z)/max(y,1e-4);}c=min(max(c,vec3(0.)),vec3(12.));if(!(c.r+c.g+c.b<40.))c=vec3(0.);o=vec4(c,1.);}';
const FS_SU = 'in vec2 u;out vec4 o;uniform sampler2D uA;uniform vec4 uK;void main(){vec2 d=uK.xy;vec3 c=texture(uA,u+vec2(-d.x*2.,0)).rgb+texture(uA,u+vec2(d.x*2.,0)).rgb+texture(uA,u+vec2(0,d.y*2.)).rgb+texture(uA,u+vec2(0,-d.y*2.)).rgb+(texture(uA,u+vec2(-d.x,d.y)).rgb+texture(uA,u+d).rgb+texture(uA,u+vec2(d.x,-d.y)).rgb+texture(uA,u-d).rgb)*2.;o=vec4(c/12.*uK.z,1.);}';
// L'effetto pixel (inizio della selva): quadretti sempre quadrati, 180 sul lato corto, qualunque forma abbia lo schermo; il retino segue i quadretti e tocca solo la luce, non le tinte (0.1.23: sul telefono in piedi uscivano righe stirate).
const FS_FINE = `
in vec2 u;out vec4 o;uniform sampler2D uA,uB;uniform vec4 uK,uG,uE;uniform vec3 uTi;uniform float uT;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 p=u;vec3 c;
 vec2 cel=vec2(0.);if(uE.x>.12){vec2 R=vec2(textureSize(uA,0));vec2 n=floor(R/min(R.x,R.y)*180./uE.x+.5);cel=floor(p*n);p=(cel+.5)/n;}
 c=texture(uA,p).rgb;if(uE.z>0.){vec2 d=(u-.5)*uE.z*.012;c.r=texture(uA,p+d).r;c.b=texture(uA,p-d).b;}
 c+=texture(uB,p).rgb*uK.x;c*=uK.y;c=aces(c);c=pow(c,vec3(1./2.2));float y=dot(c,vec3(.3,.59,.11));c=mix(vec3(y),c,uK.z);c=mix(c,c*c*(3.-2.*c),uG.x);c*=uTi;vec2 q=u-.5;c*=1.-dot(q,q)*uK.w;
 if(uE.x>.12&&uE.y>0.){float L=uE.y;ivec2 z=ivec2(mod(cel,2.));float b=(float(z.x^z.y)*2.+float(z.y)+.5)/4.-.5;float l=max(max(c.r,c.g),c.b),k=floor(l*L+.5+b*.42)/L;c=mix(c,floor(c*24.+.5)/24.,.6)*(k/max(l,.004));}
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+uT)*43758.5453)-.5)/255.;if(uG.y>.5){float g=dot(c,vec3(.45,.43,.12));if(uG.y<1.5)c=vec3(mix(c.r,g,.7),0.,0.);else c=vec3(0.,mix(c.gb,vec2(g),.25));}
 c=mix(c,vec3(0.),uG.z);o=vec4(c,1.);}`;
function prog(v, f, def = '') { const S = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, TESTA + def + s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(q)); return q; }, p = gl.createProgram(); gl.attachShader(p, S(gl.VERTEX_SHADER, v)); gl.attachShader(p, S(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(p)); const U = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); U[a.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(p, a.name); } return { p, U }; }
export function apriScheda(c, q) {
  cv = c; gl = c.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.DCW_FOTO }); if (!gl) return false; qual = q; HDR = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); gl.getExtension('OES_texture_float_linear'); const D = q > 1 ? '#define FINE\n#define RILIEVO\n' : q ? '#define RILIEVO\n' : '';
  P = { m: prog(VS, FS, D), mt: prog(VS, FS, D + '#define TRASP\n'), i: prog(VS, FS, D + '#define IST\n'), om: prog(VS_OM, 'void main(){}'), oi: prog(VS_OM, 'void main(){}', '#define IST\n'), c: prog(VS_Q, FS_CIELO), fo: prog(VS_FO, FS_FO, D + (q ? '#define MORBIDO\n' : '')), fm: prog(VS_FOM, FS_FOM), a: prog(VS_ACQ, FS_ACQ, D), p: prog(VS_PA, FS_PA), giu: prog(VS_Q, FS_GIU), su: prog(VS_Q, FS_SU), f: prog(VS_Q, FS_FINE) }; if (AV9.apri) AV9.apri(prog, D, LUCI_G);
  quad = gl.createVertexArray(); gl.bindVertexArray(quad); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  bianca = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, bianca); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([90, 90, 110, 255])); ombraN = q > 1 ? 2048 : q ? 1536 : 1024; ombraT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, ombraT); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, ombraN, ombraN); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  ombraF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, ombraF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, ombraT, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); preparaPolvere(); return true;
}
export function caricaTerre(img) { const n = qual > 1 ? 1024 : qual ? 512 : 256; terre = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, terre); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(n) + 1, gl.RGBA8, n, n, TERRE.length - 1); const c = document.createElement('canvas'); c.width = c.height = n; const q = c.getContext('2d'); TERRE.slice(1).forEach((k, i) => { if (img[k]) { q.drawImage(img[k], 0, 0, n, n); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, n, n, 1, gl.RGBA, gl.UNSIGNED_BYTE, c); } }); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an && qual) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, qual > 1 ? 8 : 4); }
let foglie9 = null, neutra9 = null; export function caricaFoglie(img) { if (!img) return; foglie9 = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, foglie9); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, 5); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an && qual) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
// La mappa del livello: rosso = sentiero, verde = luce che arriva a terra (scuro sotto gli alberi e accanto alle casse).
export function mettiMappa(cv9) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv9); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
export const togliMappa = t => { if (t) gl.deleteTexture(t); };
export function mettiCielo(k, img) { if (cieli[k]) return; const t = cieli[k] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (AV9.apri) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, AV9.apri ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); }
// ---------- pezzi sulla scheda ----------
export function monta(F) {
  const n = F.nv, B = new ArrayBuffer(n * 24), f = new Float32Array(B), b = new Int8Array(B), u = new Uint8Array(B), R = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { const v = F.p[i * 3 + k]; f[i * 6 + k] = v; R[k] = min(R[k], v); R[k + 3] = max(R[k + 3], v); b[i * 24 + 12 + k] = clamp(F.n[i * 3 + k], -1, 1) * 127; } for (let k = 0; k < 4; k++) u[i * 24 + 16 + k] = clamp(F.c[i * 4 + k], 0, 1) * 255; u[i * 24 + 20] = F.m[i * 4]; for (let k = 1; k < 4; k++) u[i * 24 + 20 + k] = clamp(F.m[i * 4 + k], 0, 1) * 255; }
  const v = gl.createVertexArray(); gl.bindVertexArray(v); const vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, B, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); const grandi = n > 65535; gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, grandi ? new Uint32Array(F.i) : new Uint16Array(F.i), gl.STATIC_DRAW); [[0, 3, gl.FLOAT, false, 0], [1, 3, gl.BYTE, true, 12], [2, 4, gl.UNSIGNED_BYTE, true, 16]].forEach(([l, k, t, m, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, t, m, 24, o); }); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, false, 24, 20); let ub = null; if (F.uv) { ub = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ub); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(F.uv), gl.STATIC_DRAW); gl.enableVertexAttribArray(7); gl.vertexAttribPointer(7, 2, gl.FLOAT, false, 0, 0); } gl.bindVertexArray(null);
  const c = [(R[0] + R[3]) / 2, (R[1] + R[4]) / 2, (R[2] + R[5]) / 2]; return { v, n: F.i.length, t: grandi ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, c, r: hyp(R[3] - c[0], R[4] - c[1], R[5] - c[2]), vb, ib, R, ub, fo: !!F.uv };
}
export const smonta = m => { if (!m) return; gl.deleteVertexArray(m.v); gl.deleteBuffer(m.vb); gl.deleteBuffer(m.ib); if (m.ibuf) gl.deleteBuffer(m.ibuf); if (m.ub) gl.deleteBuffer(m.ub); };
// Copie: L = [[x, y, z, scala, giro, r, g, b, dondolo, altezza, luce], …]
export function copie(F, L) { const m = monta(F), D = new Float32Array(L.length * 12); m.q = L.length; let R = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; L.forEach((q, i) => { D.set([q[0], q[1], q[2], q[3] || 1, q[4] || 0, q[5] === undefined ? 1 : q[5], q[6] === undefined ? 1 : q[6], q[7] === undefined ? 1 : q[7], q[8] || 0, q[9] || 1, q[10] || 0, 0], i * 12); for (let k = 0; k < 3; k++) { R[k] = min(R[k], q[k]); R[k + 3] = max(R[k + 3], q[k]); } }); gl.bindVertexArray(m.v); m.ibuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.ibuf); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW); for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(4 + k); gl.vertexAttribPointer(4 + k, 4, gl.FLOAT, false, 48, k * 16); gl.vertexAttribDivisor(4 + k, 1); } gl.bindVertexArray(null); const s = max(...L.map(q => (q[3] || 1) * max(1, q[9] || 1))), r = m.r + hyp(...m.c); m.c = [(R[0] + R[3]) / 2, (R[1] + R[4]) / 2, (R[2] + R[5]) / 2]; m.r = hyp(R[3] - m.c[0], R[4] - m.c[1], R[5] - m.c[2]) + r * s; return m; }
// Tanti gruppi piccoli invece di uno enorme: si saltano quelli fuori vista.
export function boschetto(F, L, lato = 26) { const G = {}; for (const q of L) { const k = floor(q[0] / lato) + ',' + floor(q[2] / lato); (G[k] = G[k] || []).push(q); } return Object.values(G).map(l => copie(F, l)); }

// ---------- polvere, scintille, stelle ----------
const MAXP = 1400; let pb, pv, pd = new Float32Array(MAXP * 12); export const polvere = [];
function preparaPolvere() { pv = gl.createVertexArray(); gl.bindVertexArray(pv); const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, pd.byteLength, gl.DYNAMIC_DRAW); for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(4 + k); gl.vertexAttribPointer(4 + k, 4, gl.FLOAT, false, 48, k * 16); gl.vertexAttribDivisor(4 + k, 1); } gl.bindVertexArray(null); }
// k: 0 bagliore, 1 stella, 2 fumo, 3 anello, 4 cuore, 5 quadretto
// Con le scintille dipinte (tre/effetti.js) la stella diventa un bagliore a punte e il fumo una nuvoletta vera.
export function sbuffo(x, y, z, o = {}) { if (AV9.scintille && (o.k === 1 || o.k === 2)) { const v = o.k === 1 ? { k: 12, add: 1, s: (o.s || .15) * 1.7, s2: o.s2 === undefined ? .04 : o.s2 * 1.7, r: Math.random() * 6.28 } : { k: Math.random() < .5 ? 10 : 11, s: (o.s || .15) * 1.5, s2: o.s2 === undefined ? undefined : o.s2 * 1.6, r: Math.random() * 6.28, vr: Math.random() * 3 - 1.5 }; o = { ...o, ...v }; } if (polvere.length >= MAXP) polvere.shift(); polvere.push({ x, y, z, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, g: o.g || 0, t: 0, d: o.d || .7, s: o.s || .15, s2: o.s2 === undefined ? (o.s || .15) * .2 : o.s2, c: colore(o.c || '#ffffff'), a: o.a === undefined ? 1 : o.a, k: o.k || 0, r: o.r || 0, vr: o.vr || 0, f: o.f || 0, add: o.add || 0 }); }
export function passoPolvere(dt) { for (let i = polvere.length - 1; i >= 0; i--) { const p = polvere[i]; p.t += dt; if (p.t >= p.d) { polvere[i] = polvere[polvere.length - 1]; polvere.pop(); continue; } p.vy -= p.g * dt; const f = Math.exp(-p.f * dt); p.vx *= f; p.vy *= f; p.vz *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.vr * dt; } }

// ---------- la scena ----------
export const lista = []; // si riempie a ogni fotogramma: [pezzo, matrice, tinta, luce propria, trasparenza]
export const D = (m, T, o) => { if (Array.isArray(m)) { for (const q of m) lista.push({ m: q, T, o }); return; } lista.push({ m, T, o }); };
function tela(w, h, dep, camp) { const t = { w, h, f: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); const fm = HDR ? gl.RGBA16F : gl.RGBA8; if (camp) { t.r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, t.r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, camp, fm, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, t.r); } else { t.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texStorage2D(gl.TEXTURE_2D, 1, fm, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.t, 0); } if (dep) { t.d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, t.d); if (camp) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, camp, gl.DEPTH_COMPONENT24, w, h); else gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, t.d); } return t; }
const togli = t => { if (!t) return; gl.deleteFramebuffer(t.f); if (t.t) gl.deleteTexture(t.t); if (t.r) gl.deleteRenderbuffer(t.r); if (t.d) gl.deleteRenderbuffer(t.d); };
export function misuraTele(w, h) { if (tele && LL === w && AA === h) return; if (tele) { for (const k of ['ms', 'c']) togli(tele[k]); tele.b.forEach(togli); } LL = w; AA = h; const camp = qual > 0 ? min(qual > 1 ? 4 : 2, gl.getParameter(gl.MAX_SAMPLES)) : 0; tele = { ms: camp ? tela(w, h, true, camp) : null, c: tela(w, h, !camp, 0), b: [] }; let a = w, b = h; for (let i = 0; i < (qual ? 5 : 3); i++) { a = max(2, a >> 1); b = max(2, b >> 1); tele.b.push(tela(a, b)); } }
const dentro = (V, c, r) => { for (const p of V) if (p[0] * c[0] + p[1] * c[1] + p[2] * c[2] + p[3] < -r) return false; return true; };
const piani = m => [[3, 0, 1], [3, 0, -1], [3, 1, 1], [3, 1, -1], [3, 2, 1], [3, 2, -1]].map(([a, b, s]) => { const p = [0, 1, 2, 3].map(i => m[i * 4 + a] + m[i * 4 + b] * s), l = hyp(p[0], p[1], p[2]); return p.map(v => v / l); });
const uni = (U, S, L, cam) => { const g = gl, s = S.sole; if (U.uT) g.uniform1f(U.uT, S.t); if (U.uL) g.uniformMatrix4fv(U.uL, false, L); if (U.uSole) g.uniform3fv(U.uSole, s.d); if (U.uSoleC) g.uniform3fv(U.uSoleC, s.c); if (U.uSu) g.uniform3fv(U.uSu, S.su); if (U.uGiu) g.uniform3fv(U.uGiu, S.giu); if (U.uBordo) g.uniform3fv(U.uBordo, S.bordo); if (U.uOcchio) g.uniform3fv(U.uOcchio, cam.o); if (U.uNebC) g.uniform3fv(U.uNebC, S.neb.c); if (U.uNebD) g.uniform1f(U.uNebD, cam.nebD || 0); if (U.uNeb) g.uniform4f(U.uNeb, S.neb.da, S.neb.den, S.neb.y === undefined ? -99 : S.neb.y, S.neb.dy || .2); if (U.uOmF) g.uniform1f(U.uOmF, S.ombre === undefined ? .92 : S.ombre); if (U.uOmT) g.uniform1f(U.uOmT, 1 / ombraN); if (U.uVento) g.uniform3fv(U.uVento, S.vento || [0, 0, 0]); if (U.uNL) { const n = min(8, S.luci9.length); g.uniform1i(U.uNL, n); if (n) { const a = new Float32Array(32), b = new Float32Array(24); for (let i = 0; i < n; i++) { const q = S.luci9[i]; a.set([q.x, q.y, q.z, q.r], i * 4); b.set(q.c, i * 3); } g.uniform4fv(U.uLP, a); g.uniform3fv(U.uLC, b); } } if (U.uTe) { g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D_ARRAY, terre); g.uniform1i(U.uTe, 1); } if (U.uOm) { g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, ombraT); g.uniform1i(U.uOm, 2); } g.activeTexture(g.TEXTURE0); };
const ID = M.id();
// Disegna tutta la scena vista da una camera dentro un rettangolo della tela. cam = { o, a, fov, su, rx (scarto degli occhi) }
export function inquadra(S, cam, R, prima) {
  const g = gl, [x0, y0, w, h] = R, asp = w / h, V = M.guarda(cam.o, cam.a, cam.su || [0, 1, 0]); if (cam.sbieco) { V[12] += cam.sbieco; } const PR = cam.piatta ? M.orto(-cam.piatta * asp, cam.piatta * asp, -cam.piatta, cam.piatta, -200, 500) : M.prosp(cam.fov || .95, asp, .12, S.lontano || 420), VP = M.per(PR, V), F = piani(VP); cam.VP = VP; cam.V = V;
  // La luce guarda dove guarda il giocatore; i passi interi evitano che le ombre tremino.
  const fo = cam.fuoco || cam.a, raggio = S.ombraR || 30, sd = S.sole.d, LV = M.guarda(piu(fo, per(sd, 90)), fo, Math.abs(sd[1]) > .98 ? [0, 0, 1] : [0, 1, 0]), u = raggio * 2 / ombraN; LV[12] = Math.round(LV[12] / u) * u; LV[13] = Math.round(LV[13] / u) * u; const L = M.per(M.orto(-raggio, raggio, -raggio, raggio, 10, 190), LV), FL = piani(L);
  S.luci9 = (S.luci || []).map(q => ({ ...q, d: hyp(q.x - fo[0], q.y - fo[1], q.z - fo[2]) - q.r })).sort((a, b) => a.d - b.d).slice(0, qual > 1 ? 8 : qual ? 5 : 3); g.disable(g.BLEND); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.depthMask(true); g.enable(g.CULL_FACE); g.frontFace(g.CCW); conta.tri = conta.dis = 0;
  const vis = lista.map(q => { const T = q.T || ID, r9 = q.o && q.o.r9, c = q.o && q.o.c9 || (q.m.q ? q.m.c : M.punto(T, q.m.c)), k = q.m.q ? 1 : max(hyp(T[0], T[1], T[2]), hyp(T[4], T[5], T[6]), hyp(T[8], T[9], T[10])); return { q, T, v: dentro(F, c, r9 || q.m.r * k), l: !(q.o && q.o.noOmbra) && dentro(FL, c, r9 || q.m.r * k) }; });
  g.bindFramebuffer(g.FRAMEBUFFER, ombraF); g.viewport(0, 0, ombraN, ombraN); g.clear(g.DEPTH_BUFFER_BIT); g.cullFace(g.BACK); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.6, 3);
  for (const [pr, ist] of [[P.om, 0], [P.oi, 1]]) { g.useProgram(pr.p); g.uniformMatrix4fv(pr.U.uL, false, L); if (pr.U.uT) g.uniform1f(pr.U.uT, S.t); for (const z of vis) { if (!z.l || z.q.m.sk || z.q.m.fo || !!z.q.m.q !== !!ist) continue; g.bindVertexArray(z.q.m.v); if (ist) g.drawElementsInstanced(g.TRIANGLES, z.q.m.n, z.q.m.t, 0, z.q.m.q); else { g.uniformMatrix4fv(pr.U.uM, false, z.T); g.drawElements(g.TRIANGLES, z.q.m.n, z.q.m.t, 0); } } } if (AV9.ombre) AV9.ombre(vis, L);
  { let via = false; const U = P.fm.U; for (const z of vis) { if (!z.l || !z.q.m.fo) continue; if (!via) { g.useProgram(P.fm.p); g.uniformMatrix4fv(U.uL, false, L); g.uniform1f(U.uT, S.t); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, foglie9); g.uniform1i(U.uFo, 0); g.disable(g.CULL_FACE); via = true; } g.bindVertexArray(z.q.m.v); g.drawElementsInstanced(g.TRIANGLES, z.q.m.n, z.q.m.t, 0, z.q.m.q); } g.enable(g.CULL_FACE); } g.disable(g.POLYGON_OFFSET_FILL);
  g.bindFramebuffer(g.FRAMEBUFFER, (tele.ms || tele.c).f); g.enable(g.SCISSOR_TEST); g.scissor(x0, y0, w, h); g.viewport(x0, y0, w, h); g.clear(g.DEPTH_BUFFER_BIT); g.cullFace(g.BACK);
  for (const [pr, tipo] of [[P.m, 0], [P.mt, 1], [P.i, 2]]) { let messo = false; for (const z of vis) { if (!z.v || z.q.m.sk || z.q.m.fo) continue; const o = z.q.o || {}, t = z.q.m.q ? 2 : o.al !== undefined && o.al < .99 ? 1 : 0; if (t !== tipo) continue; if (!messo) { g.useProgram(pr.p); g.uniformMatrix4fv(pr.U.uVP, false, VP); uni(pr.U, S, L, cam); if (pr.U.uMa) { g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, S.mappa ? S.mappa.t : bianca); g.uniform1i(pr.U.uMa, 3); g.activeTexture(g.TEXTURE0); } messo = true; } const U = pr.U, ma = S.mappa; if (U.uMaS) { if (ma && !z.q.T && !z.q.m.q) { g.uniform4fv(U.uMaR, ma.r); g.uniform4fv(U.uMaS, ma.s); } else g.uniform4f(U.uMaS, 0, 0, 0, 0); } g.uniform1f(U.uTS, o.ts || S.terra || .22); g.uniform1f(U.uEm, o.em || 0); g.uniform3fv(U.uEmC, o.emC || [1, 1, 1]); g.uniform1f(U.uVic, o.noOmbra || cam.piatta ? 0 : 1); if (U.uAl) g.uniform1f(U.uAl, o.al === undefined ? 1 : o.al); g.bindVertexArray(z.q.m.v); if (tipo === 2) g.drawElementsInstanced(g.TRIANGLES, z.q.m.n, z.q.m.t, 0, z.q.m.q); else { g.uniformMatrix4fv(U.uM, false, z.T); g.uniform1f(U.uOgg, z.q.T ? 1 : 0); g.uniform4fv(U.uTinta, o.tinta || [1, 1, 1, 1]); if (U.uOnda) g.uniform3fv(U.uOnda, o.onda || [0, 0, 0]); if (o.due) g.disable(g.CULL_FACE); g.drawElements(g.TRIANGLES, z.q.m.n, z.q.m.t, 0); if (o.due) g.enable(g.CULL_FACE); } conta.dis++; conta.tri += z.q.m.n / 3 * (z.q.m.q || 1); } }
  // Le foglie, con i bordi ammorbiditi dai campioni dello schermo.
  if (foglie9 && vis.some(z => z.v && z.q.m.fo)) { const U = P.fo.U; g.useProgram(P.fo.p); g.uniformMatrix4fv(U.uVP, false, VP); uni(U, S, L, cam); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, foglie9); g.uniform1i(U.uFo, 0); g.uniform1f(U.uVic, cam.piatta ? 0 : 1); if (U.uPie) { const q = new Float32Array(12); (S.piedi || []).slice(0, 3).forEach((p, i) => q.set([p[0], p[1], p[2], 1], i * 4)); g.uniform4fv(U.uPie, q); } g.disable(g.CULL_FACE); if (tele.ms) g.enable(g.SAMPLE_ALPHA_TO_COVERAGE); const LO = (S.erbaFin || [30, 44, 62][qual]) * (cam.piatta ? 9 : 1); for (const z of vis) { if (!z.v || !z.q.m.fo) continue; const bassa = z.q.o && z.q.o.noOmbra, m = z.q.m; if (bassa && hyp(m.c[0] - cam.o[0], m.c[1] - cam.o[1], m.c[2] - cam.o[2]) - m.r > LO) continue; g.uniform4f(U.uLon, cam.o[0], cam.o[1], cam.o[2], bassa ? LO : 0); g.bindVertexArray(z.q.m.v); g.drawElementsInstanced(g.TRIANGLES, z.q.m.n, z.q.m.t, 0, z.q.m.q); conta.dis++; conta.tri += z.q.m.n / 3 * z.q.m.q; } g.disable(g.SAMPLE_ALPHA_TO_COVERAGE); g.enable(g.CULL_FACE); }
  if (AV9.figure) AV9.figure(vis, VP, S, L, cam);
  if (S.acque) for (const a of S.acque) { if (!dentro(F, M.punto(a.T, a.m.c), a.m.r)) continue; const U = P.a.U; g.useProgram(P.a.p); g.uniformMatrix4fv(U.uVP, false, VP); g.uniformMatrix4fv(U.uM, false, a.T); uni(U, S, L, cam); g.uniform4f(U.uO, a.onda === undefined ? .06 : a.onda, a.lava ? 1 : 0, a.fitta || .35, a.corre || 1); g.uniform3fv(U.uA, lin(colore(a.c1 || '#184858'))); g.uniform3fv(U.uB, lin(colore(a.c2 || '#48a8a0'))); g.uniform3fv(U.uSch, lin(colore(a.sch || '#ffffff'))); { const C = S.cielo; g.activeTexture(g.TEXTURE4); g.bindTexture(g.TEXTURE_2D, cieli[C.k] || bianca); g.uniform1i(U.uCie, 4); g.uniform4f(U.uK, C.volte || 4, C.y0 === undefined ? -.12 : C.y0, C.alto || .85, C.giro || 0); g.uniform3fv(U.uTop, C.su); g.uniform3fv(U.uBot, C.giu); g.activeTexture(g.TEXTURE0); } g.bindVertexArray(a.m.v); g.disable(g.CULL_FACE); g.drawElements(g.TRIANGLES, a.m.n, a.m.t, 0); g.enable(g.CULL_FACE); }
  { const U = P.c.U, C = S.cielo, VC = (cam.fov || 1) < .5 ? M.per(M.prosp(.62, asp, .12, 400), V) : VP; g.useProgram(P.c.p); g.bindTexture(g.TEXTURE_2D, cieli[C.k] || bianca); g.uniform1i(U.uC, 0); g.uniformMatrix4fv(U.uI, false, M.inv(VC)); g.uniform3fv(U.uTop, C.su); g.uniform3fv(U.uBot, C.giu); g.uniform3fv(U.uSole, S.sole.d); g.uniform3fv(U.uSoleC, C.disco === 0 ? [0, 0, 0] : S.sole.c); g.uniform4f(U.uK, C.volte || 4, C.y0 === undefined ? -.12 : C.y0, C.alto || .85, C.giro || 0); g.bindVertexArray(quad); g.depthMask(false); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
  if (AV9.aria) { AV9.aria(S, cam, R, VP, L); g.enable(g.SCISSOR_TEST); g.depthMask(false); }
  if (polvere.length) { const n = polvere.length; for (let i = 0; i < n; i++) { const p = polvere[i], k = p.t / p.d, a = p.a * min(1, k * 8) * (1 - k * k); pd.set([p.x, p.y, p.z, lerp(p.s, p.s2, k), p.c[0] * p.c[0], p.c[1] * p.c[1], p.c[2] * p.c[2], a, p.k, p.r, p.add, 0], i * 12); } g.bindBuffer(g.ARRAY_BUFFER, pb); g.bufferSubData(g.ARRAY_BUFFER, 0, pd.subarray(0, n * 12)); const U = P.p.U; g.useProgram(P.p.p); g.uniformMatrix4fv(U.uVP, false, VP); g.uniform3f(U.uDx, V[0], V[4], V[8]); g.uniform3f(U.uSu3, V[1], V[5], V[9]); if (U.uS) { g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, AV9.scintille || bianca); g.uniform1i(U.uS, 0); } g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.disable(g.CULL_FACE); g.bindVertexArray(pv); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, n); g.enable(g.CULL_FACE); g.disable(g.BLEND); }
  if (AV9.scie) AV9.scie(VP, cam);
  g.depthMask(true); g.disable(g.SCISSOR_TEST);
}
// Dopo la scena: bagliori, colori, bordo scuro. occhio: 0 tutto, 1 rosso (sinistro), 2 azzurro (destro).
export function sviluppa(S, occhio = 0) {
  const g = gl, w = LL, h = AA; g.disable(g.DEPTH_TEST); g.disable(g.CULL_FACE); if (tele.ms) { g.bindFramebuffer(g.READ_FRAMEBUFFER, tele.ms.f); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, tele.c.f); g.blitFramebuffer(0, 0, w, h, 0, 0, w, h, g.COLOR_BUFFER_BIT, g.NEAREST); } if (AV9.dopo) AV9.dopo(S); g.bindVertexArray(quad); g.activeTexture(g.TEXTURE0);
  let da = tele.c; for (let i = 0; i < tele.b.length; i++) { const b = tele.b[i]; g.bindFramebuffer(g.FRAMEBUFFER, b.f); g.viewport(0, 0, b.w, b.h); g.useProgram(P.giu.p); g.bindTexture(g.TEXTURE_2D, da.t); g.uniform1i(P.giu.U.uA, 0); g.uniform4f(P.giu.U.uK, .5 / b.w, .5 / b.h, i ? 0 : S.soglia || 1.05, 0); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); da = b; }
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); for (let i = tele.b.length - 1; i > 0; i--) { const b = tele.b[i - 1], a = tele.b[i]; g.bindFramebuffer(g.FRAMEBUFFER, b.f); g.viewport(0, 0, b.w, b.h); g.useProgram(P.su.p); g.bindTexture(g.TEXTURE_2D, a.t); g.uniform1i(P.su.U.uA, 0); g.uniform4f(P.su.U.uK, .5 / a.w, .5 / a.h, .82, 0); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); } g.disable(g.BLEND);
  g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, cv.width, cv.height); if (occhio === 1) g.colorMask(true, false, false, true); else if (occhio === 2) g.colorMask(false, true, true, true); const U = P.f.U, e = S.effetti || {}; g.useProgram(P.f.p); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, tele.b[0].t); g.uniform1i(U.uB, 1); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tele.c.t); g.uniform1i(U.uA, 0); g.uniform4f(U.uK, S.bagliore === undefined ? .55 : S.bagliore, S.espo || 1, S.sat === undefined ? 1.12 : S.sat, S.vigna === undefined ? .75 : S.vigna); g.uniform4f(U.uG, S.contrasto === undefined ? .35 : S.contrasto, occhio, e.buio || 0, 0); g.uniform4f(U.uE, e.quadri || 0, e.livelli || 0, e.sfasa || 0, 0); g.uniform3fv(U.uTi, S.velo || [1, 1, 1]); g.uniform1f(U.uT, S.t % 10); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.colorMask(true, true, true, true);
}
export const cornice = () => [LL, AA];
