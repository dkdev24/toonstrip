// Screentone hills — shader backdrop for toonstrip. GLSL ES 1.0 fragment shader;
// uniforms: R = render size (px), T = seconds (0 = still frame).
precision highp float;uniform vec2 R;uniform float T;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p*=2.03;a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=uv;p.x*=R.x/R.y;
 float v=mix(.92,.55,pow(uv.y,1.3));
 float cl=fbm(p*vec2(3.,5.)+vec2(T*.015,0.));
 v+=smoothstep(.55,.85,cl)*.18*smoothstep(.3,.65,uv.y);
 for(int i=0;i<3;i++){float fi=float(i);
  float h=.36-fi*.12+.03*sin(p.x*(3.+fi*1.8)+fi*2.);
  float hv=mix(.45,.12,fi/2.);
  v=mix(hv,v,smoothstep(h-.008,h+.008,uv.y));}
 float moon=smoothstep(.12,.115,length((uv-vec2(.18,.8))*vec2(R.x/R.y,1.)));
 v=mix(v,.97,moon);
 vec2 g=gl_FragCoord.xy/6.;
 float d=length(fract(g)-.5);
 float scr=smoothstep(.5,.45,d+(v-.5)*.6);
 v=mix(.1,1.,clamp(scr,0.,1.))*0.25+v*0.75;
 gl_FragColor=vec4(vec3(v),1.);}
