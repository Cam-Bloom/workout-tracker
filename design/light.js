// The light and the glass, drawn together. Because both come from the same maths, the glass can bend what's behind it,
// and that works in Safari on an iPhone, where CSS can't do it. Any element with data-glass becomes a pane.
const VERT='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const MAX=12;
const FRAG=`precision highp float;
uniform vec2 R;uniform float D,T,N;uniform vec4 P[${MAX}];uniform vec4 Q[${MAX}];   // P = centre and half size, Q = corner, bend, frost, lit
uniform vec4 S[4];uniform vec4 L[4];uniform float G;                                  // S = plate x, y, radius, brightness. L = light angle, spread, falloff inside, order
// the five colours the light goes through, dark to hot, mixed in OKLab so the middle never goes muddy
vec3 lab2rgb(vec3 c){float l=c.x+.3963377774*c.y+.2158037573*c.z,m=c.x-.1055613458*c.y-.0638541728*c.z,s=c.x-.0894841775*c.y-1.2914855480*c.z;l=l*l*l;m=m*m*m;s=s*s*s;return vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.7076147010*s);}
vec3 ramp(float t){t=clamp(t,0.,1.);
 vec3 a=vec3(.120,.003,.002),b=vec3(.205,.056,.010),c=vec3(.385,.128,.062),d=vec3(.665,.165,.138),e=vec3(.845,.062,.135);
 vec3 k=t<.22?mix(a,b,smoothstep(0.,1.,t/.22)):t<.5?mix(b,c,(t-.22)/.28):t<.8?mix(c,d,(t-.5)/.3):mix(d,e,(t-.8)/.2);
 return max(lab2rgb(k),0.);}
float ang(float a,float b){return abs(mod(a-b+3.14159265,6.2831853)-3.14159265);}
// one plate: dark in the middle, lit along its rim on the side that faces the light
float plate(vec2 p,vec4 s,vec4 l,float f){vec2 v=p-s.xy;float d=length(v)-s.z,in_=max(-d,0.);
 float at=atan(v.y,v.x),side=ang(at,l.x);side=exp(-pow(side/l.y,2.));
 if(l.w>0.){float u=fract((at+1.5707963)/6.2831853),el=l.w-1.;float s0=.010+f*.0012+in_/s.z*.22;side=smoothstep(el-s0,el+s0,u)*smoothstep(1.+s0,1.-s0,u)*(.42+.58*exp(-(u-el)*2.4));}
 float w=sqrt(l.z*l.z+f*f*4.);
 return s.w*side*(.74*exp(-in_/w)+.26*exp(-in_/(w*.16+f)));}
float scene(vec2 p,float f){float t=0.;
 for(int i=0;i<4;i++){vec4 s=S[i];if(s.z<1.)continue;float d=length(p-s.xy)-s.z;float e=max(f*1.4,.75);float cover=smoothstep(e,-e,d);
  float spill=(L[i].w>0.?.0:s.w)*exp(-pow(ang(atan(p.y-s.y,p.x-s.x),L[i].x)/(L[i].y*.9),2.))*exp(-max(d,0.)/(L[i].z*1.5))*.30;   // the haze just outside the rim
  t=mix(t+spill*(1.-t),plate(p,s,L[i],f),cover);}
 return t;}
float cool(vec2 p,float f){float t=0.;for(int i=0;i<4;i++){vec4 s=S[i];if(s.z<1.)continue;vec2 v=p-s.xy;float d=length(v)-s.z,e=max(f*1.4,.75);float side=exp(-pow(ang(atan(v.y,v.x),L[i].x+2.5)/.8,2.));t=mix(t,s.w*side*exp(-max(-d,0.)/(9.+f)),smoothstep(e,-e,d));}return t;}
float box(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;vec2 m=max(q,0.);float n=3.2;float k=pow(pow(m.x,n)+pow(m.y,n),1./n);return min(max(q.x,q.y),0.)+k-r;}   // squircle corners, not circles
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D;
 float sh=0.;vec3 col;int hit=-1;float sd=0.;vec4 pp,qq;
 for(int i=0;i<${MAX};i++){if(float(i)>=N)break;float d=box(p-P[i].xy,P[i].zw,min(Q[i].x,min(P[i].z,P[i].w)));if(d<0.){hit=i;sd=d;pp=P[i];qq=Q[i];}
  else{float d2=box(p-P[i].xy-vec2(0.,10.),P[i].zw,Q[i].x);sh=max(sh,.42*exp(-max(d2,0.)/16.));}}
 if(hit<0){col=(ramp(scene(p,0.)*G)+vec3(.030,.046,.085)*cool(p,0.))*(1.-sh);}
 else{
  float r=min(qq.x,min(pp.z,pp.w));vec2 e=vec2(.6,0.);vec2 c=p-pp.xy;
  vec2 n=normalize(vec2(box(c+e.xy,pp.zw,r)-box(c-e.xy,pp.zw,r),box(c+e.yx,pp.zw,r)-box(c-e.yx,pp.zw,r))+1e-5);
  float edge=min(46.,min(pp.z,pp.w)*.95),k=clamp(1.+sd/edge,0.,1.);float bend=qq.y*k*k*k;
  float f=qq.z*(1.-.62*k);                                                             // clearer at the rim, frosted in the middle
  // red, green and blue bend by slightly different amounts, which is the faint colour split you see in thick glass
  float a=scene(p-n*bend*.84,f)*G,b=scene(p-n*bend,f)*G,g=scene(p-n*bend*1.18,f)*G;
  col=vec3(ramp(a).r,ramp(b).g,ramp(g).b+max(g-a,0.)*.16)+vec3(.030,.046,.085)*cool(p-n*bend,f);
  col=col*mix(.50,.88,k*k)+vec3(.0048,.0044,.0046);
  vec2 lit=normalize(vec2(cos(qq.w),sin(qq.w)));float face=max(dot(n,lit),0.),back=max(dot(n,-lit),0.);
  float near=scene(p+n*9.,8.)*G;                                                       // the rim only catches light that's really there
  float line=smoothstep(1.05,.1,abs(sd+.6));
  col+=line*(vec3(1.,.78,.62)*.95*near*near*(.35+.65*face)+vec3(.86,.84,.88)*.115*pow(face,3.5)+vec3(1.,.62,.45)*.045*pow(back,4.));
  col+=vec3(1.,.58,.36)*exp(sd/6.)*.16*near*near;
  vec2 pc=(c-lit*pp.zw*.95)/(pp.zw*vec2(1.25,1.5));col+=vec3(.90,.80,.76)*.030*exp(-dot(pc,pc)*2.2);
 }
 col=pow(col,vec3(1./2.2));
 float g1=hash(gl_FragCoord.xy+fract(T)*61.),g2=hash(gl_FragCoord.xy*1.7+19.);col+=((g1+g2)-1.)*(.016+.016*smoothstep(.05,.5,col.r));   // grain, so the dark parts don't band
 gl_FragColor=vec4(col,1.);}`;
export function light(host,look){const cv=host.querySelector('canvas'),gl=cv.getContext('webgl',{antialias:false,preserveDrawingBuffer:!!window.KEEP,powerPreference:'low-power'});if(!gl){host.classList.add('flat');return null}
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 let pr;try{pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VERT));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr))}catch(e){console.error(e);host.classList.add('flat');return null}
 gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 const U=n=>gl.getUniformLocation(pr,n),u={R:U('R'),D:U('D'),T:U('T'),N:U('N'),P:U('P'),Q:U('Q'),S:U('S'),L:U('L'),G:U('G')};
 let cur=null,want=look,raf=0,last=0;const lerp=(x,y,k)=>x.map((v,i)=>v+(y[i]-v)*k),still=matchMedia('(prefers-reduced-motion: reduce)');
 function draw(){const r=host.getBoundingClientRect(),w=r.width,h=r.height;if(!w)return;const d=Math.min(devicePixelRatio||1,window.KEEP?3:2);if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}gl.viewport(0,0,cv.width,cv.height);
  const s=w/390,P=[],Q=[];let n=0;for(const e of host.querySelectorAll('[data-glass]')){const q=e.getBoundingClientRect();if(!q.width||n>=MAX)continue;const [bend,frost,lit]=(e.dataset.glass||'').split(',').map(Number);P.push(q.left-r.left+q.width/2,q.top-r.top+q.height/2,q.width/2,q.height/2);Q.push(parseFloat(getComputedStyle(e).borderTopLeftRadius)||0,(bend||30)*s,(frost||0)*s,(lit||-45)*Math.PI/180);n++}
  while(P.length<MAX*4){P.push(0);Q.push(0)}
  gl.uniform2f(u.R,w,cv.height/d);gl.uniform1f(u.D,d);gl.uniform1f(u.T,0);gl.uniform1f(u.N,n);gl.uniform4fv(u.P,P);gl.uniform4fv(u.Q,Q);gl.uniform1f(u.G,cur.g);
  gl.uniform4fv(u.S,cur.s.map((v,i)=>i%4===3?v:i%4===1?v*s+(cur.low?0:0):v*s));gl.uniform4fv(u.L,cur.l.map((v,i)=>i%4===2?v*s:v));gl.drawArrays(gl.TRIANGLES,0,3)}
 const flat=o=>({g:o.g,s:o.plates.flatMap(p=>p.slice(0,4)).concat(Array(16).fill(0)).slice(0,16),l:o.plates.flatMap(p=>[p[4]*Math.PI/180,p[5],p[6],p[7]||0]).concat(Array(16).fill(0).map((_,i)=>i%4===3?0:1)).slice(0,16)});
 let tgt=flat(want);cur=flat(want);
 function step(t){raf=0;const k=still.matches?1:1-Math.exp(-Math.min(50,t-(last||t-16))/220);last=t;cur={g:cur.g+(tgt.g-cur.g)*k,s:lerp(cur.s,tgt.s,k),l:lerp(cur.l,tgt.l,k).map((v,i)=>i%4===3&&!(tgt.l[i]&&cur.l[i])?tgt.l[i]:v)};draw();if(Math.max(...cur.s.map((v,i)=>Math.abs(v-tgt.s[i])/(i%4===3?.01:1)),...cur.l.map((v,i)=>Math.abs(v-tgt.l[i])*50),Math.abs(cur.g-tgt.g)*200)>.4)go();else last=0}
 function go(){if(!raf)raf=requestAnimationFrame(step)}
 new ResizeObserver(()=>draw()).observe(host);draw();
 return{to(o){tgt=flat(o);go()},now(o){tgt=cur=flat(o);cur=flat(o);draw()},draw}}
