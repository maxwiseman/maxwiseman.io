// The depth pass stores ink coverage and camera-space depth in the two
// channels of a small texture. Its resolution depends on lattice pitch only.
export const meshVertex = `#version 300 es
precision highp float;
layout(location=0) in vec4 vertex;
uniform vec2 camera;
uniform vec3 framing;
out float ink;
mat2 rotate(float a){
  float c=cos(a), s=sin(a);
  return mat2(c,s,-s,c);
}
void main(){
  ink=vertex.w;
  vec3 model=vertex.xyz*.001;
  model.xz=rotate(-camera.x)*model.xz;
  model.yz=rotate(-camera.y)*model.yz;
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
