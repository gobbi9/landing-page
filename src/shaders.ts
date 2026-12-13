export const vertex = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv * 2. - 1., 0., 1.);
}`;

const common = `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 uv;
out vec4 result;
uniform vec2 sheet;
`;

// Once per sheet, not per scroll tick. Channels: fine tooth, broad washes,
// flocculation and the torn outer silhouette. Coordinates are in drawing units.
export const paper = common + `
float random(vec2 p) {
  vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(random(i),random(i+vec2(1,0)),f.x),
             mix(random(i+vec2(0,1)),random(i+1.),f.x),f.y);
}
void main() {
  vec2 p = uv * sheet;
  float tooth = random(gl_FragCoord.xy)*.62 + noise(p*vec2(.93,1.45))*.38;
  float fine = noise(p*.44)*.45 + noise(p*.21)*.3 + tooth*.25;
  float salt = noise(p*.085)*.45 + fine*.55;
  float cloud = noise(p*.008 + salt*.26)*.42 + noise(p*.021)*.26 + noise(p*.043)*.12 + salt*.2;
  vec2 rim = min(uv, 1.-uv)*sheet;
  float margin = min(rim.x*1.2, rim.y);
  float fringe = 29. + (cloud-.5)*112. + (salt-.5)*62. + (tooth-.5)*13.;
  float deckle = smoothstep(3., 23., margin) * smoothstep(-8., 12., margin-fringe);
  result = vec4(tooth, cloud, salt, deckle);
}`;

export const strokeVertex = `#version 300 es
layout(location=0) in vec2 point;
layout(location=1) in vec4 nib;
layout(location=2) in vec4 load;
uniform vec2 sheet;
uniform bool pencil;
out vec2 uv;
out vec4 tip, pigment;
void main() {
  uv = point/sheet + vec2(.5,0.);
  tip = nib;
  pigment = load;
  gl_Position = vec4(uv*2.-1., 0., 1.);
  if (pencil) gl_Position.y *= -1.;
}`;

export const stroke = common + `
in vec4 tip, pigment;
uniform float journey, pressure;
uniform bool pencil;
uniform sampler2D grain;
void main() {
  vec4 f = texture(grain, uv);
  float age = journey - tip.z;
  if (pencil) {
    float width = max(.14, fwidth(tip.x));
    float ink = 1. - smoothstep(1.-width,1.+width,abs(tip.x));
    float alpha = pigment.r * pressure * ink * f.a * (.6 + f.r*.56) * smoothstep(0.,.00034,age);
    result = vec4(vec3(.15,.117,.116)*alpha,alpha);
    return;
  }
  // Strands follow the tangent, so the split hairs turn with a stroke. The wet
  // foot spreads into the tooth of the sheet, then dries in place.
  float hairs = sin(tip.x*104. + .38*sin(tip.y*.045))*.11 + sin(tip.x*43.)*.08;
  float spread = smoothstep(.0,.012,age);
  float edge = abs(tip.x) + (f.b-.5)*.36 + (f.g-.5)*.41 + hairs*.39;
  float front = age / max(.0001,tip.w) - .24*edge*edge + hairs*.48 + (f.b-.5)*.21;
  float footprint = smoothstep(-.13,.04,front) * (1.-smoothstep(.68+.15*spread,1.04,edge));
  float dry = mix(.77+hairs+(f.b-.5)*.53,1.,spread);
  result = pigment * footprint * max(0.,dry);
}`;

const layers = common + `
uniform sampler2D grain, deposits;
uniform sampler2DArray views, fronts;
uniform float journey;
uniform vec2 mast;
const vec3 stock = vec3(.985,.966,.921);
vec2 lower(vec2 p) {return vec2(p.x, (p.y-.7)/.3);}
vec4 over(vec4 top, vec4 under) {return top + (1.-top.a)*under;}
float flag(vec2 p) {
  return (1.-smoothstep(mast.y-.005,mast.y+.009,p.y)) *
         (1.-smoothstep(50.,72.,abs(p.x-mast.x)*sheet.x));
}
vec4 coats(vec2 p, vec4 fibre) {
  vec2 bleed = vec2(fibre.b-.5, fibre.g-.5) * 7./sheet;
  vec4 load = min(texture(deposits, p+bleed)*1.075,1.);
  // Spare the sunset and the houses. The palace and trees, not a blank
  // background, will paint over the latter. Keep the old ridge as distant blue.
  float light = smoothstep(.42,.91,p.x) * (1.-smoothstep(.28,.52,p.y));
  load.g *= (1.-.34*light) * (1.-.88*smoothstep(.44,.61,p.y+(fibre.g-.5)*.09));
  // First coats still let the old window frames show through. Their edges
  // disappear unevenly as a denser coat settles on the same masonry.
  float opacity = clamp(.73 + (fibre.g-.5)*.53 + (fibre.b-.5)*.21,.48,.93);
  load.b *= mix(opacity,1.,smoothstep(.671,.787,journey));
  load.b *= mix(1.,smoothstep(.871,.91,journey),flag(p));
  return load;
}
float rework(vec2 p, vec4 f) {
  float time = .47 + .105*p.x + (f.g-.5)*.058 + (f.b-.5)*.035;
  float glaze = .68 + .29*smoothstep(.695,.842,journey);
  return glaze * smoothstep(time,time+.026,journey);
}
`;

export const pigment = layers + `
void main() {
  vec4 f = texture(grain,uv);
  vec4 k = coats(uv,f);
  vec2 p = uv + (f.rb - .5)*vec2(2.4,4.8)/sheet;
  vec4 rio = texture(views,vec3(p,0));
  vec4 blue = texture(views,vec3(p,1));
  vec4 palace = texture(views,vec3(p,2));
  // Plaster dries before the small brush returns. The timing follows bays,
  // with the smaller irregularities inherited from the same fixed paper.
  float dab = .014*(f.g-.5) + .007*(f.b-.5);
  float houses = .267 + .061*abs(p.x-.42) + dab;
  float bays = .692 + .062*abs(p.x-.55) + .013*sin(22.*p.y) + dab;
  if (journey < .34) {
    vec4 ground = texture(views,vec3(p,3));
    rio = over(ground*(1.-smoothstep(houses,houses+.026,journey)),rio);
  }
  if (journey < .8) {
    vec4 ground = texture(views,vec3(p,4));
    palace = over(ground*(1.-smoothstep(bays,bays+.031,journey)),palace);
  }
  vec4 color = mix(rio,blue,k.g);
  // Dilute cobalt first, richer blue on the return. A thin ochre trial goes
  // across the old roofs before the deeper, more opaque architectural strokes.
  color.rgb = mix(color.rgb, vec3(.22,.54,.72), k.g*(1.-k.g)*1.65);
  if (k.a > 0.) color = over(texture(views,vec3(p,5))*k.a,color);
  color.rgb = mix(color.rgb, vec3(.99,.63,.19), k.b*(1.-k.b)*2.22*palace.a);
  color = over(palace*k.b,color);
  if (p.y >= .7) {
    vec2 a = lower(p);
    vec4 wall = texture(fronts,vec3(a,0));
    color = over(wall,color);
    color = over(texture(fronts,vec3(a,1))*wall.a*(1.-rework(p,f))*smoothstep(houses,houses+.025,journey),color);
    color = over(texture(fronts,vec3(a,2))*k.a,color);
  }
  vec3 c = mix(stock,color.rgb,k.r);
  vec3 pool = min(vec3(.18),fwidth(c)*.49);
  float dry = smoothstep(.62,.78,f.b)*.29;
  float depth = 1. + (f.g-.5)*.67 + (f.b-.5)*.49 - dry;
  vec3 dye = max(vec3(0.),stock-c);
  c = c + dye * (1.-depth) * (1.-dye*.69) - pool;
  result = vec4(c,1.);
}`;

export const drawing = layers + `
uniform sampler2D wash;
uniform sampler2DArray body, masses, clocks;
float nib(vec2 p, float layer, float start, float duration) {
  vec4 timing = texture(clocks,vec3(p,layer));
  float contact = start + duration * timing.r/max(.004,timing.a);
  return smoothstep(contact,contact+.003,journey);
}
void main() {
  vec2 p = vec2(uv.x, 1.-uv.y);
  vec4 f = texture(grain,p);
  vec4 k = coats(p,f);
  float homes = smoothstep(.48,.55,p.y);
  float birds = smoothstep(.57,.67,p.x) * (1.-smoothstep(.245,.29,p.y));
  float old = nib(p,0.,mix(.205,.285+.051*abs(p.x-.42),homes),.044);
  vec4 lines = texture(views,vec3(p,0)) * old * (1.-k.g*(1.-birds*.83));
  if (k.a > 0.) {
    lines *= 1.-texture(masses,vec3(p,5)).a*k.a;
    lines = over(texture(views,vec3(p,2))*k.a,lines);
  }
  lines *= 1.-texture(masses,vec3(p,2)).a * k.b;
  float newInk = nib(p,1.,.741 + .081*abs(p.x-.55) + .012*sin(22.*p.y),.062);
  lines = over(texture(views,vec3(p,1))*k.b*newInk,lines);
  if (p.y >= .7) {
    vec2 a = lower(p);
    float coverage = texture(body,vec3(a,0)).a;
    float street = coverage*(1.-rework(p,f));
    lines *= 1.-coverage;
    lines = over(texture(fronts,vec3(a,0))*smoothstep(.266,.32,journey-.021*p.x),lines);
    lines *= 1.-texture(body,vec3(a,1)).a*street;
    lines = over(texture(fronts,vec3(a,1))*street*smoothstep(.304,.34,journey-.018*p.x),lines);
    lines *= 1.-texture(body,vec3(a,2)).a*k.a;
    lines = over(texture(fronts,vec3(a,2))*k.a,lines);
  }
  lines *= k.r;
  vec3 color = texture(wash,p).rgb;
  float tooth = (f.r-.5)*.105 + (f.b-.5)*.108;
  color += tooth * (.42 + (1.-color)*.87);
  color = color*(1.-lines.a)+lines.rgb;
  float edge = mix(f.a, smoothstep(.0,.41,f.a),lines.a);
  result = vec4(mix(stock + tooth*.32,color,edge),1.);
}`;
