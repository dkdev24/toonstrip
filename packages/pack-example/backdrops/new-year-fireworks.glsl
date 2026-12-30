// New Year fireworks — shader backdrop for toonstrip. GLSL ES 1.0 fragment shader;
// uniforms: R = render size (px), T = seconds (0 = still frame, bursts mid-flight).
precision highp float;uniform vec2 R;uniform float T;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 burst(vec2 p,vec2 c,vec3 col,float age,float seed){
 vec3 acc=vec3(0.);
 float fade=smoothstep(1.8,1.15,age)*smoothstep(0.,.12,age);
 for(int i=0;i<36;i++){float fi=float(i);
  float a=fi/36.*6.2831+hash(vec2(fi,seed))*.12;
  float sp=.17+.11*hash(vec2(seed,fi));
  vec2 dir=vec2(cos(a),sin(a));
  for(int k=0;k<3;k++){float fk=float(k);
   float t=max(age-fk*.07,0.);
   vec2 sp2=c+dir*sp*t-vec2(0.,.055*t*t);
   float d=length(p-sp2);
   acc+=col*(smoothstep(.011,.0,d)*.95+.0011/(d+.011)*.22)*(1.-fk*.38)*fade;
  }
 }
 // soft core glow while the burst is young
 acc+=col*smoothstep(.16,.0,length(p-c))*smoothstep(.55,.05,age)*.10;
 return acc;
}
void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=uv;p.x*=R.x/R.y;
 vec3 col=mix(vec3(.13,.10,.30),vec3(.02,.03,.12),uv.y);
 vec2 g=floor(p*30.);float s=hash(g);
 float star=step(.986,s)*smoothstep(.22,.04,length(fract(p*30.)-.5));
 col+=vec3(star*(.55+.45*sin(T*2.2+s*40.)))*smoothstep(.3,.65,uv.y);
 float t=T*.5+1.2;
 col+=burst(p,vec2(.40,.74),vec3(1.,.72,.25),mod(t-.5,1.8),1.);
 col+=burst(p,vec2(1.02,.82),vec3(1.,.38,.62),mod(t-.15,1.8),2.);
 col+=burst(p,vec2(.74,.60),vec3(.35,.85,1.),mod(t+.25,1.8),3.);
 col+=burst(p,vec2(.20,.56),vec3(.55,1.,.55),mod(t-.85,1.8),4.);
 col+=burst(p,vec2(1.22,.52),vec3(.72,.5,1.),mod(t+.55,1.8),5.);
 float hill=.17+.035*sin(p.x*3.1+1.2)+.02*sin(p.x*7.);
 col=mix(vec3(.05,.05,.13),col,smoothstep(hill-.008,hill+.008,uv.y));
 vec2 wg=floor(vec2(p.x*46.,uv.y*34.));
 float win=step(.93,hash(wg))*step(uv.y,hill-.03)*step(.04,uv.y);
 col+=vec3(1.,.75,.4)*win*.8*smoothstep(.02,.0,length(fract(vec2(p.x*46.,uv.y*34.))-.5));
 gl_FragColor=vec4(col,1.);}
