// Focus lines and crosshatching — shader backdrop for toonstrip. GLSL ES 1.0 fragment shader;
// uniforms: R = render size (px), T = seconds (0 = still frame).
precision highp float;uniform vec2 R;uniform float T;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p*=2.03;a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=(uv-.5)*vec2(R.x/R.y,1.);
 float ang=atan(p.y,p.x);float r=length(p);
 float lines=step(.5,fract(ang*36./6.2831+hash(vec2(floor(ang*36./6.2831),0.))*.7));
 float v=mix(.96,.55,lines*smoothstep(.18,.75,r));
 v=mix(v,.97,smoothstep(.34,.2,r));
 float ground=smoothstep(.20,.195,uv.y);
 float hatch=step(.5,fract((gl_FragCoord.x+gl_FragCoord.y)/7.));
 float hatch2=step(.5,fract((gl_FragCoord.x-gl_FragCoord.y)/7.));
 v=mix(v,mix(.25,.75,hatch*hatch2),ground);
 gl_FragColor=vec4(vec3(v),1.);}
