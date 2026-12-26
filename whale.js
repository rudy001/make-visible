'use strict';
window.Whale=(()=>{
const TRAILV=`out vec2 markUV;
out vec4 tint;
float rg(float a){vec3 v=fract(a*vec3(.11513,.1067,.97541));v+=dot(v,v.yxz+14.2);return fract((v.x+v.z)*v.y);}
void main(){
  float i=float(gl_InstanceID)+1.;
  float r=rg(i*3.+2.),b=rg(i*3.+1.);
  float f=fract(rg(i*3.)+t*(.159+.05*r));
  float u=rg(i*3.+5.);
  float seed=i*11.;
  float h=mix(-1.,1.,r);
  vec3 p=vec3(-1.45+4.68*u,.9-.52*u,.35+.4*r);
  p.x+=f*(2.7+1.7*b)-2.3*f*f+.42*sin(f*8.+t+seed)*f;
  p.y+=f*(1.95+1.55*r)+.78*sin(f*6.+t*.66+u*3.)*f;
  p.z+=3.3*f*sin(f*4.+u*5.)+f*f*4.*(r-.47);
  p=basis*p;
  float z=12.-p.z;
  float s=(.028+.116*pow(b,3.)+.133*pow(b,19.))*(.47+.82*f);
  vec2 coord=vec2((gl_VertexID==1||gl_VertexID==2||gl_VertexID==4)?1.:0.,(gl_VertexID==2||gl_VertexID==4||gl_VertexID==5)?1.:0.);
  vec2 corners=coord-.5;
  float ang=.36*h+.32*sin(5.*f+t*.88+seed);
  vec2 offset=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*corners;
  vec2 xy=(p.xy+s*offset)*12.*framing.xy+framing.zw*z;
  gl_Position=vec4(xy,z*1.04-1.05,z);
  markUV=vec2(coord.x,1.-coord.y);
  float energy=smoothstep(.04,.27,f)*(1.-smoothstep(.72,1.,f))*(.48+.52*b);
  tint=vec4(mix(vec3(.39,.81,1.),vec3(1.,.806,.435),step(.79,r)),energy*smoothstep(.08,.94,night));
}
`;
const TRAILF=`in vec2 markUV;
in vec4 tint;
out vec4 frag;
uniform sampler2D ink;
void main(){
  float mark=texture(ink,markUV).r;
  float shine=.10*exp(-12.*dot(markUV-.5,markUV-.5));
  frag=vec4(tint.rgb,(mark+shine)*tint.a);
}
`;
const SHOAL=`// Different depth bands keep the shoal distant from the animal.
out vec3 color;
float H(float a){vec3 p=fract(a*vec3(.113,.127,.171));p+=dot(p,p.yxz+24.04);return fract((p.x+p.z)*p.y);}
vec3 path(float key,float u){
 float school=step(.52,H(key*5.+4.));
 float r=H(key*5.+1.),d=H(key*5.+2.);
 float x=(fract(u+.23*d)-.5)*2.7;
 float y=-.54+.18*sin(4.*x+t*.51+1.1*school)+.17*(r-.5)+.06*sin(t*.9+key);
 float z= -5.6+3.7*d;
 if(school>.5){y=.4+.094*cos(4.3*x-t*.49)+.19*(r-.5);x=.86*x+.87;z-=3.7;}
 return vec3(x*aspect,y,z);
}
void main(){
 float i=float(gl_InstanceID)+1.;
 float a=H(i*5.+3.), b=H(i*5.+2.);
 float u=.5+.37*sin(i*63.16)*sin(i*.47)+.18*a-.026*t;
 vec3 p=path(i,u);
 vec2 along=normalize(path(i,u+.001).xy-p.xy),up=vec2(-along.y,along.x);
 float z=p.z;
 vec2 pts[12]=vec2[12](vec2(-1.,0),vec2(-.36,.23),vec2(.67,0),vec2(-1.,0),vec2(-.36,-.2),vec2(.67,0),
   vec2(.49,0),vec2(1.,.36),vec2(.8,0),vec2(.49,0),vec2(1.,-.36),vec2(.8,0));
 vec2 local=pts[gl_VertexID];local.y+=.086*sin(i*5.+t*9.)*smoothstep(.3,1.,local.x);
 float r=.0021+.0046*b+.0066*a*a;
 vec2 screen=p.xy+r*(along*local.x+up*local.y);
 gl_Position=vec4(screen.x/aspect,screen.y,.976+.002*b,1.);
 float blink=pow(.5+.5*sin(t*2.4+i*75.+local.y),9.);
 vec3 deep=mix(vec3(.025,.172,.232),vec3(.009,.054,.106),night);
 float warm=step(.84,H(6.*i));
 color=deep+(.19+.73*blink)*mix(vec3(.34,.64,.68),vec3(.97,.68,.29),warm)*(.45+.59*b)*(.72+local.y);
}

`;
const VS=`layout(location=0) in vec3 xyz;
layout(location=1) in vec3 du;
layout(location=2) in vec3 dv;
layout(location=3) in vec2 spec;
out vec3 P,world,normal;
out vec2 uv;
vec3 swim(vec3 p){
 float u=spec.x;float k=spec.y;
 if(k>.5 && k<1.5){
    float r=-.94+.116*cos(t*1.34-3.3);
    p.yz=mat2(cos(r),-sin(r),sin(r),cos(r))*p.yz;
 }
 if(k>1.5 && k<2.5){
   p.y+=u*(.58*sin(t*.98+.65*u)+.16);
   p.x+=.32*u*cos(t*.98);p.z*=1.-.12*u*cos(.98*t);
 }
 float b=smoothstep(-1.85,3.95,p.x),wave=t*1.41-p.x*.83;
 p.y+=b*(.51+.54*sin(wave))+.071*cos(wave)*p.z+.059*p.x*sin(t*1.3);
 p.x-=b*.10*(1.-cos(wave));
 p.z+=.39*b*sin(.65*wave);
 return p;
}
void main(){
 P=xyz;uv=spec;
 vec3 w=swim(xyz);
 vec3 x=swim(xyz+.006*du)-w,y=swim(xyz+.006*dv)-w;
 world=basis*w;
 normal=normalize(basis*cross(x,y));
 float d=12.-world.z;
 gl_Position=vec4((world.xy*12.*framing.xy+framing.zw*d),d*1.04-1.05,d);
}

`;
const FS=`in vec3 P,world,normal;
in vec2 uv;
uniform sampler2D ink;
uniform float density,script;
out vec4 frag;
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){vec3 h=fract(p.xyx*vec3(.1031,.1099,.1379)); h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float noise(vec2 x){
  vec2 a=floor(x),s=fract(x);s=s*s*(3.-2.*s);
  return mix(mix(hash(a),hash(a+vec2(1,0)),s.x),mix(hash(a+vec2(0,1)),hash(a+1.),s.x),s.y);
}
float fb(vec2 a){
  mat2 m=mat2(1.64,1.21,-1.21,1.64);float n=.54*noise(a);a=m*a+3.;n+=.25*noise(a);
  a=m*a+7.;n+=.13*noise(a);a=m*a;n+=.08*noise(a);return n;
}
float caustics(vec2 uv){
  vec2 q=uv*2.16+vec2(.08*t,-.085*t);
  q+=.94*vec2(fb(q*.67+t*.105),fb(q*.73-t*.08));
  float k=noise(q*1.6)+.26*noise(q*3.05+t*.24);
  float l=noise(q*.91+5.32-.14*t);
  float lines=exp(-22.*abs(k-.55))+.48*exp(-39.*abs(l-.53));
  return .67*lines+.83*lines*lines;
}
void main(){
  vec3 v=normalize(vec3(0.,0.,12.)-world);
  vec3 n=normalize(normal);if(dot(n,v)<0.)n=-n;
  float k=uv.y;
  vec2 st=P.xy+P.z*vec2(.24,.32);
  float mottled=fb(st*vec2(6.,14.)+fb(st*3.)*3.);
  float fleck=fb(st*vec2(61.,82.));
  float pale=smoothstep(.56,.85,mottled+.12*fleck);
  float rough=fb(st*vec2(17.,92.));
  float s=sin(P.x*3.4+P.z);
  float litPatina=.56*mottled+.28*rough+.16*fleck;
  float jaw=-.082+.267*smoothstep(-3.55,-1.75,P.x)-.399*smoothstep(-2.29,-1.455,P.x);
  float d=jaw-P.y;
  float groove=0.,throat=0.,mouth=0.;
  float warmth=0.;
  float fins=step(.5,k);
  float side=P.z<0.?-1.:1.;
  vec2 map=vec2(P.x*side,P.y);
  vec3 base=vec3(.027,.068,.096)+vec3(.078,.134,.144)*litPatina*litPatina+.063*pale;
  float inEye=0.;
  if(k<.5){
    float yy=P.y-.075*sin(4.7*uv.x);
    float angle=atan(yy,abs(P.z));
    map=vec2(P.x*side,angle*.83);
    throat=smoothstep(.003,.066,d+.04*(mottled-.4))*(1.-smoothstep(-1.19,-.08,P.x-.54*d));
    float crease=49.*angle+P.x*1.85+.64*sin(P.x*3.6)+.54*rough;
    groove=pow(abs(sin(.5*crease)),11.);
    float ridges=.26+.55*(.5+.5*sin(crease-.54))-.21*groove;
    base=mix(base,vec3(.31,.41,.428)+vec3(.44,.39,.28)*(ridges+.14*rough),throat);
    mouth=(1.-smoothstep(.003,.019,abs(d)))*(1.-smoothstep(-1.86,-1.5,P.x));
    base+=.18*(1.-smoothstep(.005,.035,abs(d+.04)))*(1.-smoothstep(-1.85,-1.59,P.x));
    base*=1.-.71*mouth;
    base*=1.-.62*exp(-length(vec2((P.x+1.61)*.8,P.y+.149))*8.4);
    inEye=length(vec2((P.x+1.62)*1.07,(P.y+.151)*1.21));
    n=normalize(n+vec3(0.,.107*cos(crease)*throat,.042*side*sin(crease)*throat));
  } else {
    map=k<1.5?vec2(P.x,P.z):vec2(P.x*.65-P.y*.6,P.y+.42*P.x);
    float border=smoothstep(.43,.88,uv.x+.27*mottled);
    float bone=k<1.5?smoothstep(.04,.12,-P.y-.12):smoothstep(.32,.62,rough*uv.x+.18*litPatina);
    base+=vec3(.44,.51,.45)*(border*bone+.48*pale+.056);
    if(k>2.5)base*=.47;
  }
  vec3 L=normalize(vec3(-.54,.84,.26));
  float facing=sat(dot(n,v));
  float rim=pow(1.-facing,3.2);
  float l=sat(dot(n,L)+.04);
  float ll=smoothstep(-.43,1.,dot(n,L));
  vec2 ca=world.xz+vec2(.57,.48)*world.y;
  float pool=caustics(ca*.69+.035*n.xy);
  float shade=.7+.4*fb(ca*.66+.2*t);
  float vig=.8+.24*sin(1.52*world.x+.73*world.y-t*.85);
  float shine=pow(sat(dot(normalize(L+v),n)),27.);
  vec3 light=mix(vec3(.98,1.21,1.14),vec3(.26,.59,1.03),night);
  vec3 fill=mix(vec3(.24,.51,.59),vec3(.085,.21,.34),night);
  vec3 specular=light*(.065+.16*litPatina+.79*shine+pool*.24)*l*l*vig*shade;
  vec3 col=base*(fill*(.51+.28*max(0.,-n.y)) +light*(ll*.72+.92*pool*l)*vig*shade);
  col+=specular*(.58+.46*fleck);
  col+=vec3(.03,.126,.16)*pow(sat(dot(n,normalize(vec3(.7,-.6,.1)))),3.)*(.25+litPatina);
  // Screen derivatives choose a filtered mip level on the curved surface.
  vec2 coord=vec2(1.,-1.)*map*density+vec2(.23,.1);
  float mark=texture(ink,coord).r;
  float glint=texture(ink,coord+vec2(.016,.024)).r;
  float dots=hash(floor(coord));
  float current=pow(.5+.5*cos(1.57*P.x-2.15*t+1.2*P.z),4.);
  float edge=smoothstep(.04,.28,facing);
  float gold=smoothstep(.76,.98,dots+.08*current);
  vec3 letter=mix(vec3(.44,.95,.99),vec3(1.,.787,.4),gold);
  letter=mix(letter,vec3(.83,.99,.89),.62*l);
  float m=mark*edge*(1.-.93*throat)*(1.-mouth)*(k>2.5?.0:.98);
  float emission=(.185+.64*current+.32*l+.35*pool+.16*dots)*(.52+.75*night)*(.64+.39*mottled);
  col*=1.-.47*max(0.,glint-mark)*edge;
  col+=letter*emission*m;
  col+=letter*(.15+.53*night)*m*current;
  col+=light*vec3(.91,.95,1.)*(.21+1.46*pool)*l*l*(.31+.59*litPatina);
  col+=vec3(.06,.18,.185)*throat*(.18+.82*rough);
  col*=1.-.34*exp(-6.*length((P.xy-vec2(-1.23,-.32))*vec2(.65,1.)))*(1.-fins);
  col+=rim*(vec3(.092,.4,.45)*(.4+.23*night)+light*(.32+.67*l)*l);
  col+=.042*vec3(.29,.87,.94)*m*pow(sin(2.75*t+P.x)*.5+.5,5.);
  if(k<.5&&inEye<.152){
    float r=inEye;
    vec3 eye=vec3(.011,.035,.032);
    eye+=smoothstep(.035,.053,r)*vec3(.44,.225,.058)*(1.-smoothstep(.056,.068,r));
    eye+=1.2*exp(-38000.*dot(P.xy-vec2(-1.649,-.136),P.xy-vec2(-1.649,-.136)));
    eye+=vec3(.098,.18,.187)*smoothstep(.059,.088,r);
    col=mix(eye,col,smoothstep(.067,.144,r));
  }
  float dissolve=smoothstep(-.2,.22,script*1.5-.32-.17*P.x-.7*mottled); if(script>.0 && (k>.5 || inEye>.12)) col=mix(col,vec3(.006,.049,.115)+letter*(.085+.925*mark)*(.21+.68*current+.53*litPatina)+.21*rim*light,.76*dissolve*(1.-.87*throat)*(1.-mouth)*smoothstep(-3.41,-2.78,P.x));
  float fog=smoothstep(1.66,7.,-world.z+1.5);
  col=mix(col,mix(vec3(.058,.38,.46),vec3(.024,.13,.27),night),.74*fog);
  col+=.009*(hash(gl_FragCoord.xy)-.5);
  frag=vec4(col,1.);
}





`;
const DUSTV=`uniform float height;
out vec3 col;
out float energy;
float h1(float a){vec3 p=fract(a*vec3(.1531,.1107,.219));p+=dot(p,p.yxz+33.3);return fract((p.x+p.z)*p.y);}
void main(){
  float i=float(gl_VertexID)*11.;
  float z=h1(i+2.),v=h1(i+5.),d=h1(i+7.);
  float u=fract(h1(i+1.)+.018*sin(v*49.+.57*t)+t*.007*(.47+z));
  float y=fract(v+t*(.01+.027*z*z)+sin(t*.8+i)*.007);
  float sz=mix(.7,3.5,z*z*z)+17.*pow(z,38.);
  gl_PointSize=max(1.,height*.0008*sz);
  gl_Position=vec4(u*2.-1.,y*2.-1.,.946+.061*(.51-z),1.);
  col=mix(vec3(.22,.76,.86),vec3(.95,.82,.54),step(.88,d));
  energy=(.25+.68*h1(i+8.))*(.68+.32*sin(i+t*.9))*(1.-.78*pow(z,23.));
}
`;
const DUSTF=`in vec3 col;in float energy;out vec4 frag;
void main(){float d=length(gl_PointCoord-.5);frag=vec4(col,energy*(.5*exp(-d*d*11.)+.5*exp(-d*d*50.)));}
`;
const OCEAN=`// Ocean is rendered behind the animal. UV origin is at the lower left.
float ocHash(float x) {
    x = fract(x * .1031);
    x *= x + 33.33;
    return fract(x * (x + x));
}
float ocBand(float x) {
    float i = floor(x);
    return mix(ocHash(i), ocHash(i + 1.), smoothstep(0., 1., fract(x)));
}
vec2 ocGrad(vec2 p) {
    vec3 h = fract(p.xyx * vec3(.1031,.1030,.0973));
    h += dot(h,h.yzx + 33.33);
    return fract((h.xx + h.yz) * h.zy) * 2. - 1.;
}
// Analytic height and slope of a triangular wave patch. The gradient is
// evaluated at the projected surface, independent of screen resolution.
vec3 ocWave(vec2 p) {
    const float K = .211324865;
    vec2 i = floor(p + dot(p, vec2(.366025404)));
    vec2 a = p - i + dot(i, vec2(K));
    vec2 j = a.x > a.y ? vec2(1,0) : vec2(0,1);
    vec2 b = a - j + K, c = a - .577350269;
    vec2 u = ocGrad(i), v = ocGrad(i+j), w = ocGrad(i+1.);
    vec3 h = max(vec3(0), .5 - vec3(dot(a,a),dot(b,b),dot(c,c)));
    vec3 q = vec3(dot(a,u),dot(b,v),dot(c,w));
    vec3 r = h*h*h, s = r*h, m = r*q;
    vec2 slope = s.x*u + s.y*v + s.z*w - 8.*(m.x*a + m.y*b + m.z*c);
    return vec3(dot(s,q) * 64., slope * 14.);
}
// Refracted sky, internally reflected dark water and fragmented sun glitter.
vec3 ocSurface(vec2 xy, float pixelSize, float light, float moon) {
    float el = max(.058, xy.y - .61 - .018*xy.x);
    vec2 p = vec2(xy.x, .9) * (2.35/el);
    // Fade capillary waves as their projected period approaches a pixel.
    float footprint = 2.35 * pixelSize * length(vec2(xy.x,.9)) / (el*el);
    mat2 rot = mat2(.7986,.6018,-.6018,.7986);
    vec3 a = ocWave(p*.53 + vec2(-.094,.074)*t);
    p += .20*a.x + .074*a.yz;
    vec3 b = ocWave(rot*p*1.28 + vec2(.16,.145)*t);
    p += .074*b.x;
    vec3 c = ocWave(p*2.96 + vec2(-.24,.14)*t);
    vec3 e = ocWave(rot*p*6.19 + vec2(.22,-.31)*t);
    vec3 f = ocWave(p*13.7 + vec2(.39,.27)*t);
    vec3 detail = 1. - smoothstep(.23, .95, footprint*vec3(2.96,6.19,13.7));
    vec2 n = a.yz + .81*(b.yz*rot) + .58*detail.x*c.yz
           + .39*detail.y*(e.yz*rot) + .21*detail.z*f.yz;
    vec2 q = vec2(xy.x, (xy.y-.976)*1.85) + n*vec2(.148,.128);
    float theta = dot(q,q);
    float filterWidth = .04 + min(.12, .36*footprint);
    float sky = 1. - smoothstep(.15-filterWidth,.15+filterWidth,theta);
    float edge = 1. - smoothstep(.0,.032,abs(theta-.15));
    float shine = exp(-36.*theta) + 2.8*exp(-730.*theta);
    float reflection = .64 + .22*a.x + .17*b.x + .12*c.x + .16*n.y;
    vec3 deep = mix(vec3(.014,.191,.278),vec3(.009,.044,.11),moon);
    vec3 azure = mix(vec3(.20,.70,.76),vec3(.073,.28,.44),moon);
    vec3 gold = mix(vec3(1.,.76,.36),vec3(.55,.86,1.),moon);
    vec3 col = mix(deep*reflection,azure*(.78+.26*light),sky);
    col += azure*(.24*edge + .073*max(n.y,0.));
    col += gold*(.68-.30*moon)*shine;
    return col;
}
vec3 ocean(vec2 uv) {
    vec2 xy = vec2((uv.x-.32)*aspect,uv.y);
    float z = 1. - uv.y;
    float d = length(vec2(xy.x, z-.025));
    float moon = clamp(night,0.,1.);
    float daylight = 1.-moon;
    // Three overlapping fans cast by moving patches of the wave field.
    float tilt = .31*min(1.,aspect);
    float x = xy.x - z*tilt;
    float a = x/(z+.165), b = (x+.092)/(z+.29);
    float c = (x-.115)/(z+.22);
    float g = exp(-1.76*a*a), h = exp(-2.4*b*b);
    float broad = ocBand(7.4*a+21.+.24*t);
    float shafts = pow(ocBand(a*18.7+67.-.31*t),2.);
    float fine = ocBand(46.*c+15.+.39*t);
    float haze = ocBand(13.9*b+44.+.18*t);
    float secondary = pow(ocBand(37.*b+14.-.32*t),2.);
    float rays = g*(.48*broad + .39*shafts + .14*fine + .08*ocBand(113.*a-.43*t+34.))
               + h*(.45*haze + .25*secondary);
    float light = exp(-2.75*d);
    float depth = pow(uv.y,1.27);
    vec3 abyss = mix(vec3(.002,.018,.065),vec3(.003,.036,.102),daylight);
    vec3 blue = mix(vec3(.009,.117,.24),vec3(.006,.418,.536),daylight);
    vec3 water = mix(abyss,blue,depth);
    vec3 scatter = mix(vec3(.093,.256,.457),vec3(.206,.59,.63),daylight);
    water += scatter*(.50*light + (.12+.57*depth)*rays + .085*g);
    float pixelSize = fwidth(uv.y);
    float face = smoothstep(.657,.93,uv.y-.018*xy.x);
    if (face > .0) {
        vec3 surface = ocSurface(xy,pixelSize,light,moon);
        water = mix(water,surface,face*.93);
    }
    vec3 tint = mix(vec3(.46,.75,1.),vec3(1.25,.85,.43),daylight);
    float glow = (.50*exp(-9.8*d)+.60*exp(-32.*d)+.77*exp(-103.*d));
    water.b *= 1. - .31*exp(-11.*d)*daylight;
    water += tint * glow * (.62+.38*daylight);
    vec2 edge = uv - vec2(.46,.55);
    water *= 1. - .62*dot(edge,edge);
    vec3 hot = max(water-.76,vec3(0));
    return min(water,vec3(.76)) + .24*hot/(.24+hot);
}
`;
// Parametric surfaces for the torso, flukes and pectorals. Dimensions in model units.
function anatomy(){
 const {sin,cos,PI,pow,abs,max,min,sqrt}=Math,TAU=2*PI;
 const data=[],faces=[];
 const tab=(p,u)=>{
   const f=u*(p.length-1),i=Math.floor(f),r=f-i, at=k=>p[max(0,min(i+k,p.length-1))];
   const a=at(-1),b=at(0),c=at(1),d=at(2);
   return b+.5*r*(c-a+r*(2*a-5*b+4*c-d+r*(3*(b-c)+d-a)));
 };
 function grid(kind,side,n,m,surface){
   let start=data.length/11;
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     const u=i/n,v=j/m;
     const p=surface(u,v);
     let x=surface(Math.max(.00005,Math.min(.99995,u)),v+.00002),y=surface(Math.max(.00005,Math.min(.99995,u)),v-.00002);
     let h=surface(u<.001?.0007:u>.999?.9999:u+.00002,v),k=surface(u<.001?.0001:u>.999?.9993:u-.00002,v);
     let du=h.map((v,j)=>v-k[j]),dv=x.map((v,j)=>v-y[j]);
     const norm=t=>{let d=Math.hypot(...t)||.000001;return t.map(a=>a/d)};
     data.push(...p,...norm(du),...norm(dv),u,kind);
     let off=start+j*(n+1)+i;
     if(i&&j)faces.push(off-n-2,off-n-1,off,off-n-2,off,off-1);
   }
 }
 const H=[0,.38,.556,.665,.752,.796,.831,.842,.837,.796,.722,.629,.535,.43,.34,.268,.218,.172,.142,.113,0];
 const W=[0,.525,.705,.793,.833,.844,.832,.82,.788,.711,.624,.527,.435,.346,.267,.202,.166,.14,.119,.092,0];
 const Y=[.013,0,-.025,-.02,.0,.02,.044,.075,.094,.099,.109,.115,.084,.04,-.024,-.068,-.118,-.169,-.2,-.205,-.187];
 function body(u,v){
    const a=v*TAU, x=-3.55+6.67*u, base=tab(Y,u),s=sin(a);
    const dorsal=pow(max(0,s),27)*.248*pow(max(0,sin((u-.625)*PI/.148)),2.4)*(u>.625&&u<.773?1:0);
    return [x+dorsal*.64,base+tab(H,u)*s+dorsal,tab(W,u)*cos(a)];
 }
 grid(0,1,206,108,(u,v)=>body(.5-.5*cos(PI*u),v));
 for(const s of [-1,1]){
   grid(1,s,84,34,(u,v)=>{
     const a=TAU*v, width=tab([.318,.456,.438,.384,.32,.244,.149,.069,0],u);
     const lead=tab([2.986,3.029,3.081,3.209,3.349,3.549,3.779,3.962,4.071],u);
     return [lead+width*cos(a),-.19+.134*sin(a)*(1-u)+.235*u*u-.052*cos(a)*(1-u),s*(1.61*u-.007)];
   });
   grid(2,s,98,34,(u,v)=>{
     const a=TAU*v, width=tab([.15,.354,.415,.395,.348,.28,.211,.141,.069,0],u);
     const teeth=.066*pow(.5+.5*sin(48*u+.3),4)*max(0,-cos(a))*(1-u);
     return [-1.235+2.19*u-.31*sin(PI*u)+width*cos(a)-teeth,
       -.175-1.42*u-.294*sin(PI*u)+.126*sin(a)*(1-u)+.159*cos(a)*(1-u),
       s*(.41+1.93*u+.218*sin(PI*u)+.066*sin(a))];
   });
   // Paired lip tubercles.
   for(let r=0;r<3;r++)for(let i=0;i<11;i++){
     const u=.009+.014*i+.003*r;
     const [x,y,z]=body(u,.051+.076*r+.004*cos(i*8.8));
     const rad=.01+.011*(1-u*4)*(.4+.6*cos(i*12.7)**2);
     grid(3,s,9,9,(u,v)=>[x+1.15*rad*cos(u*PI),y+rad*sin(u*PI)*cos(TAU*v),s*(z+rad*sin(u*PI)*sin(TAU*v))]);
   }
 }
 return [new Float32Array(data),new Uint32Array(faces)];
}


function engine(c){
 const gl=c.getContext("webgl2",{preserveDrawingBuffer:true,alpha:false,antialias:true});
 if(!gl)throw new Error("WebGL 2 required");
 const pre="#version 300 es\nprecision highp float;\nuniform float t,aspect,night; uniform mat3 basis; uniform vec4 framing;\n";
 function program(v,f){
   const pr=gl.createProgram();
   for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
     const sh=gl.createShader(type);gl.shaderSource(sh,pre+src);gl.compileShader(sh);
     if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
     gl.attachShader(pr,sh);gl.deleteShader(sh);
   }
   gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
   const u={};
   for(let i=0;i<gl.getProgramParameter(pr,gl.ACTIVE_UNIFORMS);i++){
      const {name}=gl.getActiveUniform(pr,i);u[name]=gl.getUniformLocation(pr,name)
   }
   return {pr,u};
 }
 const quad='out vec2 st;void main(){st=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(st*2.-1.,0.,1.);}';
 const sea=program(quad,OCEAN+'\nin vec2 st;out vec4 frag;void main(){frag=vec4(ocean(st),1.);}');
 const animal=program(VS,FS);
 const shoal=program(SHOAL,'in vec3 color;out vec4 frag;void main(){frag=vec4(color,1.);}');
 const specks=program(DUSTV,DUSTF), trail=program(TRAILV,TRAILF);
 const [verts,idx]=anatomy(),vao=gl.createVertexArray();gl.bindVertexArray(vao);
 function data(kind,a){gl.bindBuffer(kind,gl.createBuffer());gl.bufferData(kind,a,gl.STATIC_DRAW)}
 data(gl.ARRAY_BUFFER,verts);data(gl.ELEMENT_ARRAY_BUFFER,idx);
 for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?2:3,gl.FLOAT,false,44,i*12)}
 gl.bindVertexArray(null);
 const brush=document.createElement('canvas');brush.width=brush.height=256;
 const g=brush.getContext('2d');
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
 if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 let last;
 function stamp(s){
   if(s===last)return;last=s;
   g.setTransform(1,0,0,1,0,0);g.fillStyle='black';g.fillRect(0,0,256,256);
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='white';
   g.font='900 220px "Noto Serif SC","Songti SC","Microsoft YaHei","PingFang SC",serif';
   const a=g.measureText(s),z=202/Math.max(a.actualBoundingBoxAscent+a.actualBoundingBoxDescent,a.actualBoundingBoxRight+a.actualBoundingBoxLeft,1);
   g.setTransform(z,0,0,z,128,128);
   g.fillText(s,(a.actualBoundingBoxLeft-a.actualBoundingBoxRight)/2,(a.actualBoundingBoxAscent-a.actualBoundingBoxDescent)/2);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,brush);gl.generateMipmap(gl.TEXTURE_2D);
 }
 const {cos,sin}=Math;
 function draw(t,opts={}){
   const w=c.width,h=c.height,r=w/h;
   const {glyph='游',night=0,angle=-.29,tilt=-.11,roll=.36,zoom=1,centerX=.51,centerY=.5,density=6.65,script=0,focusX=0,focusY=0}=opts;
   stamp(glyph);gl.viewport(0,0,w,h);
   const ca=cos(angle),sa=sin(angle),ct=cos(tilt),st=sin(tilt),cr=cos(roll),sr=sin(roll);
   const mat=[ca*cr-sa*st*sr,-ca*sr-sa*st*cr,sa*ct,
      ct*sr,ct*cr,st,
      -sa*cr-ca*st*sr,sa*sr-ca*st*cr,ca*ct];
   const scale=Math.min(w/9.36,h/5.82)*zoom;
   const ox=2*centerX-1-2*scale*focusX/w,oy=1-centerY*2-2*scale*focusY/h;
   function use({pr,u}){
      gl.useProgram(pr);gl.uniform1f(u.t,t);gl.uniform1f(u.aspect,r);gl.uniform1f(u.night,+night);
      gl.uniformMatrix3fv(u.basis,false,mat);gl.uniform4f(u.framing,2*scale/w,2*scale/h,ox,oy);
   }
   gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
   use(sea);gl.drawArrays(gl.TRIANGLES,0,3);
   use(shoal);gl.drawArraysInstanced(gl.TRIANGLES,0,12,420);
   gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
   use(animal);gl.uniform1f(animal.u.density,density);gl.uniform1f(animal.u.script,script);gl.uniform1i(animal.u.ink,0);gl.bindVertexArray(vao);
   gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_INT,0);gl.bindVertexArray(null);
   gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);
   use(specks);gl.uniform1f(specks.u.height,h);gl.drawArrays(gl.POINTS,0,1800);
   if(+night>.06){use(trail);gl.uniform1i(trail.u.ink,0);gl.drawArraysInstanced(gl.TRIANGLES,0,6,380);}
   gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
   return c;
 }
 return {draw,triangles:idx.length/3};
}





return {engine,smooth:(a,b,x)=>{const f=Math.max(0,Math.min(1,(x-a)/(b-a)));return f*f*(3-2*f)}};
})();
