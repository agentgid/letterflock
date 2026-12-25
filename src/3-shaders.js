  /* ------------------------------------------------------------------ shaders */
  var COMMON = `
const float PI=3.14159265,TAU=6.2831853;
uniform vec2 V;uniform float t,U,F;uniform vec2 O;
uniform vec4 T1;uniform vec4 T2;uniform vec4 box;uniform float dark;
float e3(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
float e5(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float reach(vec2 p){vec2 m=max(O,V-O);return length(p-O)/length(m);}
// how much night has fallen at a point of the page: spreads from the origin, leaves the same way
float night(vec2 p){float d=reach(p);
  return e3((t-T1.x*.4-d*1.15)/1.25)*(1.-e3((t-T2.x-.35-d*1.0)/1.7));}
`;
  var ENV = `
uniform float sweep;
vec3 env(vec3 r){
  float up=-r.y;
  vec3 e=mix(vec3(.015,.02,.07),vec3(.10,.13,.42),smoothstep(-.9,1.,up));
  e+=vec3(1.45,.80,.42)*exp(-pow((up+.12)*3.2,2.))*.62;
  float a=r.x*cos(sweep)+r.z*sin(sweep)*.35;
  e+=vec3(3.6,3.1,2.5)*smoothstep(.10,.0,abs(a-.42+up*.30)-.10)*smoothstep(-.35,.35,up);
  e+=vec3(1.2,1.5,2.6)*smoothstep(.07,.0,abs(a+.55+up*.22)-.05)*.8;
  e+=vec3(4.,3.5,2.8)*pow(max(dot(r,normalize(vec3(.35,-.65,.66))),0.),24.);
  return e;}
vec3 tone(vec3 c){return 1.-exp(-c*1.25);}
`;
  // light that is too strong keeps its colour and only its heart goes white
  var GLOW = `
vec3 soft(vec3 c){float L=max(max(c.r,c.g),max(c.b,1e-4));c*=(1.-exp(-L*1.15))/L;return mix(c,vec3(max(max(c.r,c.g),c.b))*vec3(1.,.96,.88),smoothstep(1.2,9.,L)*.75);}
`;
  var VS = `#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec2 q;
layout(location=1) in vec4 aHome;layout(location=2) in vec4 aUv;layout(location=3) in vec4 aSeat;
layout(location=4) in vec4 aCol;layout(location=5) in vec4 aMisc;
layout(location=6) in vec4 aTgt;layout(location=7) in vec4 aTgt2;
uniform vec2 atl;uniform float pass,gpx,gain;uniform vec4 mouse;
out vec2 uv;out vec3 nrm;out vec4 col;flat out vec4 st;out vec2 loc;
${COMMON}
${ENV}
vec3 fire(float h){return h<.3?vec3(1.,.55,.14):h<.52?vec3(1.,.16,.30):h<.72?vec3(.14,.50,1.):h<.86?vec3(.25,.95,.50):vec3(.62,.28,1.);}
float h1(float n){return fract(sin(n)*43758.5453);}
// the flock is a few soft sheets folding in 3D: where they fold, letters pile up, like in a real murmuration
vec3 flock(vec4 s,float T){
  float k=s.w<.38?1.:0.;T+=k*2.3;
  float r=sqrt(s.x),a=s.y*TAU+T*(.62-.4*r);
  vec3 p=vec3(r*cos(a)*1.3,r*sin(a)*.8,s.z*.10);
  p.z+=.46*sin(p.x*2.2+T*1.05)+.22*sin(p.y*3.3-T*.8);
  p.x+=.34*sin(p.z*2.4+p.y*1.8+T*.7);
  p.y+=.30*sin(p.x*2.5-T*.95+p.z*1.5);
  p.xz=rot(T*.46+k*1.3)*p.xz;p.yz=rot(.95*sin(T*.41+.8))*p.yz;
  p.y+=.15*sin(p.x*3.3+T*1.5);p.x+=.10*sin(p.y*5.1-T*1.2);
  float R=min(V.y,V.x*.8);
  vec3 c=vec3(.21*sin(T*.72+.3)+.05*sin(T*1.9),.10*sin(T*1.03+.9),.12*sin(T*.6));
  return vec3(V.x*(.5+c.x),V.y*(.49+c.y),R*c.z)+p*R*vec3(.46,.38,.46);}
// letters that are not part of the message become a band of the page's own text that turns around it
vec3 ring(vec4 g,float T,float da){
  float u=g.x+T*(.30+.035*g.w)+da,a=u+.117*sin(2.*u),X=max(box.z*1.10+30.*U,V.x*.36);
  return vec3(box.x+cos(a)*X,box.y+38.*U+sin(a)*(box.w*.95+38.*U)+(g.y+sin(a*2.-T*.9)*.45)*21.*U,sin(a)*X*.62);}
vec3 pos(float T,out vec4 w){
  float rn=aSeat.w,rm=aMisc.w,isT=aMisc.y;
  vec3 h=vec3(aHome.xy,0.);
  float d=reach(aHome.xy);
  float s1=e5((T-T1.x-d*1.15-rm*.22)/1.55);
  vec3 p=mix(h,flock(aSeat,T),s1);
  float arc=sin(PI*s1);p.z+=arc*(90.+230.*rm)*U;p.y-=arc*70.*U;
  float s2,s3=0.,s4;
  if(isT>.5){
    s2=e5((T-T1.y-aTgt2.x*1.55-rm*.35)/1.5);
    vec3 g=vec3(aTgt.xy,0.),c=g+vec3(210.+120.*rm,-150.-160.*rn,330.*(rn-.2))*U;
    p=mix(mix(p,c,s2),mix(c,g,s2),s2);
    float tb=max(0.,T-T1.w-aTgt2.w);
    p.xy=mix(p.xy,aTgt2.yz,.10*e3((T-T1.w-aTgt2.w+.3)/.3)*step(tb,0.));if(tb>0.)p.xy=mix(p.xy,aTgt2.yz,.10*exp(-tb*9.));
    // each character of the message goes off as a firework
    float u1=h1(aSeat.x*91.7+aSeat.y*37.)*2.-1.,u2=h1(aSeat.y*71.3+rn*13.)*TAU;
    vec3 dir=vec3(sqrt(1.-u1*u1)*vec2(cos(u2),sin(u2)),u1*.8);
    dir.xy+=normalize(aTgt.xy-aTgt2.yz+.001)*.25;
    float sp=(rn<.72?470.+70.*rm:150.+260.*rm)*(.8+.45*h1(aTgt2.w*31.7))*U,kd=2.3;
    p+=dir*sp*(1.-exp(-kd*tb))/kd+vec3(0.,52.*U*tb*tb,0.);
    s3=e3(tb/.12);
    s4=e5((T-T2.x-aTgt2.w*.5-rm*.55-d*.35)/1.75);
  }else{
    s2=e5((T-T1.y-rm*.9)/2.1);
    p=mix(p,ring(aTgt,T,0.),s2);
    float tb=max(0.,T-T1.w-.1);
    vec2 o=p.xy-box.xy;p.xy+=normalize(o+.001)*(1.-exp(-1.6*tb))*150.*U;p.y+=sin(aSeat.y*TAU*3.+T)*20.*U*e3(tb);
    s4=e5((T-T2.x+.15-rm*.75-d*.35)/1.7);
  }
  if(mouse.z>.001){vec2 m=p.xy-mouse.xy;float l=length(m)+.01,f=mouse.z*exp(-l*l/(9000.*U*U))*(1.-s4)*s1;p.xy+=m/l*f*70.*U;p.z+=f*120.*U;}
  p=mix(p,h,s4);p.z+=sin(PI*s4)*(60.+160.*rn)*U;
  w=vec4(s1,s2,s3,s4);
  p.z=min(p.z,F*.62);
  return p;}
void main(){
  vec4 w,w2;vec3 p=pos(t,w),v=(pos(t+.008,w2)-pos(t-.008,w2))/.016;
  float isT=aMisc.y,ph=aSeat.w*TAU*7.,rm=aMisc.w;
  float spd=length(v);vec3 f=v/max(spd,1.);
  float wH=(1.-w.x)+w.w*4.*w.w,wT=isT*w.y*(1.-w.z)*(1.-w.w),wF=w.x*(1.-wT)*(1.-w.w);
  // flight: the top of the letter is its head, the halves are its wings
  float band=sin(aSeat.y*TAU*2.+aSeat.x*7.-t*3.4);
  vec3 n0=normalize(vec3(.75*sin(ph+t*1.3)*.6+.7*band,.55*cos(ph*1.7+t*1.1),.85));
  vec3 Yf=-f,Xf=normalize(cross(Yf,n0)+vec3(1e-4,0.,0.)),Nf=cross(Xf,Yf);
  // in the message: a sequin that shimmers in the wind
  float ca=cos(aTgt.w),sa=sin(aTgt.w);
  float wx=.20*sin(ph)+.30*sin(aTgt.x*.012/U+aTgt.y*.007/U-t*2.1),wy=.18*cos(ph*1.3)+.22*cos(aTgt.x*.009/U-aTgt.y*.013/U+t*1.6);
  vec3 Nt=normalize(vec3(wx,wy,1.)),Xt=normalize(vec3(ca,sa,0.)-Nt*dot(vec3(ca,sa,0.),Nt)),Yt=cross(Nt,Xt);
  vec3 X=normalize(vec3(1.,0.,0.)*wH+Xf*wF+Xt*wT),Y=vec3(0.,1.,0.)*wH+Yf*wF+Yt*wT;
  Y=normalize(Y-X*dot(X,Y));vec3 N=cross(X,Y);
  if(isT<.5){float wR=w.y*(1.-w.w)*(1.-e3((t-T1.w-.1)/.5));
    vec3 r0=ring(aTgt,t,0.),r1=ring(aTgt,t,-.01);float ra=atan((r0.z)/(.62),(r0.x-box.x));
    vec3 Xr=normalize(r1-r0),Nr=vec3(cos(ra),-.22,sin(ra));Nr=normalize(Nr-Xr*dot(Nr,Xr));vec3 Yr=cross(Nr,Xr);
    wT=wR;wF*=1.-wR;
    X=normalize(X*(1.-wR)+Xr*wR);Y=Y*(1.-wR)+Yr*wR;}
  Y=normalize(Y-X*dot(X,Y));N=cross(X,Y);
  // size
  float hh=aHome.w*.62,fl=mix(1.,(10.5+3.*rm)*U/max(hh*.62,1.)*pow(hh/14.,.35),.9);
  float s=1.*wH+fl*wF+aTgt.z*wT;s/=(wH+wF+wT);
  float gl=.5+.5*sin(t*.9+ph);
  float ang=wF*(.18+(.75*gl+.12)*sin(t*(15.+7.*rm)+ph));
  vec2 lq=q*vec2(aHome.z,aHome.w)*.5*s;
  vec3 P=p+X*lq.x*cos(ang)+Y*lq.y+N*abs(lq.x)*sin(ang);
  float lit=night(p.xy)*clamp(wF+wT+w.z*(1.-w.w),0.,1.)*(1.-e3((w.w-.45)/.5));
  nrm=normalize(N*cos(ang)-X*sign(q.x)*sin(ang));
  uv=(aUv.xy+(q*.5+.5)*(aUv.zw-aUv.xy))/atl;
  float dup=aMisc.x,fade=mix(1.,e3((w.x-.30)/.45)*(1.-e3((w.w-.25)/.4)),dup);
  // far letters sink into the dusk
  float depth=clamp(1.+min(P.z,0.)/(1100.*U),.25,1.);
  float tb0=max(0.,t-T1.w-aTgt2.w),hq0=h1(aTgt2.w*77.7);
  vec3 hu=fire(hq0);
  col=vec4(mix(aCol.rgb,hu*1.2,isT*w.z*(1.-w.w)*.7*e3(tb0*2.))*depth,lit);
  float burn=w.z*(1.-w.w)*isT;
  st=vec4(fade,wT*isT,burn,(1.-isT)*w.y*(1.-w.w)*step(p.z,0.));
  float W=(F-P.z)/F;
  if(pass>.5){
    // light pass: a soft streak along the way the letter moved
    float W0=(F-p.z)/F;vec2 c=(p.xy-V*.5)/W0+V*.5;
    vec2 vs=v.xy/W0;float L=length(vs);vec2 dv=L>1.?vs/L:vec2(1.,0.);
    float r=max(2.2*gpx,(isT*wT>.5?3.2:4.2)*U/W0),len=r+min(L*(.012+.03*burn),46.*U);
    vec2 o=dv*q.x*len+vec2(-dv.y,dv.x)*q.y*r;
    loc=q;c+=o;
    vec3 nn=normalize(N);vec3 e=env(reflect(vec3(0.,0.,-1.),nn));
    float tw=burn>0.?.55+.9*pow(.5+.5*sin(t*31.+ph*3.),3.):1.;
    float tb=max(0.,t-T1.w-aTgt2.w),hq=h1(aTgt2.w*77.7);
    vec3 hue=fire(hq);
    vec3 k=aCol.rgb*max(e-.7,0.)*mix(.55,mix(.13,.24,isT),wT)+mix(vec3(1.,.85,.6),hue,e3(tb*2.2))*burn*tw*1.5*e3(tb*2.6+.08)*exp(-tb*1.2);
    k*=gain;
    col=vec4(k*fade*lit*lit*depth*(1.-e3((t-T2.x-.1)/.9))*(4.2*U/W0)/r,1.);
    gl_Position=vec4((c/V*2.-1.)*vec2(1.,-1.),0.,1.);
  }else{
    vec2 c=(P.xy-V*.5)+V*.5*W;
    gl_Position=vec4((c/V*2.-W)*vec2(1.,-1.),0.,W);
    loc=q;
  }
}`;
  var FS = `#version 300 es
precision highp float;
in vec2 uv;in vec3 nrm;in vec4 col;flat in vec4 st;in vec2 loc;out vec4 o;
uniform sampler2D tex,sdf;uniform vec4 rect;uniform vec2 V;uniform float on,res;
${ENV}
void main(){
  vec4 c=texture(tex,uv);
  float a=c.a,lit=col.a;
  vec3 n=normalize(nrm);if(n.z<0.)n=-n;
  vec3 e=env(reflect(vec3(0.,0.,-1.),n));
  vec3 k=col.rgb*(e*1.05+.16)+col.rgb*st.z*1.6+pow(max(n.z,0.),40.)*0.;
  k=tone(k);
  float b=mix(a,smoothstep(.04,.55,a),max(st.y,lit*.6));
  o=mix(c,vec4(k*b,b),lit)*st.x;
  if(st.w>0.&&on>0.){vec2 s=vec2(gl_FragCoord.x,V.y*res-gl_FragCoord.y)/res,q=(s-rect.xy)/rect.zw;
    if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)o*=1.-st.w*on*smoothstep(-5.,0.,texture(sdf,q).r);}
}`;
  var FSG = `#version 300 es
precision highp float;
in vec4 col;in vec2 loc;out vec4 o;
void main(){float d=max(0.,1.-dot(loc,loc));o=vec4(col.rgb*d*d,1.);}`;
  var VQ = `#version 300 es
precision highp float;layout(location=0) in vec2 q;out vec2 p;void main(){p=q*.5+.5;gl_Position=vec4(q,0.,1.);}`;
  // previous light fades and drifts, so sparks leave soft tails
  var FFADE = `#version 300 es
precision highp float;in vec2 p;out vec4 o;uniform sampler2D tex;uniform float k;
void main(){o=vec4(max(texture(tex,p).rgb*k-.0004,0.),1.);}`;
  var FBLUR = `#version 300 es
precision highp float;in vec2 p;out vec4 o;uniform sampler2D tex;uniform vec2 d;
void main(){vec3 c=texture(tex,p).rgb*.2270270;
c+=(texture(tex,p+d*1.3846).rgb+texture(tex,p-d*1.3846).rgb)*.3162162;
c+=(texture(tex,p+d*3.2308).rgb+texture(tex,p-d*3.2308).rgb)*.0702703;o=vec4(c,1.);}`;
  var FSKY = `#version 300 es
precision highp float;in vec2 p;out vec4 o;
uniform sampler2D b0,b1,b2,b3;uniform float veil,front;
${COMMON}
${GLOW}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 s=vec2(p.x,1.-p.y)*V;
  vec3 g=texture(b0,p).rgb*.62+texture(b1,p).rgb*.5+texture(b2,p).rgb*.42+texture(b3,p).rgb*.42;
  float n=(hash(gl_FragCoord.xy+fract(t)*61.)-.5)/255.;
  if(front>.5){o=vec4(soft(g*.42)*.62+n*step(.002,g.r+g.g+g.b),0.);return;}
  float a=night(s)*veil,y=p.y;
  vec3 k=mix(vec3(.030,.034,.115),vec3(.012,.020,.070),smoothstep(0.,.5,y));
  k=mix(k,vec3(.004,.007,.026),smoothstep(.4,1.1,y));
  float w=1.-e3(length((s-box.xy)/vec2(V.x*.7,V.y*.75)));
  k+=vec3(.020,.022,.075)*w;
  k+=vec3(.05,.022,.075)*exp(-y*4.5);
  k+=soft(g*.8);
  // day turns to night through a sunset, and back through a dawn
  float e=a/max(veil,.01);
  vec3 dusk=mix(vec3(1.,.66,.36),vec3(.93,.34,.38),smoothstep(.08,.42,e));dusk=mix(dusk,vec3(.30,.15,.46),smoothstep(.36,.78,e));
  k=mix(dusk,k,smoothstep(.55,.99,e));
  o=vec4((k+n*2.)*a,a);
}`;
  var FTXT = `#version 300 es
precision highp float;in vec2 p;out vec4 o;
uniform sampler2D sdf;uniform vec4 rect;uniform vec2 px;uniform float show;
${COMMON}
${ENV}
void main(){
  vec2 s=vec2(p.x,1.-p.y)*V,q=(s-rect.xy)/rect.zw;
  if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)discard;
  vec4 m=texture(sdf,q);float d=m.r;
  float w=max(fwidth(d),.35);
  float a=smoothstep(-w,w,d);
  if(a<.004)discard;
  vec2 g=vec2(texture(sdf,q+vec2(px.x*1.5,0.)).r-texture(sdf,q-vec2(px.x*1.5,0.)).r,texture(sdf,q+vec2(0.,px.y*1.5)).r-texture(sdf,q-vec2(0.,px.y*1.5)).r)/3.;
  float bw=9.*U,b=clamp(d/bw,0.,1.);
  float sl=(1.-b)*(1.-b)*1.5+.12;
  vec3 n=normalize(vec3(-g*sl+.05*vec2(sin(s.x*.011/U+s.y*.02/U-t*1.3),cos(s.x*.013/U-t)),1.));
  vec3 e=env(reflect(vec3(0.,0.,-1.),n));
  vec3 k=mix(vec3(1.,.74,.36)*(e*.95+.06),vec3(.92,.58,.24)*(e*.46+.035),smoothstep(1.4*U,4.*U,d));
  k+=vec3(1.,.8,.5)*exp(-abs(d-1.*U)*1.3/U)*.30;
  float on=e3((t-T1.y-1.15-m.g*1.55)/1.1)*(1.-e3((t-T1.w-m.b*T2.w+.05)/.14));
  a*=on*show;
  o=vec4(tone(k)*a,a);
}`;
