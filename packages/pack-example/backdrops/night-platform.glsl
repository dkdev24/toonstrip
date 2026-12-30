// Night platform (stars, moon, lamp) — shader backdrop for toonstrip. GLSL ES 1.0 fragment shader;
// uniforms: R = render size (px), T = seconds (0 = still frame).
precision highp float;uniform vec2 R;uniform float T;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p*=2.03;a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=uv;p.x*=R.x/R.y;
 vec3 col=mix(vec3(.10,.14,.35),vec3(.03,.05,.16),uv.y);
 vec2 g=floor(p*28.);float s=hash(g);
 float star=step(.985,s)*smoothstep(.25,.05,length(fract(p*28.)-.5));
 star*= .6+.4*sin(T*2.+s*40.);
 col+=vec3(star)*smoothstep(.25,.6,uv.y);
 float moon=smoothstep(.13,.125,length((uv-vec2(.8,.82))*vec2(R.x/R.y,1.)));
 float bite=smoothstep(.115,.11,length((uv-vec2(.845,.845))*vec2(R.x/R.y,1.)));
 col=mix(col,vec3(.98,.95,.82),moon*(1.-bite));
 float cl=fbm(p*vec2(2.5,4.)+vec2(T*.015,0.));
 col=mix(col,vec3(.2,.25,.45),smoothstep(.55,.85,cl)*.5);
 float plat=.20+.02*sin(p.x*5.);
 col=mix(vec3(.16,.15,.28),col,smoothstep(plat-.01,plat+.01,uv.y));
 float lamp=smoothstep(.05,.01,abs(p.x-.18))*smoothstep(.62,.60,uv.y)*smoothstep(.18,.20,uv.y);
 col=mix(col,vec3(.08,.08,.14),lamp);
 float glow=smoothstep(.22,.02,length((uv-vec2(.135,.64))*vec2(R.x/R.y,1.)));
 col+=vec3(1.,.75,.35)*glow*.55;
 col=mix(col,vec3(1.,.85,.5),smoothstep(.045,.04,length((uv-vec2(.135,.64))*vec2(R.x/R.y,1.))));
 gl_FragColor=vec4(col,1.);}
