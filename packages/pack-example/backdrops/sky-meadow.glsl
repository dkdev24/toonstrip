// Sky meadow (day sky, fbm clouds) — shader backdrop for toonstrip. GLSL ES 1.0 fragment shader;
// uniforms: R = render size (px), T = seconds (0 = still frame).
precision highp float;uniform vec2 R;uniform float T;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p*=2.03;a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=uv;p.x*=R.x/R.y;
 vec3 col=mix(vec3(.75,.88,1.),vec3(.3,.6,.95),uv.y);
 float cl=fbm(p*vec2(2.2,3.5)+vec2(T*.03,0.));
 float cloud=smoothstep(.52,.78,cl)*smoothstep(.15,.55,uv.y);
 col=mix(col,vec3(1.),cloud*.9);
 float hill=.30+.06*sin(p.x*2.4)+.04*noise(p*3.);
 col=mix(vec3(.45,.78,.38),col,smoothstep(hill-.01,hill+.01,uv.y));
 float hill2=.18+.05*sin(p.x*3.7+2.);
 col=mix(vec3(.3,.62,.3),col,smoothstep(hill2-.01,hill2+.01,uv.y));
 float sun=smoothstep(.16,.15,length((uv-vec2(.82,.84))*vec2(R.x/R.y,1.)));
 col=mix(col,vec3(1.,.9,.45),sun);
 gl_FragColor=vec4(col,1.);}
