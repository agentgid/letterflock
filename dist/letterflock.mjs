/*! letterflock v1.0.0 · MIT License
 *  The letters of your page take off like a flock of starlings,
 *  write your message in gold, and fly back home.
 *  Lettering: renamed subsets of open fonts, SIL Open Font License 1.1 (fonts/OFL.txt).
 */
const factory = function (w) {
  'use strict';

  var VERSION = '1.0.0';
  var d = w && w.document;
  var currentScript = d && d.currentScript;        // captured while this file executes
  var HL = 'letterflock-hide';
  var HOME = 'https://github.com/agentgid/letterflock';
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, INPUT: 1, SELECT: 1, OPTION: 1, TEMPLATE: 1,
    IFRAME: 1, CANVAS: 1, VIDEO: 1, AUDIO: 1, svg: 1, SVG: 1, MATH: 1, math: 1, OBJECT: 1, EMBED: 1 };

  /* ------------------------------------------------------------------ helpers */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function smooth(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function parseColor(c) {
    var m = /rgba?\(([^)]+)\)/.exec(c || '');
    if (!m) return null;
    var p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  /* ------------------------------------------------------------------ languages */
  var HELLO = {
    en: 'Happy New Year', zh: '\u65b0\u5e74\u5feb\u4e50', 'zh-hant': '\u65b0\u5e74\u5feb\u6a02', es: 'Feliz A\u00f1o Nuevo',
    hi: '\u0928\u092f\u093e \u0938\u093e\u0932 \u092e\u0941\u092c\u093e\u0930\u0915', ar: '\u0643\u0644 \u0639\u0627\u0645 \u0648\u0623\u0646\u062a\u0645 \u0628\u062e\u064a\u0631',
    pt: 'Feliz Ano Novo', fr: 'Bonne ann\u00e9e', de: 'Frohes neues Jahr', ja: '\u3042\u3051\u307e\u3057\u3066\u304a\u3081\u3067\u3068\u3046',
    ru: '\u0421 \u041d\u043e\u0432\u044b\u043c \u0433\u043e\u0434\u043e\u043c', uk: '\u0417 \u041d\u043e\u0432\u0438\u043c \u0440\u043e\u043a\u043e\u043c'
  };
  // 'pt-BR' -> 'pt', 'zh-TW' -> 'zh-hant', anything without a greeting -> ''
  function known(tag) {
    tag = String(tag || '').toLowerCase().replace(/_/g, '-');
    if (/^zh\b.*(hant|tw|hk|mo)\b/.test(tag)) return 'zh-hant';
    tag = tag.split('-')[0];
    return HELLO[tag] ? tag : '';
  }
  // a code ('ja'), 'visitor' (each visitor's own language), or nothing: the language of the page
  function pickLang(lang) {
    var list = [], nav = w && w.navigator || {}, own = nav.languages && nav.languages.length ? nav.languages : [nav.language];
    if (lang && lang !== 'visitor') list = [lang];
    else if (!lang && d && d.documentElement.lang) list = [d.documentElement.lang];
    else list = own;
    for (var i = 0; i < list.length; i++) { var k = known(list[i]); if (k) return k; }
    return 'en';
  }
  function defaultText(now, lang) {
    now = now || new Date();
    var y = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
    return HELLO[pickLang(lang)] + '|' + y;
  }

  /* ------------------------------------------------------------------ page reading */
  // on tall screens a long line is split when that makes the letters clearly bigger
  var WIDE = /[\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/;
  function cut(s, lang) {                      // the best place to split: the space, or the word border, nearest to the middle
    var mid = s.length / 2, at = -1, ends = [], k;
    for (k = 3; k < s.length - 3; k++) if (s[k] === ' ') ends.push(k);      // short words stay with their neighbour
    if (!ends.length && s.length > 3 && WIDE.test(s)) {
      if (w.Intl && Intl.Segmenter) Array.from(new Intl.Segmenter(lang, { granularity: 'word' }).segment(s)).forEach(function (p) { if (p.index) ends.push(p.index); });
      if (!ends.length) ends.push(Math.round(mid));
    }
    ends.forEach(function (e) { if (at < 0 || Math.abs(e - mid) < Math.abs(at - mid)) at = e; });
    return at;
  }
  function wrapForScreen(lines, vw, vh, lang) {
    function long(l) { for (var n = 0, i = 0; i < l.length; i++) n += WIDE.test(l[i]) ? 1.5 : 1; return n; }
    function size(ls) {
      return Math.min(vw * 0.84 / (Math.max.apply(null, ls.map(long)) * 0.7), vh * 0.46 / (ls.length * 1.08));
    }
    var cur = lines.slice();
    for (var guard = 0; guard < 3; guard++) {
      var bi = -1, bl = 0;
      cur.forEach(function (l, i) { if (long(l) > bl && cut(l, lang) > 0) { bl = long(l); bi = i; } });
      if (bi < 0) break;
      var l = cur[bi], at = cut(l, lang);
      var next = cur.slice(0, bi).concat([l.slice(0, at).trim(), l.slice(at).trim()], cur.slice(bi + 1));
      if (size(next) > size(cur) * 1.3) cur = next; else break;
    }
    return cur;
  }

  // Arabic and Indic letters change shape next to each other, so there a whole word is one "letter"
  var JOINED = /^[\u0600-\u074f\u0750-\u077f\u08a0-\u0dff\u200c\u200d\ufb50-\ufdff\ufe70-\ufefc]+/;
  var MARK = /[\u0300-\u036f\u0483-\u0489\u0591-\u05c7\u0e31-\u1fff\u200d\u20d0-\u20ff\u3099\u309a\ufe00-\ufe0f\ud83c]/;
  // a letter and everything that sits on it: accents, vowel signs, emoji sequences
  var CLUSTER = /^(?:[\u{1f1e6}-\u{1f1ff}]{2}|[\s\S](?:[\p{M}\ufe0f\u{1f3fb}-\u{1f3ff}]|\u200d[\s\S])*)/u;
  var measureCtx = null;
  function* harvestGen(rootEl, opt) {
    var vw = w.innerWidth, vh = w.innerHeight;
    var styleCache = new Map();
    var letters = [];
    var range = d.createRange();
    var node, scanned = 0, shadows = [];
    // text nodes in page order, including open shadow roots (web components)
    var texts = [];
    (function walk(r) {
      var tw = d.createTreeWalker(r, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null), n;
      while ((n = tw.nextNode())) {
        if (n.nodeType === 3) texts.push(n);
        else if (n.shadowRoot && texts.length < 60000) { shadows.push(n.shadowRoot); walk(n.shadowRoot); }
      }
    })(rootEl);
    var ti = 0;

    function styleOf(el) {
      var s = styleCache.get(el);
      if (s !== undefined) return s;
      var ok = true, cs = getComputedStyle(el);
      for (var p = el; p && p !== d.documentElement; p = p.parentElement || (p.getRootNode && p.getRootNode().host) || null) {
        if (SKIP_TAGS[p.tagName] || p.isContentEditable || (p.hasAttribute && p.hasAttribute('data-letterflock-ignore'))) { ok = false; break; }
      }
      if (ok && (cs.visibility !== 'visible' || parseFloat(cs.opacity) === 0 || cs.writingMode !== 'horizontal-tb')) ok = false;
      var color = parseColor(cs.webkitTextFillColor && cs.webkitTextFillColor !== cs.color ? cs.webkitTextFillColor : cs.color);
      if (!color || color.a < 0.35) ok = false;
      var size = parseFloat(cs.fontSize);
      if (!(size >= 7)) ok = false;
      if (ok && cs.backgroundClip === 'text') ok = false;
      s = ok ? {
        size: size,
        font: [cs.fontStyle, cs.fontVariant === 'small-caps' ? 'small-caps' : '', cs.fontWeight, size + 'px', cs.fontFamily].join(' ').replace(/\s+/g, ' ').trim(),
        family: cs.fontFamily, weight: cs.fontWeight, style: cs.fontStyle,
        color: 'rgba(' + color.r + ',' + color.g + ',' + color.b + ',' + color.a + ')', rgb: color,
        transform: cs.textTransform
      } : null;
      styleCache.set(el, s);
      return s;
    }

    // the visible box of an element: ancestors with overflow or clip cut it (screen-reader-only text, ellipsis)
    var clipCache = new Map();
    function parentOf(e) { return e.parentElement || (e.getRootNode && e.getRootNode().host) || null; }
    function clipOf(el) {
      if (!el || el === d.documentElement || el === d.body) return null;
      if (clipCache.has(el)) return clipCache.get(el);
      var cs = getComputedStyle(el), own = null;
      var cuts = cs.overflowX !== 'visible' || cs.overflowY !== 'visible' || (cs.clip && cs.clip !== 'auto') || (cs.clipPath && cs.clipPath !== 'none');
      if (cuts) { var r = el.getBoundingClientRect(); own = { l: r.left, t: r.top, r: r.right, b: r.bottom, e: 1e9 }; }
      // letters behind a "…" are not on the screen
      if (own && cs.textOverflow === 'ellipsis' && cs.direction !== 'rtl' && el.scrollWidth > el.clientWidth) {
        var m = measureCtx || (measureCtx = d.createElement('canvas').getContext('2d')); m.font = [cs.fontStyle, cs.fontWeight, cs.fontSize, cs.fontFamily].join(' ');
        own.e = r.left + el.clientLeft + el.clientWidth - parseFloat(cs.paddingRight) - m.measureText('\u2026').width + 0.5;
      }
      var up = cs.position === 'fixed' ? null : clipOf(parentOf(el));
      var res = own && up ? { l: Math.max(own.l, up.l), t: Math.max(own.t, up.t), r: Math.min(own.r, up.r), b: Math.min(own.b, up.b), e: Math.min(own.e, up.e) } : (own || up);
      clipCache.set(el, res);
      return res;
    }

    while ((node = texts[ti++])) {
      var text = node.data;
      if (!text || !/\S/.test(text)) continue;
      var el = node.parentElement || (node.parentNode && node.parentNode.host) || null;
      if (!el) continue;
      var st = styleOf(el);
      if (!st) continue;
      range.selectNodeContents(node);
      var nr = range.getBoundingClientRect();
      if (nr.width === 0 && nr.height === 0) continue;
      var inView = !(nr.bottom < 0 || nr.top > vh || nr.right < 0 || nr.left > vw);
      if (!inView) continue;
      var clip = clipOf(el);
      if (clip && (clip.r - clip.l < 2 || clip.b - clip.t < 2)) continue;
      var prevSpace = true;
      for (var i = 0; i < text.length; i++) {
        var code = text.charCodeAt(i), ch = text[i];
        if (/\s/.test(ch)) { prevSpace = true; continue; }
        if (code === 0x200b || code === 0x200e || code === 0x200f) continue;
        if (code >= 0x600 && code < 0xe00 || code >= 0xfb50 && code < 0xff00) { var jm = JOINED.exec(text.substr(i, 80)); if (jm) ch = jm[0]; }
        if (ch.length === 1 && (code >= 0xd800 && code < 0xe000 || MARK.test(text[i + 1]))) ch = CLUSTER.exec(text.substr(i, 24))[0];
        var len = ch.length;
        range.setStart(node, i); range.setEnd(node, i + len);
        var rects = range.getClientRects();
        var r = rects[0];
        var startSpace = prevSpace; prevSpace = false;
        i += len - 1;
        if (!r || r.width < 0.5 || r.height < 3 || len > 1 && rects.length > 1 && rects[rects.length - 1].top > r.bottom - 1) continue;
        if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
        if (clip) {
          var cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
          if (cx < clip.l || cx > clip.r || cy < clip.t || cy > clip.b || r.right > clip.e) continue;
        }
        var disp = ch;
        if (st.transform === 'uppercase') disp = ch.toUpperCase();
        else if (st.transform === 'lowercase') disp = ch.toLowerCase();
        else if (st.transform === 'capitalize' && startSpace) disp = ch.toUpperCase();
        letters.push({ node: node, off: i - len + 1, len: len, ch: ch, disp: disp, st: st,
          x: r.left, y: r.top, w: r.width, h: r.height });
        if (++scanned > opt.scanLimit) break;
        if (scanned % 400 === 0) yield;
      }
      if (scanned > opt.scanLimit) break;
    }
    return { letters: letters, shadows: shadows };
  }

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

  /* ------------------------------------------------------------------ the lettering */
  // Latin letters travel inside the script (fonts/lf-display.woff2, put here by the build). Every other script has
  // one small file in fonts/, fetched only when a message needs it. Without it the message uses the visitor's own fonts.
  var FONT = 'd09GMgABAAAAADscAA4AAAAAg2wAADrCAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGjobrnwcgggGYACDfBEICoG/HIGYIwE2AiQDhlQLgzIABCAFhBoHIBtMbQXsWA9uB1FASb6GKIKNA0iE8eQoyiZpo+L/Y3JjDK0Buv4LGwnq7ASBQxuBwxpQFBZsEq5cIm4i3hCrFnaT/jwdR9Rx4ODdGljl42Xfw0rwMola/d+dzvjrs6e5slE5c06N3ZILEdl9X90zu893H4YzCREUghGY9vD83HqjpDbGIoJVwMhtfwwWxajYRodioIh1xhmoWHlig9VoX8pVWnmKlVD192TvzP5/zw70jE48EIgETEOUqkiq6f/7A7bn/jTQJoXECiEwe5M6zRqrTAUOALhALFd95BFwGHP7d/xuQGwHUJGshwRUyFxaYyFVMpmsiehNzd79bDfE/ndt/0QRbzySlYJnHrWIyoZ4uxviowD+7Zk/XS7OQ+yLA0lNZOq0FAw7QeSB+HXJYEC9dvN9m8m2PhOutgbDnSM18QlDsiRcQk634uS9rc3v7C9i8TUkIS14cu4kHOrM/rB32BGnoePUNb8GTBAEJzIrYQXlr086eP5/7X91NhdtHPDm0SbURygaCqXNvPftvPO/p4P5xQczWx2P1LdIJt0TpbK6lkaJv0RiZv5tqus/nWWggMLgbKW3J6yXqQTDDiz9L+nf/bsTBqSTEitS4Gwlfmc5qODJcgBQSYHQcqAABBvB29th6+vUscPcYURel44dx75ONRG3FrmJdpqyEOBNdVu1DepzPUJEZMj5bl820XaP056SDRIkhEeQwb3nr8fYbCGfuQ0HStQBh2D8b4wASUpRiSC0gbeTdaSLChmmTSd/EsSMjGS+aR8mQJwilIKavO3ZADHmo6MJIPAAk2Wn0Z9tTSAcasPxxEYocTLldyBkEGJR+6Bw7ZiWHkpdnHzdDPq3kVIv7rZvU/LjgkgT1DR9oKOya6tCM7ZEEKkFnTohLMcEJ2XSlqzW+G3mZlcu5kOVndOLvbW4Fa9za7ZtB/fsvrnCghxX4Oq4Vt2Ym3erH9ZH/gk8Op636mw5e8758ytB5AVDsm2cBFFSZFIxCzIkKoWAL0SiSCKh7tNpjNhMMtUOEwfkEjn4f1Aq4KdSrkKyKlVSdRgvTbeJIJNNlm6qXmZ9lrNYb70SG21UaqtBZYYMKbfPPhUOOqTSUSdUO+ecekHsR7NNJMoegIsAERrcE9wAYwD2Q3AQ4DDAPXQwKGgVMCBAnOR3JhzQWZjbamEXkK++H/za/uTWokUAx3y0rVsFI+WU98rAg5g/jLzuCQREYa8ZNcxm2Sgc3bR7oMeJBkuXi4xK7vuh7/g5iV3q3yST5dnnmqiY0ep01abPiGQBKwoRtqkqTSbpl8TSDDjs8WylUtwDjgaOjTzfos+i71rhSdUvcIAGLVVhYBQvuaTLeRLm1KIfy4lZ8faLDL5t1beJdrn9yIEcR2pNuhJbr0a8Lzy4Lq2wkI1WDK0slmZ63GMCMBAEyTT7A9k/IFXct8Ro2phM6S0aydXlEbc39IPOuohWVj/oXnoQRz1/K0hJUK0MRsVCHriXY2pBWNwSawkUFI4cJd7RJATjRmaxrAIDy0HZbtOkLTqw40nsYC10n6Mr4qSFeWwTtpRO3UR1s163eIbUW8o4TVDUVvTgBEyRkeJAuW4QXeIroM1udLtKXbvxRSvT+6YfirOVRW9ypyeYEyBvfzK4pm4z9z5KgYfpCr2o/V1EC7jw2l6Q2dndCsFDCTAPABAcgUShsTg8GTkFFTUN62zuKJlzfzDjgJkDXCyYfTlzik3nAqy7AKLcs1x9nYg86GKPpTs69t8d2y6xWUwXCUwdRdAwYMKCDQcuPPgkoCORJJJJIZU0DBiBMJGOmQwysePEhft4nllDAYVaBIopoZQyfAQop4JqaqiljnoaaKSJPmYwky+YyzwWsIjFLKGfZSTaNva1HABFQP6PgPjSHaFU1t4hwqmssLffQVa+md+CQirKPZKvtNB744bbazuQOSx5/ahkZ4MXAYHqRK2mXo7ooip+ZlWXT9HhgC2ukrI1M/PsvNfhP2pzhbZyXSVum17fPxw2ceCBxDwm8wooQ23epdhxw9hPYErbpkb5olf38drbTn5U9eQ9ySls3jeKj/9utNf7bFgw++buVM62j0qSdBpx1272bn9i4MiXfYMNt4cUxRHubAvOvLiBHS+KlzHjRq4+Gas4upNYrMb37eDLVcv4OqgCa9btKs/2PmFR2b+0rXYkK1C6rL1G3dj689jrddI1jdLhJr/PeY9cQAHQKP3xa7jI4K0MjZc/JtiOY4tIG5n79ENlAswLdpDAi1xK2qMM9M5bOcYxoVr49gq64+bnHbJZgDEZ9MGOTKj+7pG12cyPTg575RLP85E23xnhcR7H1YC1kT46uSIHVnBYuE39Qq8MO/tYrfEsJ7DWfglseqSxfibclNVqUWS4Ck+hSdPcRhe4KcKvSoUzrI2tQ1HBnRR81X0mzVS0hhiyQ6Z7Kb0M2i+2QT9jws524wW9PBz5Z7Nx6BrftHwMPc54MMJ6RFV0kt8axRLlT7dBmLHmx4km1LxhyHQrlcxbZVJk+jxZCMQSicejZ6RiYaFlYxfPKYtO9kunylUmjd8sG2PB6nYNxx26+D65uk2XZ8AKfnvsU771tX2NIKqBEemfM+2IkyBFMq2kyCiYTGkGDKJQcgkRWUgogkGNoeRDHxQZeIIoDgmmhDCJBEGZp2FJKIyjEpVwqqw0i4ZWJNU3xDEwivGZUHJIGG3SIbTjEUKnapTnflAxXxiDIVQVhiQiYiO0JqTZmrWKZpIQtAtFh4UA8RBmQ8KYI1HMFZQeC9vk9RAWQqJYZChoCTmHkO0VmiHBGxaafYaHCT3UDoEXFgFTpDgySWbocgpBUGdRBQFMMI3oPIiSTzjiLAhjQIbYEBYiAzfAtyVJkAZGA2wYRUOZYEg9hFYwBNgQFcJDeKBY1NZqHd4NI+jJBzZSzhR4BgMeIjyaobAo7I8mqFZvHPzACzEQdTx0hix2BEPIk3FWWoVmh13weAMukAM2kB1rP4XugDFQt7A24KenGH2PFNAxX9V+Y+V3ZyPA1GcJnKxWQvLVJIpYfFt/y8XmA3jWdgU4KwuYj68bRGsxFCAgl0Avk1uuYgE1mnSYaJqJgmlJb9LFQJuOgXaTB2aZMjBbZ8zRLWgi7YKsp492RWljqnQwTTrqlU6mSxfjpStYtUy0z9TGnUEo6Krk+xjb6+PJqxRMasqiBUDEfT29V7OfTAAWYnyvbqKhAL+c9y/lj4rqvTkFBLfhNEs0uZcQ+fY3l8EQQpLydHpstNlOQw477ge/+scTr3z0GeZ9ZTFWG/XGVf9BAXKJLbVOG/W7/4x5s8bNemU2Vhm136czYO/BCyfz3fsbso21Ad79v1vxEwhl8As02OK8u+eW/72JMCyAlAKAlAAAF6120EZHnHHWIVtstcFxK+wwYNNw/i9/ygknrTUCRow4SVJkgoaBRUJGQUXDICAUR0RMQklFTSPeoM22u2C3qxLoGUBMLKxs7LJky5ErTwG/gHIVqlRr0KhJszZfOW+b09YJRXFE8IRESZARgnQyIMLBI6DjYGLhYeNSkJKR06qUTCdRqiQp0hhlSmeWwcPJxS1fiUJFyhQrVa9GrTot+Hz2GrIHDDHzBOAtAHIKIFUAef8AxX4BrgBAiwAAUCs+i2pAD5gRi5zgKhsXCJSF1UAsryf4hRsgRFvC3VvSU9nDxGIGmTAphbvj3SvqNXTtjCooiuAAj8MTPMCAIANPjSqCvOKKglLNsHnU0+52nu/B5Flx6QdcwtrIAHYRjniHWcFc+2sXgIK+Wi/Pk4a9xp75QAgB36GapL3bouu1hlY3R//d0ftefr7ulqFp/CF+Y74Totyo0i7CoRJ6vsZSauZVqrxfcxta78Ro5ll0zdUH3DK/OzqLudfLR3gE5MiZR17Bnut3L2uLPIKidAxPJdbm5LCs7pZV2oWUngjOCxbd7b2U7PlhOtrcurjb0pq9/Bn7c3t7cktWk6RHuqNCI5cx29vTKYglyjCCvO/A2WD9YGg3HudSMtyExze2kQQRE1STU95AZ4pCynPprna/GpCqeaFOPvtB1uSRnZwKqOazNDbTE2RLQgZW1E52jX4bcctD2m+OUnreVV8BFvCc/Tcx9ahbDutJHcGiI2edHYDas+UALpomhDrnGCYNOQvas0JW6VMRtUltu3Iyo/UCagoW9WJDEUqvwYMBdFxkUPWpuhAARYMvDL0A5Whxa+1fvGCXneaBqes0h27h5YDO+266vkjWyP1Y6FGQKAICS+heucT1ySUQDslTwQiUUC0oPNH6HofxdwGK0qtGPx95UoPt2pNC0mJ1ltC2ypKJKMycFLKJtw28BdLaLCKoaJgKgmZosVYjTqXoQx/WSg/El2RCLz5ikibH7Kkvq/CcO5GBGS7+5vNyyx/59gROjiHv1YkgVjCqypPrHSljbycR0AKmnvfCIRvNqg+DQp+jmbWzt4RNuJRAA/ZXsDlqeVfkfeANcstkZN5kxTdkA2Z91lDBz4MpPemGEYvTHbpf5SFE2PG4BVjocpeowm0qqL62x+PUc2upUCE1/Og6CEOEOfeAUn4XpHtStSY7qQ0sRK/NOdGAFB03ZEwfoGchXmV4qllIwcqL0sbONrQ4WRs9fVGBvK840z69TNVL7ZJz7qkQCNP7cnoZsgeg2JKuA9b80b3KAZVgGDJxRunhvY4dBOORrHvkfTm9ag3UfjJaRxzlJDjy/X5qJ45zrjW11EPxZ4Qa8/3fRU5lodz/57yDgzNQ4a3/RQDSJpYNMab1BNXwP364f8jjdG6Q/Tdwf5lLIaZqasqYQl14CRAUkYhM6yOCUc9M2TYU22LYmL+m9LAj+WAK9pwRgHNY+vXnFOB0KZhtl1gtLj5rljAW6NUkoBvGGVSQxEbCU/XJ7oQ+QXh4JCM0CTKPQS1dCiEJyLou0dCtWy5FOVKHuOfk2dqMLhVZzW1thkaJ9SbVMoUzY1s+jD9dJkiCPJCsc15vC0hhqcABzctN78rRrKHHEAciT2QBgYzesNt/L3iXmWcsE3qPA+n2JqDIoLCwJ/Go1eMOUKmSa/WdtlRrbf+haehZNzYIhBHbPOYKHXyLV+1TECMw3T3emnO0fEqXZ+72uGjR7AoKrhV+HXSs98eQZCNc3YH7Z53zuvhXJA7wSn0WuraaFW6VOhD5+mMHrcqe8ZxZzCE7bwTFrSOvJQ6CvbW7U8euxFlA2oR+UiOM/jHXg7GbrZpH831b+58CpO7yGCbCgj0OUESSlhzroBXYvAUN0m86CVYusvgebtq4DkWujAQKuHjGHd2SJM8wIQprcnXiWZnmsg5Yl3+KVrhnITdnaVBPxBWlILeMqc41xdlJn0yoULTct4r05NPEdZscUzy06tJ7nipcC8sQ0ukUCkn43vbbLbv4Ya/JNOjm9oneqQ0seL6IxY+U7eALmsmlgD0EqnKuhkhSTUF9sP1ZiIvpFfP9nJeGuM09xxDQm7wZ1LFDqIbXWK5BpMtFrHcqksCKKO1U8vD5BL+5vQMsPU61ZFA2P4grUcJgrkyhvdEiLRDFjC7F5voA2W1HVDZ8DR7wVwvcwYyKXTTVeFbVQVA4iQd16js0puUifFTPI+ftIBB9R7xOoKv2X2FNPtktytOnEWODWipUjmFHMGo3f/Jhgy26tIRh83yWlN4MoEnntwnOMH+Enk5qHI0DYaskOfkDlmXnnxVEB7beOiw0MNbdIwXmcu/8uoD1F7cLjRQCewlR986+oY1k3ck81KsU9LRY1zTZUQwyhgATczzXBsmeAmSOXqq80fK/8g0aok5oRKEMwkhHrIAK0XN1YXT9VszDpdMBOQcb6w9uMO+FLo0/4NqCXRlNajWmKePlel5q0/oUwQx5VpUDMgG3mfHKop+3AQRKRkuL23leJhndqTYkvkPojK6zgwPSCuGp/M2WHXvz/7YzpnSsFzTA8OKeo3vP2ppTvyB38rvwzqcszqQXbYyxvsLptgXYLXd5oGNLgmNK037cd12KxR3jeD/hczVE57P3mxurPlCYIJTQqXWiOKp7pHPP9lgzcA+EpMJP6fQUN+A+qfi2C3wLIxSqmkEIYB+AhTYsOI6nEOlwzDoX1xwgpOyIlKMTgwNQdfW+VMMhkvO68/07WvaciAKGgNuBt8tUZRBMPHijzxxQepm2Ot2kS3bFVcqWr6Ovbb1loCqvqAVHvW15CejkmPGDclUeQiPAykvRdvjUKqQLxEP+gAE3nm9alEJodb6zYGTVrxy+XhkGDh+9ShcFlJ6wbLxNttWUsBGud2pUkHVwkjr32VtN3G6B/HABI/YK+wtHGkMQzBHzjPVt6DJGRyJ6UqsPDC1LURNjA2C0BPKBrZfLiKPeY0BwATaM+2bdeE6Nls9ujypYEkHb23R8PrjmuAKb9OUor6JtLmPXmdTMgI4H8XhZQwNtcVmgziprjsQXeDSvmpW4yfAiRS+FoyPl/H/DWFuPr1xisvl1o1OyO7b5xdrO2jKlW52jfVE6Axjn5fhiFxSGwAHjBneYBHDqE/382ZBAC7CgLtSTRyEmCwexWLVmt/GNz/pnNPg1WofnAlwkLr3tDDC+PRDC0wlWx+KjtEkjlyY/VOOMqkQ4CCeVJTL+wBnOfVmN/DQ0Eh53YG3WQVkRaSTHh7VoqBe2RWj5UB/YQnPHztUwTStpfLjx2nCEEq2l4+TQMZOFvhgfySNVQyRm/3wzit4ewzJisvDTpKJABHgQm9OYDoGFinQE7PtNp8EoUPxOoo4wlt0NCiIdrcGPuQ+JxpzDqGyYqke9Yg+RS/dXi7bSAbbAR+N32pEnCvDik5QLmThDkJ8gz+Lhcty6Wx0IIsi4XXewe1APH/1/7s37wcq5OuduhBQPfJTtbFztwrVh6yG2AEddLx+iQDH2IrK4liugye1OfYbUzRXQ91JpmvQd1frWhhXBN7ToDGKpTZcesuYVHAbZqjyKiVNAPLO8kCwEKQO3zUgAzfezLmWI36Z1jj4gY4dVRh3fCEbQ7dcHz5R4n7wF/RoFClGFajwqYcWVKqd1L5q9ZwchUbElzkkSntNMdaSkAeNtlu4ILO2SGjsUxZ/ogvWZ5FF4XcjsrPIvX2w5xEW0dFFQB21w57G4aZXI3iffIQ35NPGIFWzIyOo82pLvODKOOCI48oAZ4Yb2EKIaCKuR6D1nlFQoJM9Ad/vn17FwPfCj0FRFmV3U2QtPjYKYwXrRJWY9IaPN7aNtlGR41zF/RbrQFPnU/lbgaOSMwXoOpK4NAQoGXBfovrk85ujk0vyVXX57YMfVOzSYox1baJesI+r276vnIHHjLd5EFMRIQpApWsS38o3oLs/rPUPd5lvfkzorapQ3EHRCQFGMXDVVzOVQsiHDMCWYqVXdLBds4sO6XvUh0MRaeLzjnU7vgHsqgEKdk5/UQukMgUiKrEG1DL4wl+tyMIpObkWEkT1mWuILdd5K/h3yeNfQkAwIMqybLCG9kTlc/it62pV5b8A2z9ANEb6kD5U1Dd6OlhstWOmg6hgGKYMqbrX59xDJqp7YLGuOVbsSbzmGNzRGHmVKhucKbCvC841Ooy46v39ijW+YV2zyZgvtAizOQnQzJATXuNAYMiageKra9d9CQjkrTNKKtFv7Q2v4TdEnncZqGJ5cFLSxQzxOVRZF5KggzcMF+7Qk+/llAW9C8jFJ0Cqci4i9YksmPpUHCpzq87kE/C02BsYn1m3RogThWlsW0sK3BRJz3ELU8HDfa26JBfL9AEDQpgMMkSCZBdU+oi98Y1cUzUP1vz2/NjCqGfsI63waYKS6qEYntb3Dm15zvIQ1tB/Ampseq9NQ1qaHENQAUtx4SLkPb1EewPc7fFjDZ3pRKWJPB7T/3diCwwofGhWzq9lsTXJqS+ksUhsezpS7rMq5parASUY1REnur7jDbSqSt1tHfGJTJ8rd1OY9W63aSV4wO59lWDqztGmgwRXBW4SpG2YgnoS9t0EJNr5plTejk9kQ65ZUeO+K27oeHtq2XmuSJR8gd2hylRmxxithQzZuznY8l5dmK2iTLY4F0xtuVWUdkIdQfBVygAVO1Yfnzzu8t8YzbFs5XkBbYIOtCbRTH0+UflhDTETD0QQbj1iQQAxlgAEBUzA7udo74o1PoomEZ++EPBlnlxSAjDlFCXWEkM3V58PvXa/A5GjT1xZTzGaq3Ig8o5J+CtPij8Rn4YkVRf+auEeEDj5iw2Ac3st4dgkpOjZEsmqYhohtTGXNdvAZG0KxgZCDkR+TKZ0Ntyt/g329KLee1+aoNQAPkQbtRRu5euwDGew2ZjXCzWlZUpFG9UEJ+tbbpXprgk2q0FeagMWisRYZVw+Zw1I3zyIi4rPvxhTCkDYMaoanpCjpCY4wPcAp/3Fu1NXuAfcqHegVB/XABSHxZ31SlynWoYaitlwHHDvVzqMVdJWckHOjo2qDcfDGxvhNf4rTYh1DSC4pCTSHtxDcTziiUvPC+c1MyhkrKBQYpMFpBiLhtiICWlZSKSECPgPkAPFjMeJVIlgkCSLggzhAXlQ9BzWZh4j/dKK1i8p2a44KJ5uZ3WjTjmHBYZOmJzcMGUAHteft+j8xxJ81QeAcFu9LX457zcP7oZXXf+EXhXT61lJelkpxlYIdGlNpxrVcGkiJFY7xO9gPrqlG/CBOVQQ2qsa+ZOEOWm7Hc9qlgPM8VP4V99/FbZiRp0SUfhhzvTFhKHcH+5HKiKa5pu/CXTw7NWdjLy42B1k5PPFJH/oBUyO/LrFjDTj7VpMxxpzOnAyU5Cwf8IMhVWyRt6/vyVLlIyS0wQ98IIssbQXXz6INeoObhIvJ50DJIqZVuRR8c7avKTNVk1EwN74iqAc2N8eolnkKEnopWWRXkJlsANf0LH9c9ISc8UH6qwZA1I4NFMkhTbqBVZPANrCxth2zPslz35HExjReuYYeupgLPh9F9CakC9cLXNGMPK48X27Jj++kzbPVmEuTmWbq6l08czeOUEhqqsRx4Jg3UYsfm5GClXNnT8iUzS3onlKySp0v8Dde/WH7PaBovZLE7LF0dZZti29BblwkxOvBVTl7zObtm/6kFnOAydYbYFb61ZYN6P5tk8fUCUU6c0A2idCXWpZUCeGS9i+b/rzXRANjI6pfVXVowojrUqdNvVBPpRsxZ3lyKKSDkWRTsSDYLlyfgXdocLmFqbfTSTBoVTSTwfuhnpcWDISaKZ7FgmBqJGtG35M+76TFqtgGkKALgFEmMZ/21p1UIvrw65PvD8p4eWpCmHtx7P0dsThQHgo/uO3Bj724vMGMxkWQzwDMgKbKhW2A3POCl6ovYGISMJTvV+m/oc1eNb7RJF2Q3ze5enVykcHMPfZ//0ecQ05zNAeFNfRy7fzExFJzZodsLmFuQmFKDgAF5f720M9V1gckdNUHU+gqYNcgZLHRHkW9j1WNVgCdwgeui8/9cyLD9TKg1AUyIZhNo97OVMB0ymIYg4EbhNaSnRmrBBptCRi5fDFDpTCtxg/TX3sONbL3spcNUR1jJzF4PJl53xoCioE+2M/VmOSpDodHpEfXzzegxcySGKOr9dHRxdC9jKPU9pQxJORsn22qlViRF5k8vSpuM5cS8bFlUSg+dC0hc9Q0hrWltWTn1lgufEjnjBhxghVcg6v4e1SMpTIIQ7TzHUqJzWRdSV6bCfvlDjEDFOC/jdTXxpST/z3LcJQr5Vz4hbiQRlQ6DuLrpxHPK6gWdBbBkh+8BqMyJquoy9FcRmYcX2t+qjgbgTsJoNGyo3khVckbAAEsC1WlLjAE44GiWG6200M2gftnAppSmP6Co8d+D1MZSoBG6wMjKqbN27eItO4LXH5G+9H6EE8hH9pwFUWSw7TzxqX1k67a/tpUCFMSxxi6S4AWEnUXqFJVoMMo9kFPr5NkqP/2g+pTUeZT1YB6m3j6lQQqy0nE/IUwMlfxVgsWiFv8cWqu5qNErk+QCcLYkhOHVOdU5STKujffJZ5LxtK2hsR4WIPsDdwvuBV4fJigRzVDglT4KvH44XsOXh7jW7RpPtlk0oLMgKKJ99vevv3HKJrnmdpR2Z+UO3ft5I6inrlZUzsrl/jWTAYtUZVfHtzvtTnkjimLWNuKxhgip9bgU/CM0jQdiUK44erLlTcHlxuYNiufMnfN5HYJthr/O19cW0qM6IPzGkGSlCyNIhvrEym1QsR3HdNRrh5zA1a3ACh1Vb6S4GGPD39VqTiZMO6MHovD2TjxvHk6SHlmahCkuZL0loap7k3igtJ+RXZBsiqlrbZjduNy39LMmQKldEDCnWBiijRV4ipDlaFarObfXVIScwYvWCAS/6YQD6sEfJddX89PT/XTHAqDduM6JrEPRfw+jlVCKhdstRaaLXnKSnKnoSK9HlK64xOKqc0JjBvz+HwDOeakvTB623ckwQuBwpAmlSr12jSoZIIKaMuHWv1DrMIoiPKiHlmt/4DGXt3jwCdLvYmZXlP6alSrZ5isQbqILDPpEicvWeVkYjp65sVOYY/6VbGFQKOxQbXpT6YEj/z4kg/pAVFjgtHnTEuxmwPlQ5ouMOfrlcwAwomRSKKEgk8SkV6kYdH1sgS90ki3CON19gJZOVakNkS8OLWMEAZ/+R9mpg5fiDBhnHZYUGZOptV8ix9HyZTopf9RzAKN3OZSFOHjMryswnZdKIIDFOVdEhOT+9W06Fy4hpkTWjquMJTD2SbIZglFE4SiBzzyv1smCUcQaVPCO8MV7NtsAfUntrQz+yJo27y5DSwRT8/zB1TMFpCSWAvGnl0MBvvA3M+xxjCz7Bev/DoFP/LU+7Jkz72Up+wvUiy6OmVqUb2mRgMCqPQsXWyZvWmr8r475FljTRGlD0hEW7kxrRNlAfP0A40vA9Ai/RkU1vMU6qpat70jhcllOjtUpKvQmWKYVFsIOwM9LRlhyY5cAT5YcpiN4mGUWGDToNFGtmTw9MeV89ndJTcZZs9cO8+c0ifvjg3QhjyY6Mk55oAoxt+AXMNSojGXVmeyw1BolWmS09nMdL9ulMtEoR/uOXeZyZIlavQMtinnxVxkdNRhW717E7su0obVp/Vm1H08J1XqjArNJwn3G4FEB/2h2r/uJAoe+YvXn7+M60fYak0dtjLHGYUikTaJdzzR+OehAVtr+87Ni4X0JuAEbK0fjEAweR01xWanFqOYrrsM5BVJr7XetpPScjwkFV6J8ZGcHzFopysIVAAXzlSiVDtcbs7a6FZaqW3ptLoNyGMHmwvW60VaL1ACtZG0h5uYa7XKMnCf0nFSbIa2TPH3seMQpGO3pCTxdzyuQ8PfwhFvZgMj4ELEvZw+NZpjHx090UDrlxVIaiLLusjpr4gNL6Ivs9OS9cmJvPHGhqzsAkUcg2/cmrk8OnaH2Mrz4eq1lBUXfvBlh82addoVNGtcxIG3GWhC5h8PfeSUJbeCoP/A2dHvns48LK9PJSIxjyRWTgkuIE38lYtxUce/dmek+HkpMif9f2kSpx2qLnW3S4wac5yExzema/NEPvq9a4vhub3/pkmqJBppDlW8rNVbXe+eIEtG8i9ZfucMxTAyHv41FtPrdKxHIGcUyaZTPbtRfpJJnfs7z2zMdsrINZoKh6dCnkr54euGtueRZL0ki12JrlOwD17+uq4Q1XOncVfa4ZrFUxUVHtCD2QSmAG56qqaGPs2oPc2hDj+O1z/O5SXaK21ZakZDakWBq1UKpUIpcYz3Zgapn6VIyZhU+RIks+cMRVihD/2yn4Hxn1kfuIPet91PPohmCu2iKZhCRD2lKGGKLS2JtTtNLSbXaWs9BXUaiD+H3a46iEH9KXXwK/FdaZQ1YOPopz9WdCnLExETw4343Qukz7zlXm4YomtwdsTtOvg5jTs7dPnR/bi81LY9r6wYsTUrSY3f85HJ3cTkPVkf2Adu3ji8rmZ/ZHjcy0Lm9hQpW6LTlwob0CplAaqXgD1hjDGHDiPGNsVi8QxC8b0zGCyYNTtudoDEGKoQ+7WRZuGv4wwc5uzImC3OSJcIGxg2l6hT5PririSPuUSTzGGbTYl+1mK1+a1RKWBjKdT/0Mgr7a+14k6wcvjCKl88IqPzBN2mFXqviSZQ/hZk+iMgWP04yC5gDS3I+TgnyMNPGoc8KC9RTJDMQBrA4GZtukotHmHJzAlq0Yhw9A98zKqfGtBkxy+7+lm8PxIU46tVExZFsku8/9ceRFwRZReCKcP0+zr3OCSAEpCmGX/lKqNj1oz0fDRYssUS1dfB+oU5CX8yXZde3a4k65QjuZDZEsHw0mC7SksRQd8izT/+iQ15VhRmpsI3hbUh8gbgqsSfFRsWkZY820dQyh7p4IkJkJSx+1cKfwVFWEvT/AoGs6tHI0J/fH93cx5ElREYt1fRv17xAcB9HhjuHnbBqsMR4r0f/OVEO407IIDlN+NTIGE4eq0kWzoeb73En+/cGbBDzIow/pLGKfsWbOgKCYc7pZnqKdTSLYwJ+hWmbCtDKD4QbPxk/q6Yt86fNzwcrk1sdYTp7ggcg0LN/12nyHO99d42po+O3JIGk1duMYj9XVYm6CRMSqDPiURekBYJ2ok9ybz+kgoZsVoTyHK1SDPzCvOyfrsrANdGqSbBzpy4yoQsc9aGvG6aujSK/tNCsZcYUMsp9MjN337TTY4/z/IW5GXJmNX6QJGrQ2rm3RoArTe18CZN7psiiTWKCounVJ7Imvpud5mxSazsEnS1QvPNyFFTIWr3zy/eevTZi0qDNNKiIF82590S/HFeslNXR3XL0OmaOn12JtiQs2xoU/a0kiClwhc0LTt2af/GrPx0oA1rXb5+JItMde5E+YkmTWZbNK1GV+H2+OXxRd+MIpskuewqdLWIss89k+cqo0L61x5rAhHkDYxH77ymrk86zViKmUftUCxX5O4TyPBC5mUWk5vDpf2EOc/wAy+8PSiSPofNoltWdLFNcSIRlMeH4pxohhTz9gGBRuMyDDvbY9n8UFz0id/GkcwsoRjKFxhl2bgMBReiU9MEjHSw+RMzzgSHe+MY+aFdR0/hixydkxNK3WWUXQRKxFc22YaLq1xhBJGw49LlNXSdIaOWlSTX08NY7Dwm9l4khYiJQfpC8bcE7F8WfYl3Mmj5s1el43xxyllgcxi7HVownL0Fjpl0+h2aJ/CkJSpLIxzfL37vywmdBWb5eR3QIr3dRBEIxsKNYz7BmkcQBPdlJEl2lC1RrVhMqVaEaPdUseAxO87Z7Fp//rtyGnvLxv0h9VVz5AWhVeB7fpjBreLN4wpU0njCJGWns7QuIT3VxDlCM9h6ZkzJSrm2Cx2JRTYh4KPeCjQ2k04moU/SqJEYyxJLqLaD34Yt57AUJPqkMb6eagVx4qNORoLkegRHqsopze8rdyZxuEUzivDoUgR8pJzPXkh5JEzkalZURXdxPfzF3h7fSqsUUhXkmD8un4kkdj9KijKF0DOE0SLsey5zDQ4KN5MVKD8nW2Mwc8UsA361RsbMVhm2EtGhjiiDdrzLt0LRkoDtDo8ugWcIGfrVYF6e5TkcvifoPJqQ+Rd5LUltjivk5+rE8PBw+vCpS893lHi9JCz9VxsdwkGTgBzgv21g6JO2XKIIk4T8WAH9CsXzTlC3HchBPdHCsjbuv0wRRXLFfq6AA4zWGSu8nxJaIyLv3LX+YbbrhSLZmYj073ihlU61UW2wfWm7+v82um2vNRIJrUHbaW6euqTAUij7+vnNaMEmOnUnl/st4BnnoG5cxhLWu5CIjeOwB5+X7tJK2H9sFLMMvzNZ5E02+odv/xzsduDxe9Ni4N9HxhrrSm1LRazUDIGGjTz0lEGfoaMD4TNvozdqQ/F78jm0GF9gbszk5+GUYgMRvnbwA5VeLzXT9IXSLhxjnLD+DGuwhGXhZUlWOrTgn3NMrCWqjGu81+rd55314cU9klAPn3qDb779zQfuh8trberp6cY4qauunXZo06Vq8Tly0epIktZMKzsPlN+TFxFEhHDHrapqeUFY1dC7B34uXc7U//zH90Vif2cIvE6v9AGyc2AFogb+U7Jcf5NQZq1/gbCUkEIJAf4x6SfptezHoxocWsjpMg4Ys+1MqeDgOOPjgKAMtTxsYoHlGUTq29jxReHoOF1Hyh5qB34sBz/K4BAZcDRqDhjZA9q2LGsDi4XTqz1LnvsoXkVzR0pZ+eG+qOJw3vIp1NALnwBXav7+YKMend6EB9y9/8q7x8Pn2hsnqot/pbefxS5cuqPsrvHLWBU2MB4TcPUXAWatKD3W0CrIWOsCrsFVcNiHVjFbi/2jMGj4+Cr/5zDDBtowgfcp3FM/qDKhQCJFtse7z7sIqEUZ89kaG3yNc3jW6yBdiXU9GI/vwO7VMkAGTTn/luneVqNtUV5IYNDZPD9x/1nAjQGrWsMBx1ct/szK9rnCM2Ib4lu9T6p0zMwozQ/0ee05NG3t3zMRECyzOPXAVxfe7tLa/3tpx8gpz5ZQlyT2PQqar/6OJ4hjs/48SxQQHzN/Mwwy19DdlcJYeHbKV3AVZoDbH9qaUGRUQLE0WnxjfrfviYYp+6df+HVGyaK+c7c7Ix3ioBj0HgfSj5s793YBpqarPBdKmlZTPSfZUTXBKGlKmvqj4boIMsoa8b1pVoYRJ4IgaSOhN9VKN4Lxsetihyetm9WwguOKbRVkidAgA+MtSVJwPtk0+XKv6BZOspshHE8gja25NpfKYafbxWnMj0aErzX6kYmml7lS3ZmQS5glFPaz6FdIv1AIA3TqjPKTR5cRkXGTKUyuPl0ToAMdJscfL+H8aZHk0OcMlRKqZYoMb5dhkXQZQQ8M/T3cRhMUMAp8nldX4OEHBZKcxY/fXeHEpSnIrKldWMI2OuvUHusXKMZyriG9RQrOlX8RPD1Fis4mZ2OvHNg43PvflRGwn3iImOnMVeO9sUbXgbGsWIUvNy1Ra8hvMM2QzSZsNKga2CWmxECa2CNHHBlbOl09klzCYD4DgVGvtAoqrrLMEW4L6BPRlCh2EbpCIGuJQXdfDfn5yV88Q67NnqipL8ueIs/Mr8grz81Y3dm3oGJRGvg2SmLDuLGMRR+E1C9zA/pceR6nCmmYmhkp8jvlQha37o6rtb65s66hrBpcB6kWZb+KTj+zkETKp3JOROoNcA+k5zLSLWKwd1SdhYvhcj4nNDmiZlUl14T1Stxx+CN72TIR9Pq1yCRXanKKUjtYaQll5JXSOEWmN7VKoVDdVTtp5QmimSzmD1y7SCE0X7kiNEolEotDXUEB1ZiC8rxyb/ry9mnzAgtSj3jhFcaCyoyZgk2l+jiMxuXKhdLWxC/OVPvvIU+fVzJJU3dWgkujnury1oy4fses2rrJKSZPVUWLOW6JfXZN3eTUVlxNfI10EWV/Vcoo+vifb+pVsH/07Oj+zRVXfnJyxnol9bLzYPaoOp/aKFfocn2eLmd3lv1WISInlicx0ImuDeuMWkghEDjylJkCOzwP0YJ8U2Ya79uxtrZX0ahgB3YxaH8kvqCQ7pJphUdOfjKRqLGJjRS+NN2trqCBzaMZfqVWoLXnp1aILplAM1OfHq/W5fnTJrDSBLmxeN//VEJzDJ93kyNMMl/67QlFmqNICGSmCB2qw3uixs0eF5U/1CLbyXJJeXfE1CvjgaZqEpNHXfNLEjVK/BRhyDnPnoPv8BrOjC7/ErP7BHD/eoheUlKWxPSg3bEo2+/IjjiozG/P0GrqSwt6NFaREXshcJ1O6uDwePcE9Muvfhksp4rHhC5MoUB18TmZ+O+nt6hZM4a90blwuZAJ7o+KXDg9n7RJL+Q/5wgTob+mX0CqCiBrp2YpZbNbscmAoHzgZZBy4B664jUBHUHNWYk1ZGTmUEUZxWaXTtVUVjBD4y6tL6yGRP1ZX7a2zTMBxE+aHFwOQSGHEB8Zbyu7S2fZVmGKzFvEvQiZKJ6t1DWXdba2N9cVF0wDs4A1d6nRQF+ZiWdZSFyraoe8EJGXnc6j2ZxKcHK0rK6ghn9grskd5xY5yS1YoUBnetgc5cY0zNvFZ1PF740gWPZOzutlkf+VMHit4LTN7GpNpxqmGTJk/6ZhuL0M+g9xDN5WMPviX7DWcW3JPLiHnl4fx/9WplY0W7ozZmCsnQsZHY+dSR+CuqO79XrIbOTCeAJZqanBMBEFceuPKaT/3nM5L8KXHDrce+4cgWMSsOYJeRuMJHskM6Gc/FpM7c5K10uNMlPSFBIxmIkMu5PXxWI/5lEv0zgtf5uiaXI38WUc70ujrvm2MZ5DZ0/644wk76W3No3z9E1Hv6OzirgMDp81X0+wRbD97Wk6Gt2oBKsnHSPjlvCQL/t8/VTaKw6th86YcMccQY8vILjYjG0GeahRbEwUcJ6iHaJfCoShfFVm/ZTfsNjZU+pjbBXIdVS9o3Tjjet1pSnucfmwy+6w7/79I2Bg/btbDz1E8pQZkxsv4TADjZNjrBUra65PbLq4b9RaqsHRtNh4m1iD/rganDw0oPFC+8v2dcf6X/QRthLuviBsevFZAo/Z/zFrL9g4enMA118zwg6adFVdCfPysy2bZgzs76tVrfFblux1/7MIimmh1deCyHaeKaFqPF3ivwuLt9LqLvPv1vKAn5gXmvcYaYzJpyDqfKHM0GfHeNXYYrzPVTGJU2AkUHaQc1AWXIGlok2eFWWI9jBzQE6M/hHCEUYfGQIRECIP+Al5ofmPY4zIfAqi1h/KDL3+DbcKV4LjlFC44oXW8tZHZPgMwBxA/HQUofQgvP0eJSBtDvlx7136WlKgFuRnBwvnBoPZbMGGCIJ0xd1tJsp4/C46mwu4wzLcrUhpMeoY94vguCvA+NAMV0s69XjuL8b8L3aonWoDtB9rQDrC7QyUKqN9hkUHVSTunZGb8R9/B9soNA48bXkdaQw1RKIeVrTq5VCuYmWrJQmUY9R9QGKSbujgop6I7WqHygDtxxiQznAH/Qf+w8rWMSTJV5ySqB1sg9A4/mnL3UhjqDES+DewRFA8xELkhBzDCRP0UqoEkL2ZyJvf4lZC3bdLUGC+SC+W0lcbk61pRkhoidPy7ZDCQ/FGcUVQRPtec4lAKTMJeLfFVOy8BT36aEH8YD2VWvuXKSUF4lmEBnmuS1GEiRMbpd4ch1ApNQmL0ziTLrVQNDAJvHPQvnLvmWBBe/Rusvq0gGfjiOKhZfU/KCZMbZiiE8yyz2hsnGv0iMO+bp9DV63iseaxaFdvTox/hIpzQ+ZWzTzqEqOTa5YheOBRsne/97vyl0Mhw5KPlUyTH/+gdhg0Jpkhae0/FTXVGbEeomO28h+QHF5DBlNJTvZybVATGR4Z+18GjOVFmWUHsN6iWYsc1YmmFIkuBZIJwgUyremI+jbQtt43PuQsMtxbcM/4gNPrfZAIX/BywbfzqrMKaFet+eZ064UPu+6AnPQ1d65Yd3+eOQr6zvMGJHksmiXtZ3rO+ArLb/tNyx5fCbIfEsuI1mgXgzoU+R2492Hvk6McVvrbXJbKaNUnQXV/A7Lp73x/xR8C1J9CH6nRgUegMBWhORFvYpWl5NlaZmsKi5YqW/PtrbyeVJeu2Q9NpBszZjObih/P4XlN0+k15tSOXCO/z9XVVbxa7QssSnJNKMxOneT31AskvIKVLdUFAq4rFF9b8WVh8xexJrXtI5vehZUKSPnyXKPZI5Ro1rYdEYecQKFh0ixalYb+N5omgVwAutocksCmD+aKU/NLi8gRBrQRbUBHHPnlEIu/Uojc/PV5Aun2M5JAxKLXPsgPQQr0pNIEgzanRmfFHWlZ2HLk9xxyLKUdR91ysji3FnsFHXuBxBhpjBtHG4dSRnCwUbootG/Lt09IuYpUWVaJ0CQrxthEUrOSx04P3jEqdyil4rJi90JFedFSeV653ZTZMsdZinTcpvOn5xHkpmNMVgweIL1qRWZaQkKmXiHP1O/ejKbJ/sZf/JvJ/OsiHnfxLybz74sA+byQOoEK3h4yVNLiUlysOW0LUGstrQZW6fJ2GujZONMZytS/GqYK0nKXLpfrOh+W5/5QpdIjvqj8ZY5pv0vMAqJ+Vxkp0eFkzWpbgIrJVFdgU4xRhUSAVDElPwjp0Pds0d44Bmo3/CDp7hUix0MVbOOwUCD2HI1W+fdtLCYOgaHklthkv6UIY95rQIfC+HNYDHUznjkrL1bKFB8oa32Nja68jsJTQlHt3lrQ9mP+/HFlyzL+27f42vCNcxktbxzdYOX4WfMfzet/S1y4BN6/vH8E338KCyL7zMoOBab6h8KkcyGLHdEZ9fPlh/9aUziXIH4LitqRb5OMsO/D+5q2PPzh2loImY/eBPA/JfzXRnrnKKSsKb6OEiZ79qbgbchRgGofftx/rPcAXzN5JhU/UYqh59bYNIycUpvWDgTCTuNwsAYpzNysWDHv0a2yXjwOmTO8HKi8BQTxAAwIYBwowDSAosIA9d1p5esAwW2LZ2A0WW3gInkNBx8FuD4dEQcfTJ218qk04bE5BeyMww72K2nlr9GEo5FGBYMCo+/gebXFUzB98Xkwv36SGQayGerSX6olgj0hW8L4jFRBL85qImhaaSOXQGXj4J+oMJAw32nJttFiUNvik+Cr5FQBbUhOewSTOn05zjSYImnJ2uSYlHZoxVO1Etu05F3JsS20N1lh0XnJKZtQ0J/+Ia5gsATSklO0YpqymUiYQW/Iaif1V9dfXX+10NxGb+CbpQBRIgxEc/PBAGiFjW9a/ILX6O7E+XHUOFc8uJKqr3xe86mh+jqYE5QXYx7MDsoGPHAIZM8+uNj1FKKBNPS5kZ7gsz38vmunwdPjjiiAH0jIPgALfN4AcOKesibQqz2hudNBTa8e0gzq8N5/7wG4ZyrQ514F6KswIvYsDBQ3qAf1wE63YGIrAhJbA9UfAPL/gKZc7Xc9AOueld9vSH1CPdj3ISLsYuUNpRIHMLOUkSGpT8QN6iFZANdNEn3rj6NlSZNcvaaqIaUTWyIw2cJovtM0z4P143IntIw0/OpLehpSz7xuCTGaPS3TrK1ec6khjEQKsVPTdBaBG2fll0YYNWktKyGtHrJ0SAlMS2ofDCZ+Nw04qcvUenWIvMTJmoJ0IWKEkmT/pJr8SDQVMrJgCbNpE79uOFrHvazab9TOG0eY3Xdh5iWz+noy8ozZ/Twv8yeHljd1LQEGSOW/g//p9SQm+fcEu28AeP3lnQ4AfP15KbFOtXus3xBEiAIgcAs65pkn6X/ebPd4q+xWz6ckeWvtP4nZLx3NRa/mPNxldT+Wv2SKV6miNfIW2nM6Ol/lyjfEuPRUrdarPehviTtpqYSwuAjK+gBr20aS339zh0B2+T85jHOnMOd9G6TwI4puD2YvGk7LZU3aco2Yffuob6wvkua1uUWQfPJdivzcUz8uj+ZyL85dl8XtvXGDzEXMUrKenbYYzL6TCXLTCdbRtLTKEvasd+UB2teBpBMkfwiWG+aZ4+40Qlot8OWgIiR1n99x+ePcdPKy8L89l8O+dh84niH1XkxHrt2N601W1jl/3VEja6/angU71xLqT7IqfdNJPKf7QTcbwcTeDtmt4Xp2rrk5HnALoti8voyZaF0Gt/WkrtSfkuerQP4Rk5/aAG3p5IvB7FxSzs9pxTqKHyOdCJM+cMr0asJovRB7Plq0/YNnNZC67Og8oK8tsNpq13wJuQUOz1LzWebcvEezlcjeKSS75zeJMVswM3rL7IRMiMGsTSBGpxMmD5gdYHkw0JWE6mlYO+P16JCul6S5kMyOdH1wnhyEGwn59YDPzvz6GVgUNQDmAywA2AEwGmAcwCKASYBtjxj1sL4ypBmHAA7ZacCArwzcBDDgrS+MY4JQhCLoD5x59xKM+BhIEUCuLWSJU1tJSo3ajhqZBvfC2gG5mnzKhJRqOZBmLbq1qVWtRgcGJTmFeAzZNYDK6NbAf72K/2gb1ZRmt2thK7LYplndxMqV3KAzeY1mavsxQQftuLFdItmbVa1WVuwUIFXur2wkU65b7NSuUrWsUuX4MhulJCa8CWbLeGVnyFJZSdp0aUW90qxZk0F10hrdnRrrXlm6vp2ZdYuOpA2NlYv2c+cSxo3/2Hr5rCTtrsv25nTI9Wi1tJJBQRrA6VLpNgffKPputgaMAgAA';
  var CDN = 'https://cdn.jsdelivr.net/gh/agentgid/letterflock@' + VERSION + '/dist/fonts/';
  var SCRIPTS = [
    { id: 'Arab', re: /[\u0600-\u06ff]/, sys: '"Geeza Pro","Noto Naskh Arabic","Traditional Arabic"' },
    { id: 'Deva', re: /[\u0900-\u097f]/, sys: '"Kohinoor Devanagari","Noto Serif Devanagari","Nirmala UI"' },
    { id: 'Jpan', re: /[\u3040-\u30ff]/, sys: '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP","Noto Serif CJK JP"', has: '\u660e\u65b0\u5e74\u8cc0\u6b63\u6625\u8b39\u606d\u8fce\u4ee4\u548c\u795d\u798f\u5e78\u672c\u4eca\u6628\u65e7\u65e5\u5143\u65e6\u521d\u5922\u7b11\u9580\u6765\u7686\u69d8\u826f\u4e16\u8a71\u611f\u8b1d\u8a95\u751f\u6708\u958b\u904b\u5927\u5409' },
    { id: 'Hans', re: /[\u3400-\u9fff]/, sys: '"Kaiti SC","STKaiti","KaiTi","Noto Serif SC","Noto Serif CJK SC"', has: '\u65b0\u5e74\u5feb\u4e50\u6a02\u606d\u559c\u53d1\u767c\u8d22\u8ca1\u798f\u6625\u8282\u7bc0\u9f99\u9f8d\u9a6c\u99ac\u7f8a\u7334\u9e21\u96de\u72d7\u732a\u8c6c\u9f20\u725b\u864e\u5154\u86c7\u5927\u5409\u5229\u4e07\u842c\u4e8b\u5982\u610f\u5fc3\u60f3\u6210\u795d\u8d3a\u8cc0\u5c81\u6b72\u5e73\u5b89\u5065\u5eb7\u5e78\u8fd0\u904b\u597d\u60a8\u4f60\u6211\u4eec\u5011\u5bb6\u5143\u65e6\u5723\u8056\u8bde\u8a95\u751f\u65e5\u6109\u4e2d\u56fd\u570b\u4eba\u56e2\u5706\u5718\u5713\u4e00\u4e8c\u4e09\u56db\u4e94\u516d\u4e03\u516b\u4e5d\u5341\u767e\u5343' },
    { id: 'Cyrl', re: /[\u0400-\u045f\u0490\u0491]/, sys: '', slant: 1 }
  ];
  var FACE = 'LF Display', faces = {};
  function scriptOf(text, lang) {
    for (var i = 0; i < SCRIPTS.length; i++) {
      var S = SCRIPTS[i];
      if (!S.re.test(text)) continue;
      if (S.id === 'Hans' && lang === 'ja') S = SCRIPTS[i - 1];
      // Chinese and Japanese files hold the characters of greetings; a text with any other character is set in a system font as a whole
      var full = !S.has || Array.from(text).every(function (c) { return !/[\u3400-\u9fff]/.test(c) || S.has.indexOf(c) >= 0; });
      return { id: S.id, sys: S.sys, slant: S.slant, file: full };
    }
    return null;
  }
  // every face is registered as black, so the browser never fakes a bold or a slant on top of it
  function face(name, src, slant, features) {
    if (!faces[name]) faces[name] = new Promise(function (res) {
      try {
        var f = new FontFace(name, src, { weight: '900', style: slant ? 'italic' : 'normal', featureSettings: features || 'normal' });
        f.load().then(function () { d.fonts.add(f); res(true); }, function () { delete faces[name]; res(false); });
      } catch (e) { res(false); }
    });
    return faces[name];
  }
  function bytes(b64) {
    var bin = atob(b64), u8 = new Uint8Array(bin.length), i;
    for (i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return u8.buffer;
  }
  function loadFont(script, base) {
    var all = [face(FACE, bytes(FONT), true, '"lnum"')], own = currentScript && currentScript.src, id = script && script.file && script.id.toLowerCase();
    // a bookmarklet brings the file along as { cyrl: base64 }, because many sites do not allow fonts from elsewhere
    if (id && base && base[id]) all.push(face(FACE + ' ' + script.id, bytes(base[id]), script.slant));
    else if (id) {
      if (typeof base !== 'string') base = '';
      base = base || (own ? own.replace(/[?#].*$/, '').replace(/[^/]*$/, '') + 'fonts/' : CDN);
      var url = base.replace(/\/?$/, '/') + 'lf-' + id + '.woff2';
      all.push(Promise.race([face(FACE + ' ' + script.id, 'url("' + new URL(url, location.href).href + '")', script.slant),
        new Promise(function (res) { setTimeout(res, 3000); })]));
    }
    return Promise.all(all);
  }
  function messageFont(f, script) {
    if (f) return f.indexOf('$') < 0 ? '900 $ ' + f : f;
    var own = script && script.file ? '"' + FACE + ' ' + script.id + '",' : '', sys = script && script.sys ? script.sys + ',' : '';
    return (script && !script.slant ? 'normal' : 'italic') + ' 900 $ ' + (script && script.id === 'Hans' ? own + '"' + FACE + '",' : '"' + FACE + '",' + own) + sys + 'Georgia,"Times New Roman",serif';
  }
  // what a reader sees as one letter: accents, vowel signs and joined marks stay with their base
  function clusters(s, lang) {
    if (w.Intl && Intl.Segmenter) return Array.from(new Intl.Segmenter(lang || 'en').segment(s)).map(function (p) { return p.segment; });
    return Array.from(s);
  }
  var RTL = /^[^A-Za-z\u00c0-\u058f\u0900-\ufb1c]*[\u0590-\u08ff\ufb1d-\ufefc]/;      // the first letter runs from right to left
  function pen(x, line) {
    x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    x.direction = line.rtl ? 'rtl' : 'ltr';
  }

  // 32-bit to 16-bit floats, so the graphics card gets the field as is
  var f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
  function half(v) {
    f32[0] = v; var b = u32[0], s = b >>> 16 & 0x8000, e = (b >>> 23 & 255) - 112;
    return e <= 0 ? s : e > 30 ? s | 0x7bff : s | e << 10 | b >>> 13 & 1023;
  }

  // draws the message, measures the distance to its edge everywhere and packs small letters along the strokes
  function layoutText(lines, vw, vh, font) {
    var x = d.createElement('canvas').getContext('2d');
    x.font = font.replace('$', '200px');
    var L = lines.map(function (s) {
      var rtl = RTL.test(s); pen(x, { rtl: rtl });
      var m = x.measureText(s);
      return { s: s, rtl: rtl, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, l: m.actualBoundingBoxLeft, a: m.actualBoundingBoxAscent, b: m.actualBoundingBoxDescent };
    });
    var maxW = vw * (vw > vh ? 0.78 : 0.86), maxH = vh * (vw > vh ? 0.55 : 0.5);
    var base = Math.min.apply(null, L.map(function (l) { return maxW / l.w; }));
    L.forEach(function (l) { l.k = Math.max(base, Math.min(maxW * 0.62 / l.w, base * 1.7)); });
    var gap = 0.12;
    function total() { return L.reduce(function (h, l, i) { return h + (l.a + l.b) * l.k + (i ? gap * 200 * l.k : 0); }, 0); }
    var th = total(); if (th > maxH) L.forEach(function (l) { l.k *= maxH / th; });
    th = total();
    var W = Math.max.apply(null, L.map(function (l) { return l.w * l.k; })), cy = vh * (vw > vh ? 0.425 : 0.45);
    return { L: L, W: W, th: th, gap: gap, font: font, cy: cy, box: [vw / 2, cy, W / 2, th / 2] };
  }

  function* letteringGen(lay, vw, vh, rand, want) {
    var c = d.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    var sized = function (s) { return lay.font.replace('$', s + 'px'); }, L = lay.L, W = lay.W, th = lay.th, gap = lay.gap;
    var pad = 26, q = Math.min(1.6, 1500 / (W + pad * 2));
    var cw = Math.ceil((W + pad * 2) * q), ch = Math.ceil((th + pad * 2) * q);
    var X0 = vw / 2 - W / 2 - pad, Y0 = lay.cy - th / 2 - pad;
    c.width = cw; c.height = ch;
    x.fillStyle = '#fff';
    var groups = [], y = pad, word = 0;
    L.forEach(function (l, li) {
      if (li) y += gap * 200 * l.k;
      var fs = 200 * l.k, bx = pad + (W - l.w * l.k) / 2 + l.l * l.k, by = y + l.a * l.k;
      x.setTransform(q, 0, 0, q, 0, 0); x.font = sized(fs.toFixed(2)); pen(x, l); x.fillText(l.s, bx, by);
      var full = x.measureText(l.s).width, done = '', gone = 0;
      clusters(l.s).forEach(function (ch) {
        var from = gone; done += ch; gone = x.measureText(done).width;
        if (ch === ' ') { word++; return; }
        var x0 = bx + (l.rtl ? full - gone : from), x1 = bx + (l.rtl ? full - from : gone);
        groups.push({ x0: x0, x1: x1, y0: y, y1: y + (l.a + l.b) * l.k, cx: X0 + (x0 + x1) / 2, cy: Y0 + y + (l.a + l.b * 0.3) * l.k / 2, line: li, word: word });
      });
      word++;
      l.y0 = y; y += (l.a + l.b) * l.k; l.y1 = y;
    });
    yield;
    var img = x.getImageData(0, 0, cw, ch).data, N = cw * ch, i, j, k;
    // exact distance transform (Felzenszwalb), inside and outside
    var INF = 1e12, ins = new Float64Array(N), out = new Float64Array(N);
    for (i = 0; i < N; i++) { var on = img[i * 4 + 3] > 127; ins[i] = on ? INF : 0; out[i] = on ? 0 : INF; if (i % 100000 === 99999) yield; }
    var M = Math.max(cw, ch), f = new Float64Array(M), dd = new Float64Array(M), v = new Int32Array(M), z = new Float64Array(M + 1);
    function edt(n) {
      var kk = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
      for (var qq = 1; qq < n; qq++) {
        var s;
        do { var r = v[kk]; s = (f[qq] + qq * qq - f[r] - r * r) / (2 * qq - 2 * r); } while (s <= z[kk] && --kk > -1);
        kk++; v[kk] = qq; z[kk] = s; z[kk + 1] = INF;
      }
      kk = 0;
      for (var p = 0; p < n; p++) { while (z[kk + 1] < p) kk++; var g = p - v[kk]; dd[p] = g * g + f[v[kk]]; }
    }
    yield;
    var both = [ins, out];
    for (k = 0; k < 2; k++) {
      var G = both[k];
      for (i = 0; i < cw; i++) { for (j = 0; j < ch; j++) f[j] = G[j * cw + i]; edt(ch); for (j = 0; j < ch; j++) G[j * cw + i] = dd[j]; if (i % 40 === 39) yield; }
      for (j = 0; j < ch; j++) { for (i = 0; i < cw; i++) f[i] = G[j * cw + i]; edt(cw); for (i = 0; i < cw; i++) G[j * cw + i] = dd[i]; if (j % 30 === 29) yield; }
    }
    var sd = new Float32Array(N), area = 0;
    for (i = 0; i < N; i++) {
      var al = img[i * 4 + 3] / 255;
      sd[i] = (ins[i] > 0 ? Math.sqrt(ins[i]) - 0.5 : -(Math.sqrt(out[i]) - 0.5));
      if (al > 0.02 && al < 0.98) sd[i] = al - 0.5;
      sd[i] /= q; if (sd[i] > 0) area++;
      if (i % 60000 === 59999) yield;
    }
    yield;
    area /= q * q;
    var nl = L.length, kk;
    function groupAt(px, py) {
      var best = 0, bd = 1e9;
      for (var g = 0; g < groups.length; g++) {
        var G = groups[g];
        var dx = px < G.x0 ? G.x0 - px : px > G.x1 ? px - G.x1 : 0, dy = py < G.y0 ? G.y0 - py : py > G.y1 ? py - G.y1 : 0;
        var ds = dx + dy * 3; if (ds < bd) { bd = ds; best = g; }
      }
      return best;
    }
    // words go off one after another, letters inside a word in a quick random volley
    var gt = 0; groups.forEach(function (G, gi) { if (gi && (G.word !== groups[gi - 1].word)) gt += 0.34; G.delay = gt + rand() * 0.26; });
    var maxX = W + pad * 2;
    function orderOf(px, li) { return nl > 1 ? (li / nl) * 0.62 + (px / maxX) * (1 - 0.62 * (nl - 1) / nl) : px / maxX; }
    var tex = new Uint16Array(N * 4), colG = [], one = half(1);
    for (i = 0; i < cw; i++) { colG[i] = L.map(function (l) { return groupAt(i / q, (l.y0 + l.y1) / 2); }); }
    for (j = 0; j < ch; j++) {
      var pyy = j / q, li = 0;
      for (k = 1; k < nl; k++) if (pyy > (L[k - 1].y1 + L[k].y0) / 2) li = k;
      for (i = 0; i < cw; i++) { var o = (j * cw + i) * 4; tex[o] = half(sd[j * cw + i]); tex[o + 1] = half(orderOf(i / q, li)); tex[o + 2] = half(groups[colG[i][li]].delay); tex[o + 3] = one; }
      if (j % 20 === 19) yield;
    }
    // smooth copy of the field for directions
    var sm = new Float32Array(sd), tmp = new Float32Array(N), R = Math.max(1, Math.round(1.6 * q)), acc, row, w1 = 1 / (2 * R + 1);
    for (k = 0; k < 2; k++) {
      for (j = 0; j < ch; j++) {
        for (acc = 0, row = j * cw, i = -R; i <= R; i++) acc += sm[row + Math.max(0, i)];
        for (i = 0; i < cw; i++) { tmp[row + i] = acc * w1; acc += sm[row + Math.min(cw - 1, i + R + 1)] - sm[row + Math.max(0, i - R)]; }
        if (j % 60 === 59) yield;
      }
      for (j = 0; j < ch; j++) {
        for (row = j * cw, i = 0; i < cw; i++) { for (acc = 0, kk = -R; kk <= R; kk++) acc += tmp[Math.min(ch - 1, Math.max(0, j + kk)) * cw + i]; sm[row + i] = acc * w1; }
        if (j % 30 === 29) yield;
      }
    }
    // packing: rows of letters that follow the outline
    var r0 = clamp(Math.sqrt(area * 0.92 / (Math.PI * want)), 1.7, 7);
    var cell = r0 * 0.7, gw = Math.ceil(cw / q / cell) + 1, gh = Math.ceil(ch / q / cell) + 1, grid = new Int32Array(gw * gh).fill(-1);
    var pts = [], KEYS = 16 * 9973, count = new Uint32Array(KEYS + 1), c8 = new Uint32Array(257), key = new Uint32Array(N), n = 0;
    var cand = new Uint32Array(N), rnd = new Uint8Array(N);
    for (j = 1; j < ch - 1; j++) {
      for (i = 1; i < cw - 1; i++) {
        var D = sd[j * cw + i];
        if (D < r0 * 0.42) continue;
        var lv = (D - r0 * 0.8) / (r0 * 1.62), e = Math.abs(lv - Math.round(lv));
        if (D < r0 * 0.8) e = 0.5 + (r0 * 0.8 - D) / r0;
        key[n] = Math.min(15, Math.round(e * 9)) * 9973 + Math.floor((i + j * 0.35) / 14) * 997 % 9973; count[key[n] + 1]++;
        rnd[n] = rand() * 256; c8[rnd[n] + 1]++;
        cand[n++] = j * cw + i;
      }
      if (j % 30 === 29) yield;
    }
    // best places first, stripes of the message in mixed order, random inside a stripe: a two-step radix sort, cut into slices
    var by = new Uint32Array(n), sorted = new Uint32Array(n);
    for (k = 0; k < 256; k++) c8[k + 1] += c8[k];
    for (k = 0; k < KEYS; k++) count[k + 1] += count[k];
    for (k = 0; k < n; k++) { by[c8[rnd[k]]++] = k; if (k % 60000 === 59999) yield; }
    for (k = 0; k < n; k++) { sorted[count[key[by[k]]]++] = cand[by[k]]; if (k % 30000 === 29999) yield; }
    yield;
    for (k = 0; k < n; k++) {
      if (k % 3000 === 2999) yield;
      var ii = sorted[k] % cw, jj = sorted[k] / cw | 0, px = ii / q, py = jj / q, D2 = sd[sorted[k]];
      var rr = Math.min(r0, Math.max(r0 * 0.55, D2 * 1.1)), gx = px / cell | 0, gy = py / cell | 0, ok = true;
      for (var yy = Math.max(0, gy - 3); ok && yy <= Math.min(gh - 1, gy + 3); yy++) for (var xx = Math.max(0, gx - 3); xx <= Math.min(gw - 1, gx + 3); xx++) {
        var h = grid[yy * gw + xx]; if (h < 0) continue;
        var P = pts[h], ddx = P.x - px, ddy = P.y - py, m2 = (P.r + rr) * 0.8;
        if (ddx * ddx + ddy * ddy < m2 * m2) { ok = false; break; }
      }
      if (!ok) continue;
      grid[gy * gw + gx] = pts.length;
      var s2 = Math.max(1, Math.round(q));
      var gX = sm[jj * cw + Math.min(cw - 1, ii + s2)] - sm[jj * cw + Math.max(0, ii - s2)], gY = sm[Math.min(ch - 1, jj + s2) * cw + ii] - sm[Math.max(0, jj - s2) * cw + ii];
      var ang = Math.hypot(gX, gY) > 0.12 ? Math.atan2(gX, -gY) : 0;          // along the stroke
      if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
      var lix = 0; for (var kk2 = 1; kk2 < nl; kk2++) if (py > (L[kk2 - 1].y1 + L[kk2].y0) / 2) lix = kk2;
      var G2 = groups[colG[ii][lix]];
      pts.push({ x: px, y: py, r: rr, a: ang, o: orderOf(px, lix), g: G2 });
    }
    pts.forEach(function (p) { p.x += X0; p.y += Y0; });
    return { pts: pts, tex: tex, tw: cw, th: ch, rect: [X0, Y0, cw / q, ch / q], groups: groups, r0: r0 };
  }

  /* ------------------------------------------------------------------ glyph atlas */
  // fonts are measured and drawn at device size, the way the browser does it
  function deviceFont(font, dpr) { return dpr === 1 ? font : font.replace(/(\d+(?:\.\d+)?)px/, function (_, n) { return +(n * dpr).toFixed(3) + 'px'; }); }
  function metrics(font, ch) {
    var c = measureCtx || (measureCtx = d.createElement('canvas').getContext('2d')); c.font = font;
    var m = c.measureText(ch), size = parseFloat(/(\d+(?:\.\d+)?)px/.exec(font)[1]);
    var asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
    if (!(asc > 0)) { asc = size * 0.86; desc = size * 0.24; }
    return { w: m.width, asc: asc, desc: desc, size: size, l: m.actualBoundingBoxLeft || 0, r: m.actualBoundingBoxRight || m.width };
  }

  // every look of every letter once, in its own font and colour, at the exact sub-pixel phase of the page
  function* atlasGen(letters, dpr, maxSize) {
    var map = new Map(), list = [], mcache = new Map(), i, L, s;
    for (i = 0; i < letters.length; i++) {
      L = letters[i];
      var mk = L.st.font + '|' + L.disp, mt = mcache.get(mk);
      if (!mt) { mt = metrics(deviceFont(L.st.font, dpr), L.disp); mcache.set(mk, mt); }
      // text is drawn with sub-pixel x but a baseline snapped to whole device pixels
      var gx = L.x * dpr, gy = Math.round(L.y * dpr + Math.round(mt.asc));
      var qx = Math.round((gx - Math.floor(gx)) * 4) / 4, fx = qx % 1;
      var key = mk + '|' + L.st.color + '|' + fx;
      s = map.get(key);
      if (!s) {
        var pad = Math.ceil(2 * dpr) + 2, left = Math.ceil(Math.max(0, mt.l)) + pad;
        var asc = Math.ceil(mt.asc) + 2, desc = Math.ceil(mt.desc) + 2;
        s = { L: L, fx: fx, ox: left, oy: asc, w: left + Math.ceil(Math.max(mt.w, mt.r)) + pad + 1, h: asc + desc, x: 0, y: 0 };
        map.set(key, s); list.push(s);
      }
      L.sp = s; L.gx = Math.floor(gx) + (qx >= 1 ? 1 : 0); L.gy = gy;
      if (i % 1500 === 1499) yield;
    }
    list.sort(function (a, b) { return b.h - a.h; });
    // shelf packing; if the page has too many looks the tallest ones are dropped to a smaller sheet
    var W = 1024, H, PADT = 4;
    for (;;) {
      var x = PADT, y = PADT, row = 0;
      for (i = 0; i < list.length; i++) { s = list[i]; if (x + s.w + PADT > W) { x = PADT; y += row + PADT; row = 0; } s.x = x; s.y = y; x += s.w + PADT; row = Math.max(row, s.h); }
      H = y + row + PADT;
      if (H <= W || W >= maxSize) break;
      W *= 2;
    }
    H = Math.min(maxSize, Math.max(256, Math.pow(2, Math.ceil(Math.log2(H)))));
    var c = d.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'); g.textBaseline = 'alphabetic';
    yield;
    for (i = 0; i < list.length; i++) {
      s = list[i]; if (s.y + s.h > H) { s.bad = true; continue; }
      g.font = deviceFont(s.L.st.font, dpr); g.fillStyle = s.L.st.color;
      pen(g, { rtl: RTL.test(s.L.disp) }); g.fillText(s.L.disp, s.x + s.ox + s.fx, s.y + s.oy);
      if (i % 220 === 219) yield;
    }
    return { canvas: c, w: W, h: H, looks: list.length };
  }

  /* ------------------------------------------------------------------ WebGL helpers */
  function Program(gl, vs, fs) {
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    this.gl = gl; this.p = gl.createProgram(); this.v = sh(gl.VERTEX_SHADER, vs); this.f = sh(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(this.p, this.v); gl.attachShader(this.p, this.f); gl.linkProgram(this.p); this.u = {};
  }
  Program.prototype.check = function () {
    var gl = this.gl;
    if (!gl.getProgramParameter(this.p, gl.LINK_STATUS)) { var m = gl.getShaderInfoLog(this.v) || gl.getShaderInfoLog(this.f) || gl.getProgramInfoLog(this.p); if (!gl.isContextLost() && w.console) console.warn('LetterFlock: ' + m); return false; }
    return true;
  };
  Program.prototype.set = function (vals) {
    var gl = this.gl; gl.useProgram(this.p);
    for (var k in vals) {
      if (!(k in this.u)) this.u[k] = gl.getUniformLocation(this.p, k);
      var l = this.u[k], v = vals[k]; if (l === null) continue;
      if (typeof v === 'number') gl.uniform1f(l, v);
      else if (v.unit !== undefined) { gl.activeTexture(gl.TEXTURE0 + v.unit); gl.bindTexture(gl.TEXTURE_2D, v.tex); gl.uniform1i(l, v.unit); }
      else gl['uniform' + v.length + 'fv'](l, v);
    }
  };

  function Stage(vw, vh, dpr) {
    var c = this.canvas = d.createElement('canvas');
    c.width = Math.round(vw * dpr); c.height = Math.round(vh * dpr);
    var gl = this.gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) return;
    this.vw = vw; this.vh = vh; this.dpr = dpr;
    this.hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
    this.par = gl.getExtension('KHR_parallel_shader_compile');
    this.P = { sharp: new Program(gl, VS, FS), glow: new Program(gl, VS, FSG), fade: new Program(gl, VQ, FFADE), blur: new Program(gl, VQ, FBLUR), sky: new Program(gl, VQ, FSKY), text: new Program(gl, VQ, FTXT) };
  }
  Stage.prototype.compiled = function () {
    if (!this.par) return true;
    for (var k in this.P) if (!this.gl.getProgramParameter(this.P[k].p, this.par.COMPLETION_STATUS_KHR)) return false;
    return true;
  };
  Stage.prototype.init = function () {
    var gl = this.gl, self = this;
    for (var k in this.P) if (!this.P[k].check()) return false;
    this.quad = gl.createVertexArray(); gl.bindVertexArray(this.quad);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    function target(tw, th) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      if (self.hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, tw, th, 0, gl.RGBA, gl.HALF_FLOAT, null);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      ['MIN', 'MAG'].forEach(function (m) { gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + m + '_FILTER'], gl.LINEAR); });
      ['S', 'T'].forEach(function (m) { gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_WRAP_' + m], gl.CLAMP_TO_EDGE); });
      var fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      return { t: t, fb: fb, w: tw, h: th };
    }
    // light is drawn small and blurred, so its cost does not depend on the size of the screen
    var gw = Math.round(this.vw / 2), gh = Math.round(this.vh / 2), lim = Math.min(1, 960 / gw);
    gw = Math.round(gw * lim); gh = Math.round(gh * lim); this.gpx = this.vw / gw;
    this.trail = [target(gw, gh), target(gw, gh)]; this.mip = [];
    for (var i = 0; i < 4; i++) { var s = 1 << i; this.mip.push([target(Math.max(2, gw / s | 0), Math.max(2, gh / s | 0)), target(Math.max(2, gw / s | 0), Math.max(2, gh / s | 0))]); }
    return true;
  };
  Stage.prototype.texture = function (src, mips, fw, fh) {
    var gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (!src) gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, fw, fh);
    else { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    ['S', 'T'].forEach(function (m) { gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_WRAP_' + m], gl.CLAMP_TO_EDGE); });
    if (mips) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 3); gl.generateMipmap(gl.TEXTURE_2D); }
    return t;
  };
  // a big field goes up in strips, one per slice of work
  Stage.prototype.upload = function* (t, data, fw, fh) {
    var gl = this.gl;
    for (var y = 0; y < fh; y += 48) {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, fw, Math.min(48, fh - y), gl.RGBA, gl.HALF_FLOAT, data.subarray(y * fw * 4, Math.min(fh, y + 48) * fw * 4));
      yield;
    }
  };
  Stage.prototype.letters = function (A, n) {
    var gl = this.gl; this.n = n;
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, -1, 1, -1, -1, 1, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 3, 1, 4, 3, 1, 2, 4, 2, 5, 4]), gl.STATIC_DRAW);
    var sb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, A, gl.STATIC_DRAW);
    for (var i = 0; i < 5; i++) { gl.enableVertexAttribArray(1 + i); gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, 80, i * 16); gl.vertexAttribDivisor(1 + i, 1); }
    this.sb = sb;
    this.db = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.db); gl.bufferData(gl.ARRAY_BUFFER, n * 32, gl.DYNAMIC_DRAW);
    for (i = 0; i < 2; i++) { gl.enableVertexAttribArray(6 + i); gl.vertexAttribPointer(6 + i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(6 + i, 1); }
    gl.bindVertexArray(null);
  };
  Stage.prototype.full = function (prog, vals, to) {
    var gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fb : null); gl.viewport(0, 0, to ? to.w : this.canvas.width, to ? to.h : this.canvas.height);
    prog.set(vals); gl.bindVertexArray(this.quad); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  Stage.prototype.draw = function (U, dt, veil, tex) {
    var gl = this.gl, P = this.P, a = this.trail[0], b = this.trail[1], self = this;
    // 1. light: yesterday's light fades, today's letters add theirs
    gl.disable(gl.BLEND);
    this.full(P.fade, { tex: { unit: 0, tex: a.t }, k: Math.exp(-dt / U._tail) }, b);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    U.pass = 1; U.gpx = this.gpx; U.gain = (1 - Math.exp(-Math.max(dt, 1e-3) / U._tail)) * 1.6; P.glow.set(U);
    gl.bindVertexArray(this.vao); gl.drawElementsInstanced(gl.TRIANGLES, 12, gl.UNSIGNED_SHORT, 0, this.n);
    this.trail = [b, a];
    gl.disable(gl.BLEND);
    var src = b;
    this.mip.forEach(function (m) {
      self.full(P.blur, { tex: { unit: 0, tex: src.t }, d: [1 / m[1].w, 0] }, m[1]);
      self.full(P.blur, { tex: { unit: 0, tex: m[1].t }, d: [0, 1 / m[0].h] }, m[0]); src = m[0];
    });
    // 2. night sky, lettering, letters, glow on top
    var sky = { b0: { unit: 0, tex: this.mip[0][0].t }, b1: { unit: 1, tex: this.mip[1][0].t }, b2: { unit: 2, tex: this.mip[2][0].t }, b3: { unit: 3, tex: this.mip[3][0].t }, veil: veil, front: 0 };
    for (var k in U) if (k !== '_tail') sky[k] = U[k];
    this.full(P.sky, sky, null);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (tex.sdf) { var tv = { sdf: { unit: 0, tex: tex.sdf }, rect: tex.rect, px: tex.px, show: tex.show }; for (k in U) if (k !== '_tail') tv[k] = U[k]; this.full(P.text, tv, null); }
    U.pass = 0; var sh = { tex: { unit: 0, tex: tex.atlas }, on: tex.sdf ? 1 : 0, res: this.dpr }; if (tex.sdf) { sh.sdf = { unit: 1, tex: tex.sdf }; sh.rect = tex.rect; } P.sharp.set(U); P.sharp.set(sh);
    gl.bindVertexArray(this.vao); gl.drawElementsInstanced(gl.TRIANGLES, 12, gl.UNSIGNED_SHORT, 0, this.n);
    sky.front = 1; this.full(P.sky, sky, null);
    gl.bindVertexArray(null);
  };
  Stage.prototype.lost = function () { return this.gl.isContextLost(); };
  Stage.prototype.scale = function (dpr) { this.dpr = dpr; this.canvas.width = Math.round(this.vw * dpr); this.canvas.height = Math.round(this.vh * dpr); };
  Stage.prototype.free = function () { var e = this.gl && this.gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); };

  /* ------------------------------------------------------------------ sound (WebAudio, synthesized) */
  // ctx: optional (Offline)AudioContext to render into, offset: where show time 0 sits on its clock
  function Sound(ctx, offset, rand) {
    var AC = w.AudioContext || w.webkitAudioContext;
    if (!ctx && !AC) return null;
    var ac = ctx || new AC(), own = !ctx, i, ch;
    var master = ac.createGain(), comp = ac.createDynamicsCompressor(), wet = ac.createGain(), verb = ac.createConvolver();
    master.gain.value = 1.25; wet.gain.value = 0.33; comp.threshold.value = -14; comp.ratio.value = 5;
    // a hall made of fading noise
    var len = ac.sampleRate * 2.6 | 0, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (ch = 0; ch < 2; ch++) { var q = ir.getChannelData(ch), lp = 0; for (i = 0; i < len; i++) { var k = i / len; lp += ((rand() * 2 - 1) - lp) * (0.75 - 0.6 * k); q[i] = lp * Math.pow(1 - k, 2.6); } }
    verb.buffer = ir; master.connect(comp); master.connect(verb); verb.connect(wet); wet.connect(comp); comp.connect(ac.destination);
    var noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), nd = noise.getChannelData(0);
    for (i = 0; i < nd.length; i++) nd[i] = rand() * 2 - 1;
    function at(t) { return own ? ac.currentTime + 0.01 : (offset || 0) + t; }
    function env(T, a, peak, dec) { var g = ac.createGain(); g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(peak, T + a); g.gain.exponentialRampToValueAtTime(0.0001, T + a + dec); return g; }
    function pan(p) { if (!ac.createStereoPanner) return master; var n = ac.createStereoPanner(); n.pan.value = clamp(p, -1, 1); n.connect(master); return n; }
    function hiss(T, dur, type, f0, f1, Q, g, out) {
      var s = ac.createBufferSource(); s.buffer = noise; s.loop = true;
      var f = ac.createBiquadFilter(); f.type = type; f.Q.value = Q; f.frequency.setValueAtTime(f0, T); f.frequency.exponentialRampToValueAtTime(f1, T + dur);
      s.connect(f); f.connect(g); g.connect(out || master); s.start(T, rand() * 1.5); s.stop(T + dur + 0.1); return s;
    }
    function tone(T, f, peak, a, dec, out, type) { var o = ac.createOscillator(), g = env(T, a, peak, dec); o.type = type || 'sine'; o.frequency.value = f; o.connect(g); g.connect(out || master); o.start(T); o.stop(T + a + dec + 0.05); return o; }
    return {
      // thousands of small wings
      wings: function (t, dur) {
        var T = at(t), g = ac.createGain(), am = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
        am.gain.value = 0.55; lg.gain.value = 0.45; lfo.frequency.setValueAtTime(9, T); lfo.frequency.linearRampToValueAtTime(17, T + 1.4); lfo.connect(lg); lg.connect(am.gain);
        g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(0.30, T + 1.1); g.gain.setValueAtTime(0.30, T + dur - 1.4); g.gain.linearRampToValueAtTime(0.0001, T + dur);
        g.connect(master); hiss(T, dur, 'bandpass', 700, 1700, 0.7, am, g); lfo.start(T); lfo.stop(T + dur);
        [[0.2, -0.5, 1.6], [1.7, 0.5, 1.5], [3.0, -0.2, 1.4]].forEach(function (s) { if (s[0] + s[2] < dur) hiss(T + s[0], s[2], 'bandpass', 300, 1500, 0.9, env(T + s[0], s[2] * 0.55, 0.20, s[2] * 0.5), pan(s[1])); });
      },
      // grains of light while the message is being written
      shimmer: function (t, dur) {
        var T = at(t), sc = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637, 3136], n = dur * 26 | 0;
        for (var i = 0; i < n; i++) { var k = i / n; tone(T + k * dur + rand() * 0.05, sc[Math.min(8, (k * 6 + rand() * 3) | 0)] * (rand() < 0.3 ? 2 : 1), 0.010 + 0.012 * k, 0.003, 0.25 + rand() * 0.5, pan(k * 1.4 - 0.7 + (rand() - 0.5) * 0.4)); }
      },
      chord: function (t) {
        var T = at(t);
        [130.8, 196, 261.6, 329.6, 392, 493.9].forEach(function (f, i) { tone(T, f, 0.055, 0.35, 3.4, master, 'triangle'); tone(T, f * 1.004, 0.03, 0.5, 3.0); });
        [1046.5, 1318.5, 1568, 1975.5, 2637].forEach(function (f, n) { [1, 2.01, 2.76, 5.4].forEach(function (r, j) { tone(T + n * 0.07, f * r, [0.075, 0.028, 0.02, 0.008][j], 0.004, [2.6, 1.6, 1.1, 0.5][j]); }); });
      },
      firework: function (t, p, big) {
        var T = at(t), out = pan(p), o = tone(T, 120, 0.55 * big, 0.004, 0.42, out);
        o.frequency.setValueAtTime(130, T); o.frequency.exponentialRampToValueAtTime(38, T + 0.3);
        hiss(T, 0.5, 'lowpass', 2600, 240, 0.4, env(T, 0.003, 0.42 * big, 0.42), out);
        for (var i = 0; i < 16; i++) { var C = T + 0.22 + rand() * 1.1; hiss(C, 0.03, 'highpass', 3000 + rand() * 3000, 5200, 0.6, env(C, 0.001, 0.05 * rand() + 0.012, 0.03), out); }
      },
      // letters touch the page again
      land: function (t, dur) {
        var T = at(t);
        for (var i = 0; i < 90; i++) { var k = 1 - Math.pow(rand(), 0.7) * 0.9, C = T + k * dur; hiss(C, 0.03, 'highpass', 2200 + rand() * 3000, 5000, 0.5, env(C, 0.001, 0.02 + rand() * 0.03, 0.03), pan(rand() * 1.6 - 0.8)); }
        tone(T + dur, 1568, 0.05, 0.004, 1.6); tone(T + dur + 0.09, 2093, 0.045, 0.004, 1.8);
      },
      fade: function () { if (own) master.gain.linearRampToValueAtTime(0.0001, ac.currentTime + 0.5); },
      close: function () { if (own) setTimeout(function () { try { ac.close(); } catch (e) {} }, 3000); }
    };
  }

  /* ------------------------------------------------------------------ the show */
  var active = null;

  function play(options) {
    if (!d || !w) return Promise.resolve(false);
    if (active) return active.promise;
    var o = Object.assign({
      text: null,             // null: a New Year greeting in the language below
      lang: null,             // 'ja', 'pt-BR'...; 'visitor': each visitor's own language; null: the language of the page
      font: null,             // CSS font for the message, e.g. '900 $ "My Brand"' ($ = size)
      fonts: null,            // folder with lf-*.woff2 (scripts other than Latin); null: fonts/ next to this file
      root: d.body,
      scanLimit: 12000,       // letters read from the page
      sound: false,
      seed: (Math.random() * 1e9) | 0,
      manual: false,          // true: you call .step(dt) yourself (video capture)
      origin: null,           // {x, y} where the night starts to spread (e.g. a click)
      veil: 0.94,             // how dark the page gets
      hold: 2.6,              // seconds the message stays
      credit: true,           // a small "LetterFlock" link in the corner while the message is shown
      audioContext: null,     // render the sound into this (Offline)AudioContext instead of the speakers
      audioOffset: 0,         // ...starting at this time on its clock
      onDone: null
    }, options || {});
    var show = new Show(o);
    active = show;
    show.start();
    return show.promise;
  }
  function stop() { if (active) active.skip(); }

  function Show(o) {
    var self = this;
    this.o = o; this.rand = rng(o.seed);
    this.vw = w.innerWidth; this.vh = w.innerHeight;
    this.dpr = Math.min(o.maxDpr || 2, w.devicePixelRatio || 1);
    this.u = clamp(Math.min(this.vw * 1.25, this.vh) / 900, 0.45, 1.6);
    this.t = 0; this.done = false;
    this.jobs = []; this.tex = { sdf: null, show: 1 };
    this.promise = new Promise(function (res) { self.resolve = res; });
    var lang = this.lang = pickLang(o.lang), split = function (s) { return String(s || '').split('|').map(function (l) { return l.trim(); }).filter(Boolean); };
    this.lines = split(o.text); if (!this.lines.length) this.lines = split(defaultText(null, lang));
    this.script = o.font ? null : scriptOf(this.lines.join(''), lang);
    this.font = messageFont(o.font, this.script);
    this.lines = wrapForScreen(this.lines, this.vw, this.vh, lang);
    this.T = { lift: 0.3, form: 4.5, hold: 7.3 };
    this.T.burst = this.T.hold + o.hold; this.T.home = this.T.burst + 1.75; this.T.end = this.T.home + 3.6;
    this.origin = o.origin || { x: this.vw * 0.5, y: this.vh * 1.02 };
    this.mouse = [0, 0, 0, 0];
  }

  Show.prototype.start = function () {
    var self = this, o = this.o;
    var canHide = !!(w.CSS && CSS.highlights && w.Highlight);
    this.calm = !canHide || !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.listen();
    if (o.sound && !this.calm) { var sr = rng(o.seed + 5); this.sound = Sound(o.audioContext, o.audioOffset, sr); }
    this.cue = 0;
    var ready = loadFont(this.script, o.fonts);
    if (!this.calm) this.stage = new Stage(this.vw, this.vh, this.dpr);
    if (this.calm || !this.stage.gl) { this.stage = null; this.quiet(); } else this.job(this.prepare());
    if (o.manual) {
      this.controller = { ready: ready.then(function () { self.work(1e9); self.draw(0); return !self.done; }),
        step: function (dt) { self.step(dt); self.draw(dt); return !self.done; }, skip: function () { self.skip(); }, show: this };
      this.promise.controller = this.controller;
    } else { this.fontOk = false; ready.then(function () { self.fontOk = true; }); this.loop(); }
  };

  // long work is cut into short slices between frames, so the page never stutters
  Show.prototype.job = function (gen) { this.jobs.push(gen); };
  Show.prototype.work = function (ms) {
    var end = performance.now() + ms;
    while (this.jobs.length && !this.done) {
      if (this.jobs[0].next().done) this.jobs.shift();
      if (performance.now() > end) return false;
    }
    return !this.jobs.length;
  };

  Show.prototype.prepare = function* () {
    var self = this, o = this.o, dpr = this.dpr, rand = this.rand, st = this.stage, i, j, q;
    var H = yield* harvestGen(o.root || d.body, o);
    this.shadows = H.shadows;
    var all = H.letters;
    if (all.length < 12) return this.quiet();
    var atlas = yield* atlasGen(all, dpr, 4096);
    all = all.filter(function (L) { return !L.sp.bad; });
    while (!st.compiled() && !o.manual) yield;
    if (!st.init()) return this.quiet();
    this.tex.atlas = st.texture(atlas.canvas, true); this.atlas = atlas;
    yield;
    while (!this.o.manual && !this.fontOk) yield;
    var lay = this.lay = layoutText(this.lines, this.vw, this.vh, this.font); this.box = lay.box;
    // letters of the message, and lines of the page's text for the band around it; small pages lend letters twice
    var want = Math.round(clamp(this.vw * this.vh / 300, 1500, 4600));
    var X = Math.max(lay.box[2] * 1.10 + 30 * this.u, this.vw * 0.36), per = 6.2832 * X * 0.832, fs = 14 * this.u, band = [], lane = 0, ang = 0, lanes = 5, lap = 0;
    for (var pass = 0; pass < 6 && lane < lanes; pass++) {
      for (i = 0; i < all.length && lane < lanes; i = e + 1) {
        // a run is a piece of one line, read from left to right whatever the script
        var La = all[i], e = i, chars = La.len; while (all[e + 1] && all[e + 1].node === La.node && Math.abs(all[e + 1].y - La.y) < 2) chars += all[++e].len;
        if (chars < 4) continue;
        var run = []; for (j = i; j <= e; j++) run.push(j);
        run.sort(function (p, q) { return all[p].x - all[q].x; });
        for (j = 0; j < run.length; j++) {
          La = all[run[j]]; var Pv = j ? all[run[j - 1]] : null, sc = fs / La.st.size;
          ang += Pv ? Math.min(((La.w + Pv.w) / 2) * sc + 1.6 * fs, (La.x + La.w / 2 - Pv.x - Pv.w / 2) * sc) : fs * 1.8 + La.w / 2 * sc;
          if (ang > per - fs * 1.5) { lane++; ang = 0; if (lane >= lanes) break; }
          band.push({ i: run[j], dup: pass > 0, a: -ang / per * 6.2832 + lane * 1.7, lane: lane - (lanes - 1) / 2, s: sc });
        }
        ang += La.w / 2 * sc;
      }
    }
    var inBand = {}; band.forEach(function (b) { if (!b.dup) inBand[b.i] = 1; });
    var free = []; for (i = 0; i < all.length; i++) if (!inBand[i]) free.push(i);
    for (i = free.length - 1; i > 0; i--) { j = rand() * (i + 1) | 0; q = free[i]; free[i] = free[j]; free[j] = q; }
    var pool = all.map(function (_, k) { return k; }), items = [], nT = Math.max(want, 1);
    for (i = pool.length - 1; i > 0; i--) { j = rand() * (i + 1) | 0; q = pool[i]; pool[i] = pool[j]; pool[j] = q; }
    for (i = 0; i < Math.max(nT, free.length); i++) items.push({ i: i < free.length ? free[i] : pool[i % pool.length], dup: i >= free.length, t: i < nT });
    items = items.concat(band);
    // draw order mixes everything
    var n = Math.min(items.length, 16000);
    this.n = n; this.want = nT;
    var A = new Float32Array(n * 20), B = this.tgt = new Float32Array(n * 8);
    this.ranges = [];
    for (i = 0; i < n; i++) {
      var it = items[i], L = all[it.i], s = L.sp, dup = it.dup ? 1 : 0, k = i * 20;
      A[k] = (L.gx - s.ox + s.w / 2) / dpr; A[k + 1] = (L.gy - s.oy + s.h / 2) / dpr; A[k + 2] = s.w / dpr; A[k + 3] = s.h / dpr;
      A[k + 4] = s.x; A[k + 5] = s.y; A[k + 6] = s.x + s.w; A[k + 7] = s.y + s.h;
      var g1 = Math.sqrt(-2 * Math.log(1 - rand() * 0.999)) * Math.cos(rand() * 6.283);
      A[k + 8] = rand(); A[k + 9] = rand(); A[k + 10] = g1; A[k + 11] = rand();
      var c = litColor(L.st.rgb, rand); A[k + 12] = c[0]; A[k + 13] = c[1]; A[k + 14] = c[2]; A[k + 15] = c[3];
      A[k + 16] = dup; A[k + 17] = it.t ? 1 : 0; A[k + 18] = 0; A[k + 19] = rand();
      this.loose(B, i, it);
      if (!dup) { var R = d.createRange(); R.setStart(L.node, L.off); R.setEnd(L.node, L.off + L.len); this.ranges.push(R); }
      if (i % 1500 === 1499) yield;
    }
    this.A = A;
    st.letters(A, n);
    st.gl.bindBuffer(st.gl.ARRAY_BUFFER, st.db); st.gl.bufferSubData(st.gl.ARRAY_BUFFER, 0, B);
    this.live = true;                 // from the next frame the letters on the canvas replace the page's own
    this.job(this.compose());
  };

  // no WebGL, no Highlight API, almost no text, or a reader who asked for less motion: the message simply glows up and fades
  Show.prototype.quiet = function () {
    var self = this, o = this.o, T = this.T, c = d.createElement('canvas'), dpr = this.dpr, vw = this.vw, vh = this.vh;
    if (this.stage) this.stage.free();
    this.stage = { canvas: c, free: function () {} }; this.still = true; this.sound = null; this.ranges = []; this.shadows = null;
    T.hold = 1.1; T.burst = T.home = T.hold + o.hold; T.end = T.home + 1.1;
    this.job((function* () {
      while (!o.manual && !self.fontOk) yield;
      c.width = Math.round(vw * dpr); c.height = Math.round(vh * dpr);
      var x = c.getContext('2d'), lay = layoutText(self.lines, vw, vh, self.font), y = lay.cy - lay.th / 2, i, s;
      x.scale(dpr, dpr);
      var g = x.createRadialGradient(vw / 2, lay.cy, 0, vw / 2, lay.cy, Math.max(vw, vh) * 0.75);
      g.addColorStop(0, '#1a1d44'); g.addColorStop(0.55, '#0b1029'); g.addColorStop(1, '#040714');
      x.globalAlpha = o.veil; x.fillStyle = g; x.fillRect(0, 0, vw, vh); x.globalAlpha = 1;
      for (i = 0; i < 160; i++) { s = self.rand(); x.fillStyle = 'rgba(255,' + (215 + s * 30 | 0) + ',170,' + (0.15 + s * 0.6) + ')'; x.beginPath(); x.arc(self.rand() * vw, self.rand() * vh, 0.4 + s * 1.1, 0, 7); x.fill(); }
      lay.L.forEach(function (l, li) {
        if (li) y += lay.gap * 200 * l.k;
        var bx = (vw - l.w * l.k) / 2 + l.l * l.k, by = y + l.a * l.k, h = (l.a + l.b) * l.k, m = x.createLinearGradient(0, y, 0, y + h);
        [[0, '#fff6d8'], [0.3, '#f6c869'], [0.52, '#a8671f'], [0.6, '#ffe7a6'], [0.8, '#d99a3c'], [1, '#8a4d14']].forEach(function (q) { m.addColorStop(q[0], q[1]); });
        x.font = lay.font.replace('$', (200 * l.k).toFixed(2) + 'px'); pen(x, l);
        x.shadowColor = 'rgba(255,170,70,.55)'; x.shadowBlur = 34 * self.u * dpr; x.fillStyle = m; x.fillText(l.s, bx, by);
        x.shadowBlur = 0; x.lineWidth = 1.2 * self.u; x.strokeStyle = 'rgba(255,240,200,.8)'; x.strokeText(l.s, bx, by);
        y += h;
      });
      self.composed = self.live = true;
    })());
  };

  // page colours turn into metal: grey text becomes gold, coloured text keeps its hue
  function litColor(c, rand) {
    var f = function (v) { return Math.pow(v / 255, 2.2); }, r = f(c.r), g = f(c.g), b = f(c.b);
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx > 0.004 ? (mx - mn) / mx * smooth((mx - mn) * 6) : 0;
    var v = 0.86 + rand() * 0.28, gold = [1.0 * v, (0.70 + rand() * 0.12) * v, (0.32 + rand() * 0.18) * v];
    if (sat < 0.25) return gold.concat(0);
    var m = 1 / mx, p = [r * m, g * m, b * m].map(function (q) { return (0.10 + 0.9 * q) * v * 1.05; }), k = smooth((sat - 0.25) / 0.4) * 0.85;
    return [lerp(gold[0], p[0], k), lerp(gold[1], p[1], k), lerp(gold[2], p[2], k), sat];
  }

  // a place in the band: angle, lane, size
  Show.prototype.loose = function (B, i, it) {
    var k = i * 8, rand = this.rand;
    if (it.lane !== undefined) { B[k] = it.a; B[k + 1] = it.lane; B[k + 2] = it.s; B[k + 3] = it.lane; }
    else { B[k] = rand() * 6.283; B[k + 1] = (rand() - 0.5) * 9; B[k + 2] = 0.55; B[k + 3] = rand() * 4 - 2; }
  };

  Show.prototype.compose = function* () {
    var st = this.stage, rand = this.rand, gl = st.gl;
    var Q = this.L = yield* letteringGen(this.lay, this.vw, this.vh, rand, this.want);
    var field = st.texture(null, false, Q.tw, Q.th);
    yield* st.upload(field, Q.tex, Q.tw, Q.th);
    this.tex.sdf = field; this.tex.rect = Q.rect; this.tex.px = [1 / Q.tw, 1 / Q.th];
    yield;
    var B = this.tgt, A = this.A, i, j, q, k;
    for (i = Q.pts.length - 1; i > 0; i--) { j = rand() * (i + 1) | 0; q = Q.pts[i]; Q.pts[i] = Q.pts[j]; Q.pts[j] = q; }
    for (i = 0; i < this.want && i < this.n; i++) {
      k = i * 8; var P = Q.pts[i];
      if (!P) { A[i * 20 + 17] = 0; continue; }
      B[k] = P.x; B[k + 1] = P.y; B[k + 2] = P.r * 2.55 / Math.max(A[i * 20 + 3] * 0.60, A[i * 20 + 2] * 0.45); B[k + 3] = P.a;
      B[k + 4] = P.o; B[k + 5] = P.g.cx; B[k + 6] = P.g.cy; B[k + 7] = P.g.delay;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, st.db); gl.bufferSubData(gl.ARRAY_BUFFER, 0, B);
    gl.bindBuffer(gl.ARRAY_BUFFER, st.sb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A);
    this.composed = true;
  };

  Show.prototype.listen = function () {
    var self = this, o = this.o;
    this.block = function (e) {
      if (e.type === 'keydown') {
        if (e.key === 'Escape') { self.skip(); return; }
        if (!/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| |Spacebar)$/.test(e.key)) return;
      }
      if (e.cancelable) e.preventDefault();
    };
    this.onDown = function (e) { if (self.creditEl && e.target === self.creditEl) return; self.skip(); };
    this.onMove = function (e) { self.mx = e.clientX; self.my = e.clientY; self.mk = Math.min(1, (self.mk || 0) + 0.25); };
    this.onEnd = function () { self.finish(true); };
    this.onVis = function () { if (d.hidden) self.finish(true); };
    w.addEventListener('wheel', this.block, { passive: false, capture: true });
    w.addEventListener('touchmove', this.block, { passive: false, capture: true });
    w.addEventListener('keydown', this.block, { capture: true });
    w.addEventListener('pointerdown', this.onDown, { capture: true, passive: true });
    w.addEventListener('pointermove', this.onMove, { capture: true, passive: true });
    w.addEventListener('resize', this.onEnd);
    if (!o.manual) d.addEventListener('visibilitychange', this.onVis);
  };

  // hide the originals without touching the DOM
  Show.prototype.mount = function () {
    var c = this.stage.canvas;
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'all:initial;position:fixed;left:0;top:0;width:' + this.vw + 'px;height:' + this.vh + 'px;pointer-events:none;z-index:2147483647;contain:strict;';
    d.documentElement.appendChild(c);
    if (!this.still) this.hide();
    if (this.o.credit) this.signature();
    this.mounted = true;
  };

  Show.prototype.hide = function () {
    this.style = d.createElement('style');
    this.style.textContent = '::highlight(' + HL + '){color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;}';
    d.head.appendChild(this.style);
    this.adopted = [];
    if (this.shadows && this.shadows.length && w.CSSStyleSheet && 'adoptedStyleSheets' in Document.prototype) {
      try {
        var sheet = this.sheet = new CSSStyleSheet(); sheet.replaceSync(this.style.textContent);
        for (var si = 0; si < this.shadows.length; si++) { var sr = this.shadows[si]; sr.adoptedStyleSheets = sr.adoptedStyleSheets.concat([sheet]); this.adopted.push(sr); }
      } catch (e) {}
    }
    this.hl = new Highlight();
    for (var i = 0; i < this.ranges.length; i++) this.hl.add(this.ranges[i]);
    CSS.highlights.set(HL, this.hl);
  };

  Show.prototype.signature = function () {
      var a = this.creditEl = d.createElement('a');
      a.href = HOME; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '\u2726 LetterFlock by AgentGid';
      a.style.cssText = 'all:initial;position:fixed;right:14px;bottom:12px;z-index:2147483647;cursor:pointer;opacity:0;transition:opacity .5s;' +
        'font:600 12px/1 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.03em;padding:7px 9px;border-radius:7px;color:rgba(255,226,170,.8);background:rgba(255,255,255,.07);';
      d.documentElement.appendChild(a);
  };

  Show.prototype.loop = function () {
    var self = this, last = 0;
    var f = function (now) {
      if (self.done) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
      if (self.live) { self.pace(dt); self.step(dt); self.draw(dt); }
      if (!self.done) { self.work(5); self.raf = w.requestAnimationFrame(f); }
    };
    this.raf = w.requestAnimationFrame(f);
  };

  // a slow graphics card gets fewer pixels in mid-air, and the full number again for the landing
  Show.prototype.pace = function (dt) {
    var st = this.stage, T = this.T; if (this.still) return;
    if (st.lost()) return this.finish(false);
    this.avg = (this.avg || 0.016) * 0.9 + dt * 0.1;
    if (this.t > T.home + 2.2) { if (st.dpr !== this.dpr) st.scale(this.dpr); }
    else if (this.t > T.lift + 0.6 && this.avg > 0.024 && st.dpr > 0.75) { st.scale(Math.max(0.75, st.dpr * 0.75)); this.avg = 0.012; }
  };

  Show.prototype.skip = function () {
    if (this.done) return;
    if (this.still && this.mounted) { this.T.burst = this.T.home = Math.min(this.T.burst, this.t); this.T.end = this.T.home + 1.1; return; }
    if (!this.mounted) return this.finish(true);
    if (this.t < this.T.home) { this.bang = 1e9; this.T.burst = Math.min(this.T.burst, this.t); this.T.home = this.t + 0.2; this.T.end = this.T.home + 3.6; }
  };

  Show.prototype.step = function (dt) {
    if (this.done) return;
    var T = this.T, t = this.t + dt;
    if (!this.composed && t > T.form) t = T.form;          // slow machine: the flock waits for its lettering
    this.t = t;
    if (this.creditEl) { var on = t > T.hold - 0.6 && t < T.home + 0.6; if (on !== this.creditOn) { this.creditOn = on; this.creditEl.style.opacity = on ? '1' : '0'; } }
    this.mk = (this.mk || 0) * Math.exp(-dt * 1.4);
    if (this.mx !== undefined) { var e = 1 - Math.exp(-dt * 14); this.mouse[0] += (this.mx - this.mouse[0]) * e; this.mouse[1] += (this.my - this.mouse[1]) * e; this.mouse[2] = this.mk; }
    this.cues(t);
    if (t >= T.end) this.finish(true);
  };

  Show.prototype.cues = function (t) {
    var T = this.T, S = this.sound;
    // one bang per character, each scheduled when it is due
    for (var g = this.L && S && t < T.end - 1 ? this.L.groups : [], b = this.bang || 0; b < g.length && t >= T.burst + g[b].delay; b++)
      S.firework(T.burst + g[b].delay, (g[b].cx / this.vw * 2 - 1) * 0.8, !b || g[b].word !== g[b - 1].word ? 0.8 : 0.36);
    this.bang = b;
    var list = [T.lift, T.form + 0.3, T.hold - 0.7, T.burst, T.home + 0.2, 1e9];
    while (t >= list[this.cue]) {
      var c = this.cue++; if (!S) continue;
      if (c === 0) S.wings(T.lift, T.form + 1.6 - T.lift);
      else if (c === 1 && t < T.hold) S.shimmer(list[1], T.hold - list[1]);
      else if (c === 2 && t < T.burst) S.chord(list[2]);
      else if (c === 4) { S.wings(T.home, 2.9); S.land(T.home + 0.2, T.end - T.home - 0.5); }
    }
  };

  Show.prototype.draw = function (dt) {
    if (this.done || !this.live) return;
    var T = this.T, t = this.t, bt = t - T.burst;
    if (this.still) { this.stage.canvas.style.opacity = '0'; if (!this.mounted) this.mount(); this.stage.canvas.style.opacity = String(smooth(t / 1.1) * (1 - smooth(bt / 1.1))); return; }
    this.stage.draw({ V: [this.vw, this.vh], t: t, U: this.u, F: Math.max(this.vw, this.vh) * 1.0, O: [this.origin.x, this.origin.y],
      T1: [T.lift, T.form, T.hold, T.burst], T2: [T.home, T.end, 0, 1], box: this.box, dark: 0, atl: [this.atlas.w, this.atlas.h],
      mouse: this.mouse, sweep: -0.9 + (t - T.form) * 0.62, _tail: bt > 0 ? 0.22 : 0.09, gain: 1 }, dt, this.o.veil, this.tex);
    if (!this.mounted) this.mount();
  };

  Show.prototype.finish = function (ok) {
    if (this.done) return;
    this.done = true; active = null;
    if (this.raf) w.cancelAnimationFrame(this.raf);
    try { if (w.CSS && CSS.highlights) CSS.highlights.delete(HL); } catch (e) {}
    if (this.style) this.style.remove();
    var sheet = this.sheet;
    (this.adopted || []).forEach(function (sr) { try { sr.adoptedStyleSheets = sr.adoptedStyleSheets.filter(function (x) { return x !== sheet; }); } catch (e) {} });
    if (this.stage) { this.stage.canvas.remove(); this.stage.free(); }
    if (this.creditEl) this.creditEl.remove();
    w.removeEventListener('wheel', this.block, { capture: true });
    w.removeEventListener('touchmove', this.block, { capture: true });
    w.removeEventListener('keydown', this.block, { capture: true });
    w.removeEventListener('pointerdown', this.onDown, { capture: true });
    w.removeEventListener('pointermove', this.onMove, { capture: true });
    w.removeEventListener('resize', this.onEnd);
    d.removeEventListener('visibilitychange', this.onVis);
    if (this.sound) this.sound.close();
    if (typeof this.o.onDone === 'function') { try { this.o.onDone(); } catch (e) {} }
    this.resolve(!!ok);
  };

  /* ------------------------------------------------------------------ triggers from the script tag */
  function typing(e) {
    var t = e.target;
    return !!(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)));
  }
  function autoInit(el) {
    if (!el || !el.hasAttribute('data-when') && !el.hasAttribute('data-text')) return;
    var ds = el.dataset;
    var whenList = (ds.when || 'click').split(/[\s,]+/);
    var base = { text: ds.text || null, lang: ds.lang || null, sound: ds.sound !== 'off' };
    if (ds.fonts) base.fonts = ds.fonts;
    if (ds.hold) base.hold = parseFloat(ds.hold);
    if (ds.veil) base.veil = parseFloat(ds.veil);
    if (ds.font) base.font = ds.font;
    if (ds.credit === 'off') base.credit = false;
    var until = ds.until;
    if (until && new Date() > new Date(until + 'T23:59:59')) return;
    var storeKey = 'letterflock:' + location.pathname + ':' + (base.text || defaultText(null, base.lang));
    function once(tag) {
      try { var k = storeKey + ':' + tag + ':' + new Date().toDateString(); if (localStorage.getItem(k)) return false; localStorage.setItem(k, '1'); } catch (e) {}
      return true;
    }
    function go(extra) { play(Object.assign({}, base, extra || {})); }
    whenList.forEach(function (when) {
      if (when === 'load') {
        var start = function () { if (once('load')) setTimeout(function () { go({ sound: false }); }, parseFloat(ds.delay || '1200')); };
        if (d.readyState === 'complete') start(); else w.addEventListener('load', start);
      } else if (when === 'midnight') {
        var now = new Date(), ny = new Date(now.getFullYear() + 1, 0, 1);
        var ms = ny - now;
        if (ms < 8 * 86400000) setTimeout(function () { go({ text: ds.text || defaultText(ny, ds.lang), sound: false }); }, ms);
        if (now.getMonth() === 0 && now.getDate() <= 2) {
          var st = function () { if (once('newyear')) setTimeout(function () { go({ text: ds.text || defaultText(now, ds.lang), sound: false }); }, 1500); };
          if (d.readyState === 'complete') st(); else w.addEventListener('load', st);
        }
      } else if (when === 'konami') {
        var seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'], pos = 0;
        w.addEventListener('keydown', function (e) {
          if (typing(e)) return;
          var k = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
          pos = k === seq[pos] ? pos + 1 : (k === seq[0] ? 1 : 0);
          if (pos === seq.length) { pos = 0; go(); }
        });
      } else if (when === 'click') {
        d.addEventListener('click', function (e) {
          var t = e.target && e.target.closest && e.target.closest('[data-letterflock]');
          if (!t) return;
          e.preventDefault();
          var txt = t.getAttribute('data-letterflock');
          go({ text: txt && txt !== 'true' ? txt : base.text, origin: { x: e.clientX, y: e.clientY } });
        });
      } else if (when.indexOf('word:') === 0) {
        var secret = when.slice(5).toLowerCase(), buf = '';
        w.addEventListener('keydown', function (e) {
          if (!e.key || e.key.length !== 1 || typing(e)) return;
          buf = (buf + e.key.toLowerCase()).slice(-secret.length);
          if (buf === secret) { buf = ''; go(); }
        });
      }
    });
  }
  if (d && currentScript) {
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { autoInit(currentScript); });
    else autoInit(currentScript);
  }

  return { play: play, stop: stop, version: VERSION, isPlaying: function () { return !!active; }, defaultText: defaultText, defaultLang: pickLang,
    // the font file a message needs ('cyrl'), or '' when the built-in letters are enough
    fontFor: function (text, lang) { var s = scriptOf(text || defaultText(null, lang), pickLang(lang)); return s && s.file ? s.id.toLowerCase() : ''; },
    languages: Object.keys(HELLO).filter(function (k) { return k !== 'zh-hant'; }) };
};

const LetterFlock = factory(typeof window !== 'undefined' ? window : undefined);
export default LetterFlock;
export const play = LetterFlock.play;
export const stop = LetterFlock.stop;
export const isPlaying = LetterFlock.isPlaying;
export const defaultText = LetterFlock.defaultText;
export const languages = LetterFlock.languages;
export const fontFor = LetterFlock.fontFor;
export const version = LetterFlock.version;
