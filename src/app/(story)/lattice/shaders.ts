import { part } from "./channels";
// The depth pass stores ink coverage and camera-space depth in the two
// channels of a small texture. Its resolution depends on lattice pitch only.
export const meshVertex = `#version 300 es
precision highp float;
layout(location=0) in vec4 vertex;
layout(location=1) in vec4 joint;
uniform vec2 camera;
uniform vec3 framing;
uniform float clock;
uniform float action;
uniform float motion;
uniform int scene;
out float ink;
mat2 rotate(float a){
  float c=cos(a), s=sin(a);
  return mat2(c,s,-s,c);
}
float windowed(float t,float a,float b,float c,float d){
  return smoothstep(a,b,t)*(1.-smoothstep(c,d,t));
}
void main(){
  vec3 p=vertex.xyz;
  ink=vertex.w;
  int part=int(joint.w);
  vec2 view=camera;
  float a=action;

  if(scene==1){
    float close=windowed(a,.02,.33,.51,.91);
    if(part==${part.sun})p.x+=sin(clock*.52)*41.;
    if(part==${part.sun} || part==${part.lid}){
      vec2 hinge=vec2(116.,-197.);
      p.yz=hinge+rotate(-1.785*close)*(p.yz-hinge);
    }
    p.y-=close*148.;
    view.y+=.25*close;
  }
  if(scene==2){
    float open=windowed(a,.035,.39,.62,.955);
    float pan=windowed(a,.0,.46,.54,1.);
    if(part==${part.intake}){
      p.xy=joint.xy+rotate(clock*1.12+a*6.283185)*(p.xy-joint.xy);
      p.z+=415.*open;
    }
    if(part==${part.cooler}){
      p.zy=joint.zy+rotate(-clock*1.38-a*6.283185)*(p.zy-joint.zy);
      p.xy+=vec2(-479.,-40.)*open;
    }
    if(part==${part.panel})p+=joint.xyz*open;
    p*=1.-.47*pan;
    view+=vec2(.16,.06)*pan;
  }
  if(scene==3){
    float t=mod(clock,4.8);
    float over=windowed(t,1.1,1.82,2.26,3.04);
    float down=windowed(t,1.85,2.,2.03,2.21);
    float flip=windowed(a,.12,.36,.72,.99);
    float tap=windowed(a,0.,.08,.13,.26);
    if(part==${part.cursor}){
      p.xy+=vec2(-66.,-56.)*max(over,windowed(a,0.,.06,.27,.5));
      p.z-=max(down,tap)*56.;
      p=mix(p,vec3(0.),smoothstep(0.,.27,flip));
    }
    if(part==${part.tag}){
      p.z-=max(down,tap)*24.;
      ink*=1.-max(down,tap)*.37;
    }
    if(part==${part.player}){
      float jump=smoothstep(.39,.68,a);
      p.x+=256.*(1.-2.*jump);
      p.y-=212.*sin(3.14159*jump);
    }
    view.x+=3.141593*flip;
    view.y-=.15*flip;
    p.y+=56.*flip;
  }
  if(scene==4){
    float flip=windowed(a,.08,.39,.58,.94);
    float lift=windowed(a,0.,.25,.76,1.);
    if(part==${part.question}){
      float blink=windowed(mod(clock,3.8),2.55,2.67,2.71,2.88);
      p.y=mix(p.y,joint.y,blink*.94);
    }
    if(part==${part.question} || part==${part.card}){
      p.yz=joint.yz+rotate(3.14159265*flip)*(p.yz-joint.yz);
      p+=vec3(74.,-108.,150.)*lift;
    }
    view+=vec2(.39,-.29)*lift;
    p.x+=60.*lift;
  }
  if(scene==5){
    if(part==${part.trace}){
      float d=fract(clock*.33-(p.x-115.)/320.);
      ink*=1.-.68*windowed(d,.72,.87,.985,1.)*motion;
    }
    float wide=windowed(a,0.,.33,.71,1.);
    float rise=pow(clamp((a-.12)/.57,0.,1.),2.3);
    float distanceScale=1.-.72*smoothstep(.26,.72,a);
    if(part==${part.smoke}){
      float life=(a-.04-joint.x*.24)/.48;
      if(life<=0.||life>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
      float spread=(1.-pow(1.-life,2.))*292.;
      p*=sqrt(life)*(94.+joint.z*36.);
      p+=vec3(joint.y*(spread+joint.z*44.),317.-life*life*(146.+joint.z*95.),115.+joint.z*63.);
      ink*=1.-smoothstep(.52,1.,life);
    }
    if(part==${part.rocket} || part==${part.plume}){
      if(part==${part.plume}){
        if(a<.125||a>.72){gl_Position=vec4(2.,2.,2.,1.);return;}
        float wobble=sin(p.y*30.-a*160.);
        p.xz*=37.*(1.-p.y)*(1.05+.22*wobble);
        p.y=319.+p.y*min(388.,rise*1730.);
        ink+=wobble*.13;
      }
      if(a<.735){
        p.y-=321.;
        p*=distanceScale;
        p.y+=321.-rise*1720.;
        p.x+=rise*149.;
      }else{
        float progress=smoothstep(.74,.97,a);
        p.y+=96.*(1.-progress);
        ink*=progress;
      }
    }
    p*=1.-.41*wide;
    p.y+=108.*wide;
  }
  if(scene==6){
    float open=windowed(a,.02,.37,.62,.99);
    if(part==${part.pin}){
      float pulse=fract(clock*.28-joint.x/48.);
      ink-=.55*windowed(pulse,0.,.06,.09,.19)*motion;
    }
    if(part==${part.substrate} || part==${part.pin})p.z-=242.*open;
    if(part==${part.chipCover})p.z+=242.*open;
    view.x-=.57*open;
    p*=1.-.19*open;
  }
  vec3 model=p*.001;
  model.xz=rotate(-view.x)*model.xz;
  model.yz=rotate(-view.y)*model.yz;
  model*=framing.z;
  gl_Position=vec4(2.*(model.xy+framing.xy),-model.z,1.);
}
`;
export const meshFragment = `#version 300 es
precision highp float;
in float ink;
out vec4 color;
void main(){
  color=vec4(ink*ink,1.-gl_FragCoord.z,0.,1.);
}`;

export const squareVertex = `#version 300 es
precision highp float;
layout(location=0) in vec4 origin;
layout(location=1) in vec4 destination;
uniform highp sampler2D surface;
uniform int columns;
uniform float pixels;
uniform float size;
uniform float progress;
uniform float entrance;
uniform vec2 orbit;
out vec4 positionAndSize;

vec4 sampleSurface(){
  ivec2 cell=ivec2(gl_VertexID%columns,gl_VertexID/columns);
  vec2 uv=(vec2(cell)+.5)/float(columns)-.5;
  float area=0.,depth=0.;
  for(int i=0;i<3;i++) for(int j=0;j<3;j++){
    vec2 value=texelFetch(surface,cell*3+ivec2(i,j),0).rg;
    area+=value.r;
    depth=max(depth,value.g);
  }
  float side=sqrt(area)/3.;
  vec3 p=vec3(uv,2.*depth-1.);
  // Project the sampled XYZ positions through the final part of the orbit.
  // This moves the squares themselves with the model.
  p.xy+=p.z*orbit;
  return vec4(p,side>.085?side/float(columns):0.);
}

float hash(float x){
  return fract(52.982*fract(.06711056*x+.00583715*floor(x/71.)));
}
vec4 fly(){
  float seed=float(gl_VertexID);
  float order=.55*(origin.y+.5)+.21*(origin.x+.5)+.24*hash(seed);
  float t=smoothstep(0.,1.,clamp((progress-.23*order)/.77,0.,1.));
  float arc=sin(3.14159265*t);
  vec4 p=mix(origin,destination,t);
  float yaw=.52*arc;
  p.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*p.xz;
  vec2 drift=vec2(hash(seed*7.+51.),hash(seed*17.+13.))-.5;
  vec2 bend=vec2(-p.y,p.x)*.34+vec2(.055,-.064);
  p.xy=mix(p.xy,p.xy*.66+bend+drift*.15,arc);
  p.z+=.17*arc*(hash(seed+175.)-.5);
  float perspective=1.+.38*p.z*arc;
  p.xy*=perspective;
  p.w=mix(p.w,(.36+.12*drift.x)/float(columns),arc)*perspective;
  return p;
}
void main(){
  vec4 point=progress<0.?sampleSurface():fly();
  if(progress<0. && entrance<1.){
    // Grid Y increases downward. Keep the bottom-up edge uneven and
    // preserve each occupied cell for a morph interrupted during entry.
    float row=(float(gl_VertexID/columns)+.5)/float(columns);
    float delay=.48*(1.-row)+.14*hash(float(gl_VertexID));
    point.w*=max(.0001,smoothstep(delay,delay+.38,entrance));
  }
  positionAndSize=point;
  gl_Position=point.w>0.?vec4(point.xy*vec2(2.,-2.),-point.z,1.):vec4(2.,2.,2.,1.);
  gl_PointSize=ceil(point.w*size*pixels)+2.;
}`;

export const squareFragment = `#version 300 es
precision highp float;
in vec4 positionAndSize;
uniform float foreground;
uniform float pixels;
uniform float size;
out vec4 color;
void main(){
  vec2 center=(positionAndSize.xy*vec2(1.,-1.)+.5)*pixels;
  float width=positionAndSize.w*size*pixels;
  vec2 overlap=clamp(.5+.5*width-abs(gl_FragCoord.xy-center),0.,min(1.,width));
  color=vec4(vec3(foreground),overlap.x*overlap.y);
}`;
