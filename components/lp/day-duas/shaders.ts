import { GLSL_HEAD } from "./sksl.ts";

const NOISE = `
float hash(vec2 v){vec3 p=fract(vec3(v.x,v.y,v.x)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec2 v){vec2 i=floor(v),f=fract(v),u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float lum(vec3 c){return dot(c,vec3(.3,.55,.15));}
`;

/**
 * Two scenes and the sky between them. The light of the old picture is drawn out along the way one swipes and becomes
 * the light of the new one: bright places travel far, dark ones barely, and the change itself runs across the picture
 * as a soft front. Nothing slides. `va`/`vb` = how much a layer is still (or again) only sky.
 */
export const FLOW = `${GLSL_HEAD}${NOISE}
uniform sampler2D a,b;
uniform vec2 res;
uniform float k,dir,va,vb,time,stars;
uniform vec3 top,mid,low;
uniform vec3 sun,moon;
out vec4 outColor;

vec3 sky(vec2 q,float asp){
  vec3 c=mix(top,mid,smoothstep(0.,.5,q.y));
  c=mix(c,low,smoothstep(.36,.8,q.y));
  float veil=noise(vec2(q.x*asp*1.6+time*.02,q.y*9.))*.6+noise(vec2(q.x*asp*3.7-time*.013,q.y*21.))*.4;
  c=mix(c,mix(mid,low,.7),smoothstep(.52,.86,veil)*.4*smoothstep(.95,.4,q.y));
  if(stars>.01){
    vec2 g=vec2(q.x*asp,q.y)*26.;vec2 id=floor(g);float h=hash(id+11.);
    float d=length(fract(g)-.5-(vec2(hash(id+3.1),hash(id+7.7))-.5)*.6);
    c+=stars*step(.8,h)*(.35+.65*fract(h*13.))*(.75+.25*sin(time*(1.+2.*h)+h*60.))*exp(-d*d*260.)*smoothstep(.75,.35,q.y);
  }
  vec2 s=vec2((q.x-sun.x)*asp,q.y-sun.y);float r=length(s);
  c+=sun.z*(vec3(1.,.86,.62)*smoothstep(.052,.046,r)+mix(low,vec3(1.,.8,.5),.5)*(.5*exp(-r*r*46.)+.32*exp(-r*r*7.)));
  vec2 m=vec2((q.x-moon.x)*asp,q.y-moon.y);float n=length(m);
  float disc=smoothstep(.046,.041,n)*smoothstep(.040,.046,length(m-vec2(-.022,-.012)));
  c+=moon.z*(vec3(.96,.94,.84)*disc+vec3(.4,.5,.75)*.22*exp(-n*n*40.));
  /* Two quiet ranges of hills, the near one already in the night of the page. */
  float x=q.x*asp;
  float far=.775+(noise(vec2(x*1.5+3.,1.))-.5)*.13+(noise(vec2(x*5.,4.))-.5)*.02;
  float near=.87+(noise(vec2(x*1.1+9.,7.))-.5)*.12;
  c=mix(c,mid*.42+low*.16,smoothstep(far-.003,far+.004,q.y));
  c=mix(c,top*.2+low*.045,smoothstep(near-.004,near+.006,q.y));
  return c;
}
/* The picture drawn out along \`way\`, bright places first and farthest. */
vec3 stream(sampler2D s,vec2 uv,vec2 way,float amount,float jitter){
  if(amount<.002)return textureLod(s,uv,0.).rgb;
  vec3 sum=vec3(0);float w=0.,bend=(noise(vec2(uv.x*4.+time*.1,uv.y*4.))-.5)*.16*amount;
  for(int i=0;i<18;i++){
    float f=(float(i)+jitter)/18.;
    vec2 at=uv-way*amount*f;
    at.y+=bend*f*(1.+f);
    vec3 c=textureLod(s,at,0.).rgb;float l=lum(c);
    float g=pow(1.-f,1.4)*(.14+1.3*l);
    sum+=c*g;w+=g;
  }
  return sum/w;
}
void main(){
  vec2 uv=gl_FragCoord.xy/res;float asp=res.x/res.y;
  vec2 q=vec2(uv.x,1.-uv.y);
  vec3 s=(va>.001||vb>.001)?sky(q,asp):vec3(0);
  float x=dir>0.?uv.x:1.-uv.x;
  float edge=x*.6+noise(vec2(uv.x*2.6*asp*.5,uv.y*2.8)+time*.04)*.4;
  float l=smoothstep(0.,1.,(k*1.7-edge)/.7);
  float jitter=hash(gl_FragCoord.xy+fract(time*7.)*113.);
  vec2 way=vec2(dir*.42,0.);
  vec3 A=k<.999?mix(stream(a,uv,way,l,jitter),s,va):vec3(0);
  vec3 B=k>.001?mix(stream(b,uv,-way,1.-l,jitter),s,vb):vec3(0);
  float bell=4.*l*(1.-l);
  float m=clamp(l+(lum(B)-lum(A))*.55*bell,0.,1.);
  vec3 c=mix(A,B,m)+bell*.2*max(A,B)*max(A,B);
  /* Threads of light along the way, in the colours the two pictures have there. */
  if(bell>.002){
    float bend=(noise(vec2(uv.x*asp*1.4-dir*time*.35,q.y*3.))-.5)*.14;
    float y=(q.y+bend)*46.;
    float run=noise(vec2(uv.x*asp*1.1-dir*(time*.9+k*2.),floor(y)*7.3));
    float thread=exp(-pow((fract(y)-.5)*7.,2.))*smoothstep(.5,.95,run)*step(.45,hash(vec2(floor(y),3.7)));
    vec3 hue=max(A,B);
    c+=thread*bell*bell*(.25+hue)*hue*1.1*smoothstep(1.,.7,q.y);
  }
  outColor=vec4(min(c,1.),1.);
}`;

/**
 * The picture on the page: no edge anywhere. It thins out into the night at the top and the bottom (its lights last),
 * and what it is lit by falls, very faintly, on the page above and below it.
 */
export const STAGE = `${GLSL_HEAD}${NOISE}
uniform sampler2D pic;
uniform vec2 res;
uniform vec4 rect;
uniform float on,sides,lod,time;
out vec4 outColor;
/* The picture as a handful of colours, read with a cubic B-spline so none of its few pixels shows. */
vec3 soft(vec2 uv){
  vec2 size=vec2(textureSize(pic,int(lod)));
  vec2 at=uv*size-.5,f=fract(at);at=floor(at);
  vec2 f2=f*f,f3=f2*f,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3;
  vec2 g0=w0+w1,g1=w2+w3,h0=(at-.5+w1/g0)/size,h1=(at+1.5+w3/g1)/size;
  return g0.y*(g0.x*textureLod(pic,h0,lod).rgb+g1.x*textureLod(pic,vec2(h1.x,h0.y),lod).rgb)
        +g1.y*(g0.x*textureLod(pic,vec2(h0.x,h1.y),lod).rgb+g1.x*textureLod(pic,h1,lod).rgb);
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
  vec2 q=(p-rect.xy)/rect.zw;
  vec2 c=clamp(q,vec2(.02),vec2(.98));
  vec3 fall=soft(vec2(c.x,1.-mix(c.y,.5,.35)));
  float far=max(max(-q.y*rect.w/(rect.y+1.),(q.y-1.)*rect.w/(res.y-rect.y-rect.w+1.)),0.);
  float give=pow(clamp(1.-far,0.,1.),2.2)*(1.-.75*smoothstep(.25,.62,abs(q.x-.5)));
  fall=max(mix(vec3(lum(fall)),fall,1.5),0.);
  fall=fall/(1.+1.6*lum(fall))*.17*give;
  float m=0.;vec3 col=vec3(0);
  if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){
    col=textureLod(pic,vec2(q.x,1.-q.y),0.).rgb;
    // No straight line: the night hangs lower at the sides and drifts a little.
    float s=abs(q.x-.5)*2.;
    float w=noise(vec2(q.x*4.+3.,time*.04))*.1+s*s*.1;
    float e=min(smoothstep(-.03,.2+w,q.y-w*.3),smoothstep(-.01,.24+w*.5,1.-q.y));
    e*=mix(1.,smoothstep(0.,.16,min(q.x,1.-q.x)),sides);
    m=smoothstep(0.,1.,e*(1.+.9*lum(col)));
  }
  float grain=(hash(gl_FragCoord.xy)-.5)/255.;
  vec3 light=col*m+(fall+grain*step(.001,give))*(1.-m);
  outColor=vec4(max(light,0.),m)*on;
}`;
