// Sunset hills — shader backdrop for toonstrip. GLSL ES 1.0 fragment shader;
// uniforms: R = render size (px), T = seconds (0 = still frame).
precision highp float;uniform vec2 R;uniform float T;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p*=2.03;a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=uv;p.x*=R.x/R.y;
 vec3 col=mix(vec3(.98,.55,.3),vec3(.35,.25,.6),pow(uv.y,.8));
 col=mix(vec3(1.,.8,.4),col,smoothstep(0.,.55,uv.y));
 float d=length((uv-vec2(.5,.42))*vec2(R.x/R.y,1.));
 col=mix(vec3(1.,.85,.5),col,smoothstep(.20,.205,d));
 float cl=fbm(p*vec2(3.,6.)+vec2(T*.02,0.));
 col=mix(col,vec3(.55,.3,.55),smoothstep(.55,.8,cl)*.45*smoothstep(.35,.7,uv.y));
 for(int i=0;i<3;i++){float fi=float(i);
  float h=.34-fi*.11+.035*sin(p.x*(3.+fi*1.7)+fi*2.+T*.15);
  vec3 hc=mix(vec3(.45,.25,.45),vec3(.16,.1,.3),fi/2.);
  col=mix(hc,col,smoothstep(h-.008,h+.008,uv.y));}
 gl_FragColor=vec4(col,1.);}
