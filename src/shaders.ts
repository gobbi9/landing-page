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
uniform bool dark;
uniform bool pencil;
uniform sampler2D grain;
void main() {
  vec4 f = texture(grain, uv);
  float age = journey - tip.z;
  if (pencil) {
    float width = max(.14, fwidth(tip.x));
    float ink = 1. - smoothstep(1.-width,1.+width,abs(tip.x));
    float alpha = pigment.r * pressure * ink * f.a * (.6 + f.r*.56) * smoothstep(0.,.00034,age);
    vec3 graphite = dark ? vec3(.87,.84,.77) : vec3(.15,.117,.116);
    result = vec4(graphite*alpha,alpha);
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
const vec3 stock = vec3(.985,.966,.921);
vec2 lower(vec2 p) {return vec2(p.x, (p.y-.7)/.3);}
vec4 over(vec4 top, vec4 under) {return top + (1.-top.a)*under;}
float city() {return journey > .69 ? 5. : 2.;}
vec4 coats(vec2 p, vec4 fibre) {
  vec2 bleed = (fibre.bg-.5) * 7./sheet;
  vec4 load = min(texture(deposits, p+bleed)*1.075,1.);
  if (journey <= .4) return load;
  load.r = 1.;
  // Capillary spread fills the gaps between bristles as each coat dries.
  // The green channel is fixed at one before the subject's study begins.
  if (journey <= .69) {
    load.g = max(load.g, smoothstep(.455,.47,journey));
    load.b = max(load.b, smoothstep(.542,.569,journey));
    load.a = max(load.a, smoothstep(.591,.613,journey));
  } else {
    load.g = max(load.g, smoothstep(.752,.767,journey));
    load.b = max(load.b, smoothstep(.844,.872,journey));
    load.a = max(load.a, smoothstep(.896,.93,journey));
    float pole = (668. - 560.*min(.94,.35+sheet.x/2150.))/sheet.y;
    load.a *= mix(smoothstep(.927,.953,journey),1.,smoothstep(pole-.006,pole+.004,p.y));
  }
  return load;
}`;

export const pigment = layers + `
void main() {
  vec4 f = texture(grain,uv);
  vec2 p = uv + (f.rb - .5)*vec2(2.4,4.8)/sheet;
  vec4 color = texture(views,vec3(p,0));
  float houses = .267 + .061*abs(p.x-.42) + .014*(f.g-.5) + .007*(f.b-.5);
  if (journey < .34) {
    vec4 ground = texture(views,vec3(p,1));
    color = over(ground*(1.-smoothstep(houses,houses+.026,journey)),color);
  }
  if (p.y >= .7) {
    vec2 a = lower(p);
    vec4 wall = texture(fronts,vec3(a,0));
    color = over(wall,color);
    color = over(texture(fronts,vec3(a,1))*wall.a*smoothstep(houses,houses+.025,journey),color);
  }
  vec4 k = coats(uv,f);
  if (journey > .69) color = over(texture(views,vec3(p,3)),texture(views,vec3(p,2)));
  if (journey > .4) {
    float base = city();
    vec4 scenery = texture(views,vec3(p,base));
    color = mix(color,scenery,k.g);
    color.rgb = mix(color.rgb,vec3(.39,.61,.78),k.g*(1.-k.g)*1.34);
    vec4 undercoat = texture(views,vec3(p,base+2.));
    vec4 filled = texture(views,vec3(p,base+1.));
    color = over(mix(undercoat,filled,k.a)*k.b,color);
  }
  vec3 c = mix(stock,color.rgb,k.r);
  vec3 pool = min(vec3(.18),fwidth(c)*.49);
  float dry = smoothstep(.62,.78,f.b)*.29;
  float depth = 1. + (f.g-.5)*.67 + (f.b-.5)*.49 - dry;
  vec3 dye = max(vec3(0.),stock-c);
  result = vec4(c + dye*(1.-depth)*(1.-dye*.69) - pool,1.);
}`;

export const drawing = layers + `
uniform sampler2D wash;
uniform sampler2DArray body, colorLayers;
uniform bool dark;
vec4 cityInk(vec2 p, float base, vec4 k, float start) {
  vec4 sky = texture(views,vec3(p,base));
  float opacity = mix(texture(colorLayers,vec3(p,base+2.)).a, texture(colorLayers,vec3(p,base+1.)).a, k.a);
  vec4 timing = texture(views,vec3(p,base+2.));
  float when = start + .058 * timing.r / max(.004,timing.a);
  float pressure = smoothstep(when,when+.004,journey)*k.b*k.a;
  return over(texture(views,vec3(p,base+1.))*pressure,sky*(1.-opacity*k.b));
}
vec4 rioInk(vec2 p) {
  vec4 timing = texture(views,vec3(p,1));
  float start = mix(.205,.285+.051*abs(p.x-.42),smoothstep(.48,.55,p.y));
  float contact = start + .044*timing.r/max(.004,timing.a);
  vec4 lines = texture(views,vec3(p,0))*smoothstep(contact,contact+.003,journey);
  if (p.y >= .7) {
    vec2 a = lower(p);
    float coverage = texture(body,vec3(a,0)).a;
    lines *= 1.-coverage;
    lines = over(texture(fronts,vec3(a,0))*smoothstep(.266,.32,journey-.021*p.x),lines);
    lines *= 1.-texture(body,vec3(a,1)).a*coverage;
    lines = over(texture(fronts,vec3(a,1))*coverage*smoothstep(.304,.34,journey-.018*p.x),lines);
  }
  return lines;
}
void main() {
  vec2 p = vec2(uv.x, 1.-uv.y);
  vec4 f = texture(grain,p);
  vec4 k = coats(p,f);
  float tooth = (f.r-.5)*.105 + (f.b-.5)*.108;
  vec3 paper = (dark ? vec3(.071,.106,.118) : stock) + tooth*.25;
  vec4 lines = vec4(0.);
  if (k.g < 1.) {
    lines = journey > .69 ? cityInk(p,2.,vec4(1.),.555) : rioInk(p)*k.r;
    lines *= 1.-k.g;
  }
  if (k.g > 0.) {
    vec4 fresh = cityInk(p,city(),k,journey > .69 ? .866 : .555);
    lines = over(fresh*smoothstep(.37,1.,k.g),lines);
  }
  vec3 color = texture(wash,p).rgb;
  color += tooth * (.42 + (1.-color)*.87);
  color = color*(1.-lines.a)+lines.rgb;
  result = vec4(mix(paper,color,f.a*(dark ? smoothstep(.0,.43,k.r) : 1.)),1.);
}`;
