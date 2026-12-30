// Halftone sky — shader backdrop for toonstrip. GLSL ES 1.0 fragment shader;
// uniforms: R = render size (px), T = seconds (0 = still frame).
precision highp float;uniform vec2 R;uniform float T;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p*=2.03;a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=uv;p.x*=R.x/R.y;
 float tone=mix(.12,.55,uv.y);
 float cl=fbm(p*vec2(2.4,3.6)+vec2(T*.02,0.));
 tone+=smoothstep(.55,.8,cl)*.35*smoothstep(.25,.6,uv.y);
 float hill=.26+.05*sin(p.x*2.6);
 tone=mix(.75,tone,smoothstep(hill-.01,hill+.01,uv.y));
 float sun=smoothstep(.15,.145,length((uv-vec2(.8,.82))*vec2(R.x/R.y,1.)));
 tone=mix(tone,.05,sun);
 vec2 g=gl_FragCoord.xy/9.;g.x+=mod(floor(g.y),2.)*.5;
 float d=length(fract(g)-.5);
 float dot_=smoothstep(.5,.42,d+ (tone-.5)*.55);
 float v=mix(1.,.08,clamp(dot_,0.,1.));
 gl_FragColor=vec4(vec3(v),1.);}
