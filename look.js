/* The serious look, from the first transformation on. Three jobs, all done by the graphics chip (WebGL):
   1. forge: every ready-made picture is lit once when it is made (hard shadows, edge light, scratches).
   2. planets and skies are made the same way, once.
   3. the film layer: each frame gets glow, film colours, grain, bending light and the black and white impact frames.
   Without WebGL, or on a slow iPad, the game goes on with plain pictures. */
let toon = false; // true while something from the cartoon town is drawn inside the serious part
const film = () => size > 0 && !toon;
const LINE = '#06070d', DARKS = new Set(['#3b2a2e', '#1c1220', '#140f1c', '#2b2624']); // every old outline colour becomes one thin near-black
const edge = c => film() && DARKS.has(c) ? LINE : c, thin = w => film() ? w * .5 : w;
const fontOf = s => film() ? `italic 800 ${s}px "Avenir Next Condensed","Bahnschrift","Arial Narrow",Impact,sans-serif` : `700 ${s}px Gaegu,"Comic Sans MS",cursive`;

/* lights inside a picture: painted after the forge, so that they shine instead of being shaded */
let lamps = null;
function lamp(fn) { if (!lamps) return fn(); lamps.push([K.getTransform(), K.globalAlpha, fn]); }

const NOISE = `
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f2(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+17.1;a*=.5;}return s;}
float f3(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n3(p);p=p*2.03+17.1;a*=.5;}return s;}`;
const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}';
const FRAG = {
  forge: `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 s;uniform float q,mode,seed;uniform vec3 rim;${NOISE}
float solid(vec2 p){vec4 c=texture2D(t,p);float l=max(c.r,max(c.g,c.b))/max(c.a,.001);return c.a*smoothstep(.06,.12,l);}
void main(){
  vec4 c=texture2D(t,v);if(c.a<.004){gl_FragColor=vec4(0);return;}
  vec3 base=c.rgb/c.a;vec2 u=v*s/q,nb=vec2(0),nr=vec2(0);float occ=0.;
  for(int i=0;i<14;i++){float a=float(i)*.4488;vec2 d=vec2(cos(a),sin(a));
    for(int j=0;j<3;j++){float r=4.+float(j)*7.;float m=1.-solid(v+d*r*q/s);nb+=d*m;occ+=m;}
    for(int j=0;j<3;j++){float r=28.+float(j)*34.;nr+=d*(1.-texture2D(t,v+d*r*q/s).a);}}
  occ/=42.;float inkA=1.-solid(v)/max(c.a,.001);bool stone=mode>.5&&mode<1.5,gold=mode>1.5&&mode<2.5,cosmic=mode>2.5;
  vec2 grit=vec2(f2(u*.03+seed)-f2(u*.03+seed+vec2(.35,0)),f2(u*.03+seed)-f2(u*.03+seed+vec2(0,.35)));
  vec3 n=normalize(vec3(nb*.085+nr*.075+grit*(stone?1.9:.7),1.)),l=normalize(vec3(-.34,.74,.58));float d=dot(n,l),sp=max(dot(n,normalize(l+vec3(0,0,1))),0.);
  float lum=dot(base,vec3(.3,.59,.11));vec3 k=mix(vec3(lum),base,.9);
  float lit=smoothstep(.40,.45,d),top=smoothstep(.76,.81,d);
  float dirt=f2(u*.011+seed*3.),streak=n2(vec2(u.x*.06,u.y*.005)+seed);
  k*=.74+.42*dirt;k*=mix(.86,1.04,streak);
  vec3 o=k*mix(vec3(.23,.27,.42),vec3(1),lit)+k*top*vec3(.42,.38,.30);
  o*=mix(.66,1.12,smoothstep(0.,1.,v.y));
  float hair=clamp(solid(v)-solid(v+vec2(0,5.5)*q/s),0.,1.);
  if(stone){float cr=smoothstep(.49,.5,f2(u*.02+9.))-smoothstep(.5,.525,f2(u*.02+9.));o*=1.-cr*.6;o+=k*hair*.35;}
  else if(gold){float e=n.y*1.6+n.x*.5+(f2(u*.004+seed)-.5)*.5;o=k*(.42+.55*lit)+vec3(1.,.86,.56)*pow(sp,26.)*.55+k*smoothstep(.02,.16,e)*.5-k*smoothstep(.0,-.22,e)*.18;o+=vec3(1.,.93,.75)*hair*.5;}
  else{o+=vec3(.75,.82,.95)*pow(sp,60.)*.34+vec3(.62,.68,.78)*hair*(.25+lum*.5);
    float chip=smoothstep(.12,.34,occ)*smoothstep(.64,.70,n2(u*.11+seed))*smoothstep(.5,.62,f2(u*.02+5.));o=mix(o,vec3(.50,.54,.60)*(.35+.65*lit),chip*.75);
    float sc=smoothstep(.985,1.,sin(u.x*.35+u.y*.9+f2(u*.01)*22.))*smoothstep(.6,.72,f2(u*.013+2.));o+=sc*.10;}
  o=mix(o,vec3(.018,.022,.042),inkA*(1.-smoothstep(.1,.25,max(base.r,max(base.g,base.b)))));
  float r1=c.a*(1.-texture2D(t,v+vec2(.72,.52)*9.*q/s).a),r2=c.a*(1.-texture2D(t,v+vec2(-.85,.1)*6.*q/s).a);
  if(cosmic){float neb=f2(u*.0035+seed),w=f2(u*.006+neb*3.);vec3 deep=mix(vec3(.012,.018,.07),rim*.42,smoothstep(.42,.8,w))+base*smoothstep(.5,.85,neb)*.45;
    vec2 g=floor(u/9.);float st=step(.988,h1(g+seed))*smoothstep(.5,.0,length(fract(u/9.)-.5));deep+=st*vec3(1.,.95,.85)*1.3;
    o=deep*(.7+.6*lit)+rim*top*.22+base*lum*.12;o=mix(o,rim*1.05+.12,inkA*.85);o+=rim*(r1+r2)*1.1+rim*hair*.35;}
  else{o+=rim*r1*.95*(.4+lum*.8+.2)+mix(rim,vec3(.35,.5,.8),.7)*r2*.3;}
  gl_FragColor=vec4(clamp(o,0.,1.)*c.a,c.a);}`,

  planet: `precision highp float;varying vec2 v;uniform float kind,seed;uniform vec3 a,b,c,air;${NOISE}
float crater(vec3 p,float z){vec3 g=floor(p*z);float m=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int w=-1;w<2;w++){vec3 q=g+vec3(x,y,w);float r=h3(q+seed);if(r>.55){vec3 e=q+.5+.6*(vec3(h3(q+3.),h3(q+5.),h3(q+7.))-.5);float d=length(p*z-e)/(.22+.3*h3(q+9.));m+=smoothstep(1.,.75,d)*-.7+smoothstep(.25,.0,abs(d-1.))*.55;}}return m;}
void main(){
  vec2 p=(v*2.-1.)*1.12;float ang=atan(p.y,p.x),R=1.;if(kind>4.5)R=.86+.2*(n2(vec2(cos(ang),sin(ang))*1.7+seed)-.35)+.05*n2(vec2(cos(ang),sin(ang))*6.+seed);
  float r=length(p);vec3 L=normalize(vec3(-.62,.5,.5));
  if(r>R){float g=exp(-(r-R)*(kind>3.5&&kind<4.5?14.:34.))*(kind>4.5?0.:1.);float s=kind>3.5&&kind<4.5?1.:smoothstep(-.5,.8,dot(normalize(vec3(p,.2)),L));g*=s*smoothstep(1.12,1.06,r);gl_FragColor=vec4(air*g,g*.8);return;}
  vec2 e=p/R;float z=sqrt(max(0.,1.-dot(e,e)));vec3 n=vec3(e,z);float ti=.32;vec3 m=vec3(n.x*cos(ti)-n.y*sin(ti),n.x*sin(ti)+n.y*cos(ti),n.z)+seed*vec3(1.7,0.,.6);
  vec3 k;float spec=0.,night=0.,bump=0.;
  if(kind<.5||kind>4.5){float t=f3(m*3.);bump=crater(m,3.)+crater(m,7.)*.5+(f3(m*9.)-.5)*.7;k=mix(b,a,smoothstep(.3,.7,t));k*=1.+bump*.28;}
  else if(kind<1.5){float w=f3(m*vec3(2.4,7.,2.4));float y=m.y*c.x+w*.62;float t=.5+.5*sin(y*6.2+f3(m*vec3(5.,16.,5.))*2.2);k=mix(b,a,t);k=mix(k,a*1.25+.04,smoothstep(.72,1.,t)*.7);float sw=f3(m*vec3(7.,30.,7.)+w*4.);k*=.76+.5*sw;vec2 sp=vec2(n.x-.34,n.y+.3)*vec2(1.,1.9);float d=length(sp);if(c.y>.5){k=mix(k,b*vec3(1.1,.62,.45),smoothstep(.27,.19,d));k=mix(k,b*.55,smoothstep(.06,.0,abs(d-.25))*.6);}}
  else if(kind<2.5){float t=f3(m*2.1);float land=smoothstep(.515,.53,t);vec3 g=mix(vec3(.10,.26,.09),vec3(.46,.37,.20),smoothstep(.45,.68,f3(m*5.)));g=mix(g,vec3(.85,.9,.95),smoothstep(.72,.8,abs(m.y)+.12*f3(m*7.)));k=mix(mix(vec3(.008,.05,.16),vec3(.02,.16,.30),smoothstep(.4,.52,t)),g,land);spec=1.-land;night=land*smoothstep(.62,.75,n3(m*34.))*smoothstep(.45,.6,f3(m*6.));bump=(f3(m*9.)-.5)*land;float cl=smoothstep(.5,.72,f3(m*vec3(3.,5.,3.)+f3(m*4.)*1.5));k=mix(k,vec3(.92,.95,1.),cl*.88);spec*=1.-cl;}
  else if(kind<3.5){float t=f3(m*2.6);k=mix(b,a,smoothstep(.32,.68,t));k=mix(k,b*.42,smoothstep(.5,.62,f3(m*vec3(4.,8.,4.)+3.))*.7);bump=crater(m,4.)*.6+(f3(m*10.)-.5);k*=1.+bump*.25;k=mix(k,vec3(.9,.9,.93),smoothstep(.86,.92,abs(m.y)+.08*f3(m*9.)));}
  else{float t=f3(m*3.+f3(m*6.)*1.4),u=f3(m*11.);float h=smoothstep(.3,.75,t*.65+u*.4);k=mix(b*.75,a,h);k=mix(k,vec3(1.,.98,.9),smoothstep(.66,.9,h));k=mix(k,b*.30,smoothstep(.60,.70,f3(m*4.+8.))*.75);k*=.75+.55*pow(z,.5);k+=air*pow(1.-z,3.)*.9;gl_FragColor=vec4(clamp(k,0.,1.),1.);return;}
  float d=dot(n,L)+bump*.10,day=smoothstep(-.10,.42,d);vec3 o=k*(day*1.18+.025);o+=vec3(1.,.95,.8)*pow(max(dot(normalize(L+vec3(0,0,1)),n),0.),60.)*spec*.7;o+=vec3(1.,.72,.35)*night*(1.-smoothstep(-.15,.12,d))*.9;
  o+=air*pow(1.-z,2.6)*smoothstep(-.35,.5,dot(n,L))*(kind>4.5||kind<.5?.25:1.);float aa=smoothstep(1.,.992,r/R);gl_FragColor=vec4(clamp(o,0.,1.)*aa,aa);}`,

  sky: `precision highp float;varying vec2 v;uniform float seed,city,asp;uniform vec3 a,b,c,d;${NOISE}
void main(){vec2 p=vec2(v.x*asp,v.y);
  if(city>.5){float y=v.y;vec3 k=mix(d,c,smoothstep(.0,.30,y));k=mix(k,b,smoothstep(.22,.56,y));k=mix(k,a,smoothstep(.5,1.,y));
    float cl=0.;vec2 q=vec2(p.x*1.4,y*5.2/(0.55+y));float w=f2(q*1.2+seed);float t=f2(q*2.+w*1.6+seed);cl=smoothstep(.42,.72,t);float under=smoothstep(.0,.16,t-f2(q*2.+w*1.6+seed+vec2(0.,.13)));
    vec3 dark=mix(a*.55,b*.45,smoothstep(1.,.3,y));k=mix(k,dark,cl*.92);k+=(c*.75+d*.25)*under*cl*(1.-y)*1.15;
    float sm=smoothstep(.45,.8,f2(vec2(p.x*3.,y*1.6)+seed*2.));k=mix(k,a*.35,sm*smoothstep(.5,.0,y)*.55);gl_FragColor=vec4(k,1.);return;}
  vec2 q=p*1.55+seed;vec2 w=vec2(f2(q),f2(q+5.2));vec2 z=vec2(f2(q+w*2.4+1.7),f2(q+w*2.4+8.3));float t=f2(q+z*2.6);
  vec3 k=d*.55;k=mix(k,a,smoothstep(.34,.78,t)*.85);k=mix(k,b,smoothstep(.42,.9,z.x*z.x*1.7)*.8);k=mix(k,c,smoothstep(.55,.95,w.y*1.35)*.7);
  float dust=smoothstep(.45,.75,f2(q*2.3+z*1.5+3.));k*=mix(1.,.28,dust);k*=.35+1.25*smoothstep(.25,.8,t);
  float fine=f2(q*7.+z*4.);k*=.72+.56*fine;
  gl_FragColor=vec4(k,1.);}`,

  bright: `precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 s;void main(){vec3 c=vec3(0);for(int x=0;x<2;x++)for(int y=0;y<2;y++)c+=texture2D(t,v+(vec2(x,y)-.5)*2./s).rgb;c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.66,1.,l),1.);}`,
  blur: `precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.2;c+=(texture2D(t,v+d*1.4).rgb+texture2D(t,v-d*1.4).rgb)*.2;c+=(texture2D(t,v+d*3.3).rgb+texture2D(t,v-d*3.3).rgb)*.13;c+=(texture2D(t,v+d*5.2).rgb+texture2D(t,v-d*5.2).rgb)*.07;gl_FragColor=vec4(c,1.);}`,
  film: `precision highp float;varying vec2 v;uniform sampler2D t,b1,b2;uniform vec2 s,at,hole;uniform float time,ink,inv,red,blur,lens,shock,wave,sat,dark,chroma;uniform vec3 tint;${NOISE}
vec3 pick(vec2 u){return texture2D(t,clamp(u,.001,.999)).rgb;}
void main(){
  float asp=s.x/s.y;vec2 u=v;
  if(lens>0.){vec2 d=(u-hole)*vec2(asp,1.);float r=length(d);float k=lens*.035/(r*r+.012);float a=k*.22;d*=1.-min(.92,k*.35);d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;u=hole+d/vec2(asp,1.);}
  if(wave>0.){vec2 d=(u-at)*vec2(asp,1.);float r=length(d);float w=(r-shock);u-=normalize(d+.0001)/vec2(asp,1.)*exp(-w*w*220.)*wave*.05;}
  vec2 dir=u-at;vec3 c;
  if(blur>0.){c=vec3(0);float j=h1(v*s+time);for(int i=0;i<10;i++){c+=pick(u-dir*blur*.22*((float(i)+j)/10.));}c*=.1;}
  else{float ca=chroma*.004+.0007;vec2 o=(v-.5)*ca;c=vec3(pick(u+o).r,pick(u).g,pick(u-o).b);}
  if(ink>0.){
    vec2 e=1.6/s;float l00=dot(pick(u-e),vec3(.33)),l11=dot(pick(u+e),vec3(.33)),l10=dot(pick(u+vec2(e.x,-e.y)),vec3(.33)),l01=dot(pick(u+vec2(-e.x,e.y)),vec3(.33));float g=abs(l00-l11)+abs(l10-l01);
    vec2 d=(v-at)*vec2(asp,1.);float r=length(d),a=atan(d.y,d.x);float fr=floor(time*2.);float ray=n2(vec2(a*26.,fr*3.+r*.6))*.62+n2(vec2(a*70.,fr))*.38;float rays=smoothstep(.56,.60,ray+(r-.62)*.22);
    float lum=dot(c,vec3(.36,.46,.18));float brush=n2(vec2(v.x*asp*90.,v.y*14.)+fr)*.10;
    float w=smoothstep(.30,.33,lum+brush-.05);w=max(w,smoothstep(.10,.16,g)*.0);w=mix(w,1.-w,smoothstep(.16,.24,g)*.85);w=mix(w,1.,rays*smoothstep(.22,.55,r));
    w=mix(w,1.-w,inv);vec3 k=mix(vec3(.015,.015,.02),vec3(.97),w);k=mix(k,mix(vec3(.02,.0,.01),vec3(.86,.04,.07),w),red);c=mix(c,k,ink);gl_FragColor=vec4(c,1.);return;}
  vec3 bl=texture2D(b1,u).rgb*.42+texture2D(b2,u).rgb*.55;c=c+bl*(1.-c*.65);
  float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c*=tint;c=mix(c,c*c*(3.-2.*c),.42);c+=vec3(.004,.008,.022)*(1.-l);
  float vg=smoothstep(1.25,.35,length((v-.5)*vec2(1.15,1.25)));c*=mix(.52,1.,vg)*(1.-dark);
  c+=(h1(v*s+fract(time)*91.)-.5)*.035;gl_FragColor=vec4(c,1.);}`,
  last: `precision mediump float;uniform sampler2D t,eye;uniform float fire;varying vec2 v;void main(){float k=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 e=texture2D(eye,v+vec2(float(x)/64.,float(y)/36.)*1.1).rg;k+=clamp((e.r+.02)/(e.g+.02),.05,1.);}k/=9.;vec3 c=texture2D(t,v).rgb;float l=dot(c,vec3(.3,.59,.11)),hot=fire*smoothstep(.55,.95,l)*smoothstep(-.06,.03,c.r-c.b);
    gl_FragColor=vec4(mix(c*k,vec3(pow(k,.45),k*.92,k*k*.7)*l,hot*(1.-k)),1.);}`, // what is dimmed cools down like fire: white, yellow, orange
  // the flash guard: like sunglasses: r = how bright this area may be now (darker at once, brighter slowly, so nothing can flicker), g = how bright it is
  guard: `precision mediump float;uniform sampler2D t,was;uniform vec2 s;uniform float rate;varying vec2 v;
  void main(){float l=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)l+=dot(texture2D(t,v+(vec2(float(i),float(j))-1.5)*.25/s*1.6).rgb,vec3(.25,.65,.1));l/=16.;float p=texture2D(was,v).r,d=l-p;d*=d<0.?max(rate,.75):rate;d=abs(l-p)<.012?l-p:d;gl_FragColor=vec4(p+d,l,0.,1.);}`,
};

function lens(canvas, opts) { // a small WebGL helper: programs are made the first time they are used
  const gl = canvas.getContext('webgl', opts); if (!gl) return null; const progs = {}, buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  gl.getExtension('KHR_parallel_shader_compile'); // making a program can take seconds, so `warm` starts it early, in the background, and nobody waits until it is needed
  const make = n => { if (progs[n]) return progs[n]; const p = gl.createProgram(), sh = [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG[n]]].map(([k, src]) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); return s; }); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return progs[n] = { p, at: {}, sh }; };
  const prog = n => { const q = make(n); if (q.sh) { if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) { delete progs[n]; throw Error(n + ': ' + q.sh.map(s => gl.getShaderInfoLog(s)).join(' ')); } q.sh = null; } return q; };
  const run = (n, vals, w, h, to = null) => { const q = prog(n); gl.useProgram(q.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.viewport(0, 0, w, h); let unit = 0; for (const k in vals) { const l = q.at[k] ??= gl.getUniformLocation(q.p, k), x = vals[k]; if (x instanceof WebGLTexture) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(l, unit++); } else if (x.length === 3) gl.uniform3fv(l, x); else if (x.length === 2) gl.uniform2fv(l, x); else gl.uniform1f(l, x); } gl.drawArrays(gl.TRIANGLES, 0, 3); };
  return { gl, tex, run, warm: l => l.forEach(make) };
}
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);

/* ---------- 1 and 2: pictures made once ---------- */
let lab, labTex; // the workbench. It is made when the first serious picture is needed
function bench() { if (lab === undefined) { const c = document.createElement('canvas'); try { lab = lens(c, { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (lab) { lab.c = c; labTex = lab.tex(); c.addEventListener('webglcontextlost', () => { lab = null; }); } } catch { lab = null; } } return lab; }
function bake(n, vals, w, h) { const l = bench(); if (!l) return null; if (l.c.width !== w || l.c.height !== h) { l.c.width = w; l.c.height = h; } try { l.run(n, vals, w, h); return l.c; } catch (e) { console.warn(e.message); lab = null; return null; } }
const RIMS = ['#ff8a4a', '#ff7a3a', '#5fe8d0', '#b8a8ff', '#7fd0ff', '#b79aff', '#ffc070', '#8fb8ff']; // the colour of the light behind everything, one for each size
const MATS = [[/^(glow|stars|neb|galaxy|crack|orb|rung|sky|line|man|th-|town|sh-|mob-imp|foe-(flare|ember)|pilot|w-corn)/, -1], [/^m\d7|^cat-cloak|^beast-centi/, 3], [/^atl|rock|^king-shell/, 1], [/^sol/, 2]];
const matOf = key => { for (const [r, m] of MATS) if (r.test(key)) return m; return 0; };
function forge(c, q, key) { // lights picture `c`, which was painted flat
  const mode = matOf(key); if (mode < 0 || !bench()) return; const { gl } = lab; gl.bindTexture(gl.TEXTURE_2D, labTex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  let seed = 7; for (const ch of key) seed = (seed * 31 + ch.charCodeAt(0)) % 97; const rim = mode === 3 ? key.startsWith('m1') || key.startsWith('beast') ? '#ff5aa8' : key.startsWith('m0') ? '#5fc0ff' : '#a070ff' : RIMS[S.n ?? 0];
  const out = bake('forge', { t: labTex, s: [c.width, c.height], q, mode, seed, rim: rgb(rim) }, c.width, c.height); if (!out) return; const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'copy'; x.drawImage(out, 0, 0); x.globalCompositeOperation = 'source-over';
}
const WORLDS = { // kind, light colour, dark colour, bands and storm, air
  mercury: [0, '#a89d92', '#5a524c', [0, 0, 0], '#554c46'], moon: [0, '#b9b6bd', '#66636f', [0, 0, 0], '#4a4a58'], rock: [5, '#7d7068', '#3a322e', [0, 0, 0], '#000000'],
  venus: [1, '#e8c07a', '#a8662a', [2.2, 0, 0], '#ffcf8a'], jupiter: [1, '#e6cba6', '#96583a', [5.5, 1, 0], '#ffbf8a'], saturn: [1, '#e8cf98', '#a87f48', [7, 0, 0], '#ffdf9a'], uranus: [1, '#a6e4e6', '#4f9fb0', [2.4, 0, 0], '#a0f4ff'], neptune: [1, '#5a86ea', '#1c2f86', [3.4, 1, 0], '#6fa4ff'],
  earth: [2, '#3f8fd0', '#123a70', [0, 0, 0], '#5fb4ff'], mars: [3, '#c8693c', '#7a3018', [0, 0, 0], '#ff9a6a'],
  sun: [4, '#ffb83a', '#d8480a', [0, 0, 0], '#ff7a1a'], blue: [4, '#9fd4ff', '#2458d8', [0, 0, 0], '#4f9aff'], red: [4, '#ff8a4a', '#9a1408', [0, 0, 0], '#ff3a14'], white: [4, '#fff4d0', '#d8a050', [0, 0, 0], '#ffe0a0'],
};
const worldPics = location.protocol.startsWith('http') ? Object.fromEntries(Object.keys(WORLDS).map(k => { const i = new Image(); i.src = `worlds/${k}.webp`; return [k, i]; })) : {}; // the planets, painted beforehand: working one out takes some computers 6 seconds. Not from a plain file, because browsers do not let the film layer read those
function paintWorld(kind) { // a planet with a radius of 500, lit from the top left. False without WebGL
  const [t, a, b, c, air] = WORLDS[kind], n = 640, ready = worldPics[kind], o = ready?.complete && ready.naturalWidth ? ready : bake('planet', { kind: t, seed: kind.charCodeAt(0) % 11 + kind.length, a: rgb(a), b: rgb(b), c, air: rgb(air) }, n, n); if (!o) return false;
  const ring = front => { K.save(); K.rotate(-.35); for (let i = 0; i < 30; i++) { const q = 640 + i * 8.4, s = seeded(i * 131 + 7)(); if (i > 17 && i < 21) continue; K.beginPath(); K.ellipse(0, 0, q, q * .23, 0, front ? 0 : PI, front ? PI : PI * 2); ink(8.8, `rgba(${200 + s * 40},${165 + s * 50},${110 + s * 50},${.35 + s * .6})`); } K.restore(); };
  if (kind === 'saturn') ring(false); K.drawImage(o, -560, -560, 1120, 1120); if (kind === 'saturn') ring(true); return true;
}
function backdrop(key, cols, seed, city = 0) { // the sky fills the view and slides a little when the camera moves
  const w = cam.w * 1.16, h = cam.h * 1.16, W = 960, H = Math.round(clamp(W * cam.h / cam.w, 420, 1400)), k = `sky-${key}-${Math.round(H / 60)}`;
  if (!pics.has(k)) { if (spare !== null) { if (spare <= 0) { late = true; return; } spare = 0; } const o = bake('sky', { seed, city, asp: W / H, a: rgb(cols[0]), b: rgb(cols[1]), c: rgb(cols[2]), d: rgb(cols[3]) }, W, H); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); if (o) x.drawImage(o, 0, 0); else { const s = x.createLinearGradient(0, 0, 0, H); cols.forEach((q, i) => s.addColorStop(i / 3, q)); x.fillStyle = s; x.fillRect(0, 0, W, H); } pics.set(k, c); }
  const slide = clamp(cam.x / 40000, -.5, .5) * cam.w * .14; K.drawImage(pics.get(k), cam.x - cam.w * .08 - slide, cam.y - cam.h * .08, w, h);
}

/* ---------- 3: the film layer ---------- */
const filmCv = $('#film'), FX0 = { ink: 0, inv: 0, red: 0, blur: 0, lens: 0, shock: 0, wave: 0, sat: 1, dark: 0, chroma: 0, x: 0, y: 0, hx: 0, hy: 0, cut: false, melt: 0, rise: .45 }; // x, y and hx, hy are places in the game world
let eyeT = -9, wasPlanned = false, FX = { ...FX0, x: null }, rig, filmOff = false, wave0 = null, inks = [];
function rigUp() {
  if (rig !== undefined) return rig; try { rig = lens(filmCv, { alpha: false, antialias: false }); } catch { rig = null; } if (!rig) return rig = null; const { gl } = rig; rig.src = rig.tex(); rig.at = [];
  filmCv.addEventListener('webglcontextlost', () => { rig = null; showFilm(false); }); return rig;
}
function showFilm(on) { if (filmCv.hidden === !on) return; filmCv.hidden = !on; cv.style.opacity = on ? 0 : 1; }
const TINTS = [[1, 1, 1], [1.05, .97, .95], [.93, 1.02, 1.04], [1, .97, 1.05], [.95, 1, 1.06], [1.01, .97, 1.06], [1.07, 1, .92], [.98, .97, 1.09]];
function filmFrame(W, H) { // called after everything has been drawn
  if (!size || filmOff || !rigUp()) { showFilm(false); FX = { ...FX0, x: null }; return; }
  const { gl, run } = rig, w = Math.max(2, W >> 2), h = Math.max(2, H >> 2); if (filmCv.width !== W || filmCv.height !== H) { filmCv.width = W; filmCv.height = H; for (const a of rig.at) { gl.deleteFramebuffer(a.f); gl.deleteTexture(a.t); } rig.at = [0, 1, 2, 3].map(i => { const q = i > 1 ? 3 : 1, ww = Math.ceil(w / q), hh = Math.ceil(h / q), t = rig.tex(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ww, hh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w: ww, h: hh }; }); }
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, rig.src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  const [a, b, c, d] = rig.at; run('bright', { t: rig.src, s: [w, h] }, a.w, a.h, a.f); run('blur', { t: a.t, d: [1 / a.w, 0] }, b.w, b.h, b.f); run('blur', { t: b.t, d: [0, 1 / a.h] }, a.w, a.h, a.f); run('blur', { t: a.t, d: [1.4 / c.w, 0] }, c.w, c.h, c.f); run('blur', { t: c.t, d: [0, 1.4 / c.h] }, d.w, d.h, d.f); run('blur', { t: d.t, d: [2.6 / c.w, 0] }, c.w, c.h, c.f); run('blur', { t: c.t, d: [0, 2.6 / c.h] }, d.w, d.h, d.f);
  if (!rig.eye) rig.eye = [[64, 36], [64, 36], [2, 2]].map(([ew, eh]) => { const t = rig.tex(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ew, eh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f }; });
  inkStep(); if (wave0) { const k = (clock - wave0.t) / .7; if (k > 1 || k < 0) wave0 = null; else { FX.wave = (1 - k) * wave0.s; FX.shock = k * 1.3; if (FX.x === null) { FX.x = wave0.x; FX.y = wave0.y; } } }
  const uv = (x, y) => [(x - cam.x) / cam.w, 1 - (y - cam.y) / cam.h], at = FX.x === null ? [.5, .5] : uv(FX.x, FX.y);
  const soft = !!S.scene?.full, E = rig.eye, planned = inks.length > 0 || clock < lastFlash + .02; if (soft && (E[2].w !== W || E[2].h !== H)) { E[2].w = W; E[2].h = H; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, E[2].t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); }
  run('film', { t: rig.src, b1: a.t, b2: d.t,  s: [W, H], at, hole: uv(FX.hx, FX.hy), time: clock % 600, ink: FX.ink, inv: FX.inv, red: FX.red, blur: calm ? 0 : FX.blur, lens: FX.lens, shock: FX.shock, wave: calm ? 0 : FX.wave, sat: FX.sat, dark: FX.dark, chroma: FX.chroma + (ultimate() ? Math.min(1.5, shake) * .8 : 0), tint: TINTS[S.n ?? 0] }, W, H, soft ? rig.eye[2].f : null);
  if (soft) { const cut = FX.cut || planned || wasPlanned || eyeT < clock - .3, gone = clamp(clock - eyeT, 0, .1); [E[0], E[1]] = [E[1], E[0]]; run('guard', { t: E[2].t, was: E[1].t, s: [64, 36], rate: cut ? 1 : 1 - Math.exp(-gone / (calm ? .9 : FX.rise)) }, 64, 36, E[0].f); run('last', { t: E[2].t, eye: E[0].t, fire: FX.ink || FX.sat < .5 || FX.rise < .3 ? 0 : 1 }, W, H); eyeT = clock; wasPlanned = planned; }
  showFilm(true); FX = { ...FX0, x: null };
}
/* An impact frame: the picture turns to ink for a moment. White on black, then black on white, then back to colour.
   All full-screen flashes share one clock (`lastFlash`), so there are never more than one in a second, and none with reduced motion. */
function impact(x, y, o = {}) { wave0 = { x, y, t: clock, s: o.wave ?? 1 }; if (calm || clock - lastFlash < 1.05) return false; lastFlash = clock; inks = [{ x, y, t: clock, a: o.a ?? .085, b: o.b ?? .1, red: o.red ?? 0 }]; return true; }
function inkStep() { const i = inks[0]; if (!i) return; const t = clock - i.t; if (t > i.a + i.b || t < 0) { inks = []; return; } FX.ink = 1; FX.inv = t < i.a ? 0 : 1; FX.red = i.red && t >= i.a ? 1 : 0; FX.x = i.x; FX.y = i.y; }

/* ---------- the city, the sky and the light of the serious part ---------- */
const TOWER = ['#2a3246', '#34303c', '#22323c', '#3a343a', '#2c3a40', '#403a3a'], NEON = ['#ff4a5f', '#4fd8ff', '#ffb03a', '#c58aff', '#5fffb0'];
function paintTower(b, w, h) { // steel and glass at dusk, with some of the lights on
  const r = seeded(Math.round(b.x) * 7 + 13), glass = r() < .55, neon = NEON[Math.floor(r() * 5)], g0 = K.createLinearGradient(0, 0, w, 0);
  for (const [x, t] of [[.2, 150], [.72, 110], [.5, 60]]) { kl([[w * x, 0], [w * x, -t]], LINE, 9); kl([[w * x - 14, -t * .5], [w * x + 14, -t * .5]], LINE, 5); if (t > 100) { glow(w * x, -t, 26, '#ff3a2dcc'); ke(w * x, -t, 5, 5, '#ffb0a0', 0); } } kr(w * .3, -46, w * .3, 50, '#1b202c', 0, 6); kr(w * .66, -30, w * .2, 34, '#232937', 0, 6);
  g0.addColorStop(0, b.c); g0.addColorStop(.8, b.c); g0.addColorStop(1, '#0c0f18'); kr(0, 0, w, h, g0, 0, 8, LINE); K.fillStyle = '#05070f'; for (let i = 0; i < w * h / 26000; i++) { K.globalAlpha = .1 + r() * .15; K.fillRect(r() * w, r() * h, 6 + r() * 50, 40 + r() * 260); } K.globalAlpha = 1;
  if (glass) for (const p of b.win) { K.fillStyle = '#0a1220'; K.fillRect(p.x - 6, p.y - 12, 60, 84); }
  for (const p of b.win) { const on = r() < .36, c = r() < .7 ? '#ffc46a' : '#a8dcff'; if (on) { K.globalAlpha = .55 + r() * .45; K.fillStyle = c; K.fillRect(p.x, p.y, 48, 60); K.globalAlpha = .4; K.fillStyle = '#2a1408'; K.fillRect(p.x, p.y + 34 + r() * 14, 48, 26); K.globalAlpha = 1; } else { const q = K.createLinearGradient(0, p.y, 0, p.y + 60); q.addColorStop(0, '#3f4f74'); q.addColorStop(1, '#0e1424'); K.fillStyle = q; K.fillRect(p.x, p.y, 48, 60); } K.fillStyle = '#080a12'; K.fillRect(p.x + 22, p.y, 4, 60); }
  for (let y = 78; y < h - 60; y += 92 * 5) { kr(-8, y, w + 16, 16, '#4a5266', 0, 5); K.fillStyle = '#05070f77'; K.fillRect(0, y + 18, w, 16); } for (const x of [0, w * .5 - 7, w - 14]) { K.fillStyle = '#ffffff10'; K.fillRect(x, 0, 14, h); }
  const q = K.createLinearGradient(0, h * .45, 0, h); q.addColorStop(0, '#05070f00'); q.addColorStop(1, '#05070fd0'); K.fillStyle = q; K.fillRect(0, 0, w, h); K.fillStyle = '#ff8a4abb'; K.fillRect(w - 9, 0, 7, h); K.fillStyle = '#ffb07a55'; K.fillRect(0, 0, w, 7);
  K.font = fontOf(44); const z = Math.min(46, 44 * (w - 70) / K.measureText(b.sign).width); kr(16, 22, w - 32, 60, '#080a12', 4, 6); K.save(); K.shadowColor = neon; K.shadowBlur = 26; kt(b.sign, w / 2, 53 + z * .34, z, neon); K.restore(); kt(b.sign, w / 2, 53 + z * .34, z, '#ffffffbb');
}
const HAZE = [['#4a2a4a', .26, 0], ['#2c1c38', .5, 200], ['#170f22', .72, 420]];
function filmCity(p) { // p: how much of the city is smashed. The sky goes from dusk to fire
  backdrop('dusk', ['#141a40', '#5a3560', '#e0683a', '#ffb060'], 3, 1); if (p > .02) see(p, () => backdrop('fire', ['#0a0712', '#3a0f1c', '#b02c14', '#ff7a2a'], 9, 1)); const gx = cam.x + cam.w * .66, gy = 380; lit(() => { glo(gx, gy, 2200, '#ff7a2a', .75); glo(gx, gy, 620, '#ffd9a0', .8); });
  for (const [c, f, h] of HAZE) { const o = cam.x * (1 - f), a = Math.floor((cam.x - o) / 4000), b = Math.floor((cam.x + cam.w - o) / 4000); for (let i = a; i <= b; i++) art('line' + c, [o + i * 4000, GY - 2300, 4002, 2360], () => { K.translate(o + i * 4000, 0); const r = seeded(h + 31); for (let x = 0; x < 4000;) { const w = 110 + r() * 240, t = 500 + r() * (1700 - h * 1.6), ww = Math.min(w, 4002 - x) + 2; K.fillStyle = c; K.fillRect(x, GY - t, ww, t + 60); if (r() < .5) K.fillRect(x + ww * .2, GY - t - 60 - r() * 60, ww * .5, 130); if (r() < .4) K.fillRect(x + w / 2 - 5, GY - t - 260, 9, 270); K.fillStyle = '#ffb07a40'; K.fillRect(x + ww - 7, GY - t, 5, t); K.fillStyle = '#ffce8a'; for (let n = 0; n < 26; n++) { K.globalAlpha = .15 + r() * .5; K.fillRect(x + 12 + Math.floor(r() * (w - 30) / 18) * 18, GY - Math.floor(r() * t / 34) * 34, 9, 14); } K.globalAlpha = 1; x += w; } const q = K.createLinearGradient(0, GY - 900, 0, GY + 60); q.addColorStop(0, '#ff7a3a00'); q.addColorStop(1, '#ff8a4a66'); K.globalCompositeOperation = 'source-atop'; K.fillStyle = q; K.fillRect(0, GY - 900, 4002, 960); }, .28); }
  for (let i = 0; i < 3; i++) { const x = cam.x + ((i * 3700 + 900 - cam.x * .5) % (cam.w + 3000) + cam.w + 3000) % (cam.w + 3000) - 1500; for (let n = 0; n < 9; n++) { const q = (n / 9 + clock * .02) % 1; see((1 - q) * .5 * Math.min(1, q * 6) * (.3 + p), () => glo(x + sin(q * 5 + i) * 220 + q * 600, 300 - q * 2300, 260 + q * 520, '#1a1018', 1)); } }
}
function filmStreet() { const x = cam.x - 200, w = cam.w + 400, q = K.createLinearGradient(0, GY + 46, 0, GY + 700); q.addColorStop(0, '#3a2c34'); q.addColorStop(.3, '#17151f'); q.addColorStop(1, '#07080e'); K.fillStyle = '#4a4048'; K.fillRect(x, GY - 6, w, 54); K.fillStyle = '#ff9a5a55'; K.fillRect(x, GY - 6, w, 7); K.fillStyle = q; K.fillRect(x, GY + 46, w, 4000); lit(() => { see(.4, () => at(cam.x + cam.w * .66, GY + 90, 0, 1, () => { K.scale(1, .16); glo(0, 0, 2400, '#ff7a3a'); })); }); K.fillStyle = '#c9a04a88'; for (let n = Math.floor(x / 150) * 150; n < x + w; n += 150) K.fillRect(n, 768, 84, 7); }
const SPACE = { abyss: ['#0c5866', '#0b3a62', '#1a7a68', '#01060c'], lunar: ['#3a3f8a', '#5a3a86', '#8a90c8', '#04040f'], eclipse: ['#7a1a2a', '#3a1450', '#c2502a', '#060208'], earth: ['#1c4a9c', '#0f7a8a', '#5a3aa0', '#03060f'], planet: ['#7a2f9a', '#b04a5a', '#ff9a4a', '#08041a'], star: ['#c2461a', '#ffb04a', '#8a1f3a', '#1a0508'], solar: ['#5a2fd0', '#d0307a', '#2a8aff', '#05020f'] };
function filmStars() { // three depths of small stars, and a few that sparkle
  for (const [n, q, p] of [['a', 1, .06], ['b', 1.6, .14]]) { const s = cam.w * .62 * q, ox = ((-cam.x * p) % s + s) % s, oy = ((-cam.y * p) % s + s) % s; for (let x = cam.x - s + ox - s; x < cam.x + cam.w; x += s) for (let y = cam.y - s + oy - s; y < cam.y + cam.h; y += s) if (x + s > cam.x && y + s > cam.y) at(x, y, 0, s / 900, () => art('stars' + n, [0, 0, 900, 900], () => { const r = seeded(n === 'a' ? 71 : 913); for (let i = 0; i < 520; i++) { const z = .35 + Math.pow(r(), 7) * 1.9, X = r() * 900, Y2 = r() * 900, c = ['#ffffff', '#bcd6ff', '#ffe2ba', '#ffffff'][Math.floor(r() * 4)]; K.globalAlpha = .35 + r() * .65; if (z > 1.55) { glow(X, Y2, z * 7, c + '77'); kl([[X - z * 6, Y2], [X + z * 6, Y2]], c + '66', .7); kl([[X, Y2 - z * 6], [X, Y2 + z * 6]], c + '66', .7); } ke(X, Y2, z, z, c, 0); } K.globalAlpha = 1; }, 1.2)); }
}
function filmSun(x, y, r, broken) { lit(() => { if (still) return glo(x, y, r * 1.2, '#ff8a3a'); glo(x, y, r * 2.7, '#ff6a1a', .95); glo(x, y, r * 1.5, '#ffb04a', .8); for (let i = 0; i < 22; i++) { const a = i * .2856 + clock * .03, l = r * (1.35 + .5 * sin(i * 2.3 + clock * .9)), w = .03 + (i % 3) * .018; K.beginPath(); K.moveTo(x + cos(a - w) * r * .9, y + sin(a - w) * r * .9); K.quadraticCurveTo(x + cos(a + .06) * l * .8, y + sin(a + .06) * l * .8, x + cos(a + .12) * l, y + sin(a + .12) * l); K.quadraticCurveTo(x + cos(a + .1) * l * .75, y + sin(a + .1) * l * .75, x + cos(a + w) * r * .9, y + sin(a + w) * r * .9); K.fillStyle = '#ff8a2a44'; K.fill(); } }); orb('sun', x, y, r); cracks(x, y, r, Math.min(4, Math.ceil(broken * 4)), '#ffffff'); if (broken > .6) lit(() => glo(x, y, r * (.5 + broken * .8), '#ffffff', broken)); }
function filmRays(x, y, r, cols, turn, n) { // instead of the rainbow behind a transformation: darkness with blades of light
  const q = K.createRadialGradient(x, y, 0, x, y, r * .6); q.addColorStop(0, cols[0]); q.addColorStop(.35, cols[2] ?? cols[1]); q.addColorStop(1, '#04050c'); see(.5, () => { K.fillStyle = q; K.fillRect(x - r, y - r, r * 2, r * 2); });
  lit(() => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + turn * (i % 2 ? .7 : -.4) + (i * 7 % 5) * .1, w = .006 + (i * 13 % 7) * .004; K.beginPath(); K.moveTo(x, y); K.lineTo(x + cos(a - w) * r, y + sin(a - w) * r); K.lineTo(x + cos(a + w) * r, y + sin(a + w) * r); K.closePath(); K.fillStyle = cols[i % cols.length] + (i % 3 ? '38' : '66'); K.fill(); } glo(x, y, r * .22, '#ffffff', .5); });
}
let ghost; // pictures that melt into the next one: for very fast fists (FX.melt, in seconds), and in every cutscene when there is no film layer to guard against flicker
function softFrame(dt, W, H) { if (!S.scene?.full || FX.cut || !FX.melt && !filmOff && rig !== null) { ghost = null; return; } const same = ghost && ghost.width === W && ghost.height === H; if (!same) { ghost = document.createElement('canvas'); ghost.width = W; ghost.height = H; } g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (same) { g.globalAlpha = Math.exp(-dt / (FX.melt || .11)); g.drawImage(ghost, 0, 0); g.globalAlpha = 1; } const x = ghost.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(cv, 0, 0); g.restore(); }
setTimeout(() => { if (bench()) { lab.warm(['forge', 'sky']); bake('forge', { t: labTex, s: [8, 8], q: 1, mode: 0, seed: 1, rim: [1, 1, 1] }, 8, 8); } rigUp()?.warm(['bright', 'blur', 'film', 'guard', 'last']); }, 400);
