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

const layers = common + `
uniform sampler2D grain;
uniform sampler2DArray views, fronts;
uniform float journey;
uniform vec2 mast;
// All layers use premultiplied alpha. The bottom 30% is a separate atlas
// so changing the stepped line never reuploads a full landscape.
vec2 lower(vec2 p) {return vec2(p.x, (p.y-.7)/.3);}
vec4 over(vec4 top, vec4 under) {return top + (1.-top.a)*under;}
struct Keys {float air; float wash; float keep; float garden;};
Keys masks(vec2 p, vec4 fibre) {
  float rough = (fibre.g-.5)*.096 + (fibre.b-.5)*.057 + (fibre.r-.5)*.008;
  float diagonal = .318 + .118*p.x + .244*p.y + rough;
  float air = smoothstep(diagonal-.042, diagonal+.044, journey);
  float wash = 1.-smoothstep(.006,.088,abs(journey-diagonal));
  float rise = min(.81, .53 + .314*(.81-p.y) + .051*p.x + rough);
  float flag = (1.-smoothstep(mast.y-.003,mast.y+.013,p.y)) *
               (1.-smoothstep(50.,72.,abs(p.x-mast.x)*sheet.x));
  float keep = smoothstep(rise-.024,rise+.035,journey);
  keep = mix(keep,smoothstep(.786,.848,journey),flag);
  float garden = smoothstep(.377,.408,journey-.166*p.x-rough-.23*(p.y-.74));
  return Keys(air,wash,keep,garden);
}
`;

export const pigment = layers + `
void main() {
  vec4 f = texture(grain, uv);
  Keys k = masks(uv, f);
  vec2 p = uv + (f.rb - .5)*vec2(2.4,4.8)/sheet;
  vec4 color = mix(texture(views,vec3(p,0)), texture(views,vec3(p,1)), k.air);
  color.rgb = mix(color.rgb, mix(vec3(.24,.52,.69),vec3(.81,.91,.94),f.g), k.wash*.76);
  color = over(texture(views,vec3(p,2)) * k.keep,color);
  if (p.y >= .7) {
    vec2 a = lower(p);
    vec4 wall = texture(fronts,vec3(a,0));
    color = over(wall,color);
    color = over(mix(texture(fronts,vec3(a,1))*wall.a, texture(fronts,vec3(a,2)), k.garden),color);
  }
  vec3 c = color.rgb;
  vec3 pool = min(vec3(.18),fwidth(c)*.49);
  float dry = smoothstep(.62,.78,f.b)*.29;
  float depth = 1. + (f.g-.5)*.67 + (f.b-.5)*.49 - dry;
  vec3 paper = vec3(.985,.966,.921);
  vec3 dye = max(vec3(0.),paper-c);
  c = c + dye * (1.-depth) * (1.-dye*.69) - pool;
  result = vec4(c,1.);
}`;

export const drawing = layers + `
uniform sampler2D wash;
uniform sampler2DArray body;
void main() {
  vec2 p = vec2(uv.x, 1.-uv.y);
  vec4 f = texture(grain,p);
  Keys k = masks(p,f);
  vec4 lines = texture(views,vec3(p,0)) * (1.-k.air) * (1.-k.wash*.76);
  lines = over(texture(views,vec3(p,1))*k.keep,lines);
  if (p.y >= .7) {
    vec2 a = lower(p);
    float coverage = texture(body,vec3(a,0)).a;
    lines *= 1.-coverage;
    lines = over(texture(fronts,vec3(a,0)),lines);
    lines *= 1.-mix(texture(body,vec3(a,1)).a*coverage,texture(body,vec3(a,2)).a,k.garden);
    lines = over(mix(texture(fronts,vec3(a,1))*coverage,texture(fronts,vec3(a,2)),k.garden),lines);
  }
  vec3 color = texture(wash,p).rgb;
  float tooth = (f.r-.5)*.105 + (f.b-.5)*.108;
  color += tooth * (.42 + (1.-color)*.87);
  color = color*(1.-lines.a)+lines.rgb;
  vec3 paper = vec3(.985,.966,.921) + tooth*.32;
  // Let some ink extend past the wash, like the last strokes on a dry sheet.
  float edge = mix(f.a, smoothstep(.0,.41,f.a),lines.a);
  result = vec4(mix(paper, color, edge),1.);
}`;
