import { Brush, type Frame, type Path, mix, paint } from './brush.ts';
import { bough, canopy, sky, tree } from './air.ts';
import type { Strokes } from './strokes.ts';

const butter = '#f5c764', yellow = '#dfa347', trim = '#fff0cc', ochre = '#a76939';
const slate = '#34445c', blue = '#647d92', umber = '#5b3930';

export function schlossgarten(b: Brush, f: Frame): void {
  sky(b, f, true);
  const e = f.edge + 30;
  for (const sign of [-1, 1]) {
    for (let x = e; x > 195; x -= 76) tree(b, sign * x, 644, b.r(164, 304));
    tree(b, sign * (e-37), 642, b.r(339, 452));
  }
  b.tint([[-e,624],[e,621],[e,933],[-e,933]], '#929b4b', 1, 8);
  for (const sign of [-1, 1]) {
    b.tint([[0,653],[sign*e,603],[sign*e,659],[0,691]],'#354c38',.58,6);
    b.tint([[sign*96,644],[sign*131,644],[sign*e*.89,916],[sign*e*.55,916]], '#e8cda3', 1, 4);
  }
  for (const y of [704, 747, 822]) {
    b.tint([[-e,y],[e,y-7],[e,y+17],[-e,y+24]], '#f3d4a4', .88, 4);
    b.stroke(-e,y,e,y-8,2,ochre,.67);
  }
  for (let i = 0; i < 295; i++) {
    const x = b.r(-e,e), y = b.r(675,904);
    b.dab(x,y,b.r(21,144),b.r(2,21),b.pick([paint.sun,'#335743','#687b39','#e2af58',trim]),b.r(.05,.32),-.03);
    if (i % 4 === 0) b.stroke(x,y,x+b.r(10,112),y-1,b.r(.6,2.6),canopy[0],.58);
  }
  for (const side of [-1,1]) {
    for (let j = 0; j < 4; j++) {
      const x = side * mix(164, e, j/3);
      const y = 717 + 154 * (j/3)**1.5;
      const radius = 19 + j*14;
      b.dab(x,y,radius*2.4,13,canopy[0],.66,-.05);
      bough(b,x,y-radius*.75,radius);
    }
  }
}

function windowBay(b: Brush, x: number, y: number, w: number, h: number, arch: boolean): void {
  const top = arch ? 6 : 0;
  b.box(x-3,y-3,w+6,h+6,trim);
  b.tint([[x,y+h],[x,y+top],[x+w*.27,y],[x+w*.7,y],[x+w,y+top],[x+w,y+h]], b.pick([slate, '#353741', '#554343', '#42606c']));
  b.box(x+2,y+5,w*.33,h*.62, '#b6ccca',.6);
  b.line([[x,y+h],[x,y+top],[x+w/2,y-1],[x+w,y+top],[x+w,y+h]],1.7,umber);
  b.stroke(x+w*.5,y,x+w*.5,y+h,1.9,trim);
  const pitch = h > 35 ? h/3 : h/2;
  for (let i = pitch; i < h-1; i+=pitch) b.stroke(x,y+i,x+w,y+i,1.6,trim);
  b.stroke(x-6,y+h+4,x+w+6,y+h+3,2.35,umber);
  b.stroke(x-5,y+h+1,x+w+5,y+h+1,2.1,trim);
  if (arch) {
    b.line([[x-5,y+1],[x+w/2,y-9],[x+w+5,y+1]],3,ochre);
    b.stroke(x+w/2,y-10,x+w/2,y-3,5,trim);
  }
}

function cornice(b: Brush, x: number, y: number, w: number, depth: number): void {
  b.box(x,y,w,depth,trim);
  b.box(x,y+depth,w,depth*.71,ochre,.64);
  b.stroke(x-3,y-1,x+w+4,y,2.1,umber);
  b.stroke(x-2,y+depth,x+w+3,y+depth+1,2.4,umber);
}

function stonework(b: Brush, w: number, h: number): void {
  for (let i = 0; i < w*.37; i++) {
    const x = b.r(0,w), y = b.r(0,h);
    b.dab(x,y,b.r(4,29),b.r(5,28),b.pick([trim,ochre,paint.tile]),b.r(.04,.19));
    if (i % 5 === 0) b.line([[x-15,y],[x,y],[x,y+7],[x+9,y+7]],1.1,umber,.43);
  }
}

// Each wing has a pitched slate roof, attic lights and three tiers of bays.
function wing(b: Brush, width: number, count: number, centre: boolean): void {
  const roof: Path = [[-3,0],[17,-75],[width-14,-75],[width+4,0]];
  b.plane(roof, slate);
  b.clip(roof, () => {
    for (let i = 0; i < width*.6; i++) {
      const x = b.r(0,width), y = b.r(-70,0);
      b.dab(x,y,b.r(3,20),b.r(6,17),b.pick([blue,'#212838',paint.cobalt]),b.r(.16,.6),-.39);
      b.stroke(x,y,x-5,y+14,1.35,blue,.67);
    }
  });
  b.line(roof,3.1);
  b.stroke(18,-72,width-7,-71,2.1,blue);
  b.plane([[0,0],[width,0],[width,244],[0,244]], centre ? butter : '#e6b957');
  b.clip([[0,0],[width,0],[width,244],[0,244]], () => stonework(b,width,244));
  b.tint([[0,0],[width,0],[width,21],[27,32],[0,82]],umber,.21,4);
  const d = width/count;
  for (let i = 0; i < count; i++) {
    const x = (i+.5)*d, w = centre ? 22 : 18;
    if (!centre || Math.abs(x - width/2) > 135) {
      b.tint([[x-13,-16],[x-11,-37],[x,-49],[x+11,-36],[x+13,-16]],trim);
      b.box(x-6,-34,12,18,'#222934');
      b.line([[x-15,-35],[x,-50],[x+14,-35]],2.3);
      b.stroke(x,-32,x,-15,1.4,trim);
    }
    if (centre && Math.abs(x-width/2)<65) continue;
    windowBay(b,x-w*.45,33,w*.9,27,false);
    windowBay(b,x-w*.5,95,w,47,centre);
    windowBay(b,x-w*.5,181,w,35,false);
    if (i % 3 === 0 || centre) {
      b.box(x-d/2,12,6,148,trim,.72);
      b.stroke(x-d/2+7,11,x-d/2+7,160,1.45,ochre);
      b.stroke(x-d/2-1,16,x-d/2+8,16,4,trim);
    }
  }
  cornice(b,-5,0,width+10,9);
  cornice(b,0,158,width,4);
  cornice(b,0,233,width,7);
  for (const x of [0,width]) b.stroke(x,0,x,243,2.8,umber);
}

const cupola: Path = [[-75,0],[-70,-29],[-55,-65],[-37,-91],[-31,-107],[31,-107],[38,-90],[55,-64],[70,-28],[75,0]];
const pediment: Path = [[-130,422],[0,355],[130,422]];

function dome(b: Brush): void {
  b.plane([[-70,0],[70,0],[70,79],[-70,79]],yellow);
  b.box(37,0,32,77,umber,.23);
  for (const x of [-47,0,47]) windowBay(b,x-10,21,20,34,true);
  b.plane(cupola,slate);
  b.tint([[-68,-3],[-50,-63],[-34,-93],[-23,-96],[-36,-48],[-45,-5]],'#63869a',.91,3);
  b.tint([[-35,-6],[-21,-94],[8,-97],[12,-43],[10,-4]],blue,.65,4);
  b.tint([[24,-100],[37,-82],[68,-10],[47,-6]],'#1e293c',.8);
  b.line(cupola,3.8);
  for (const x of [-54,-23,23,54]) b.line([[x,0],[x*.87,-44],[x*.46,-105]],2,paint.ink);
  for (const x of [-47,47]) {
    b.dab(x,-38,9,15,trim,1);
    b.dab(x,-38,5,9,blue,1);
    b.line([[x-9,-36],[x,-55],[x+8,-36],[x,-23],[x-9,-36]],1.7,umber);
  }
  cornice(b,-78,-4,156,6);
  b.plane([[-32,-153],[32,-153],[32,-107],[-32,-107]],butter);
  for (const x of [-21,0,21]) windowBay(b,x-4,-142,9,28,false);
  cornice(b,-38,-113,76,7);
  b.tint([[-40,-151],[-21,-162],[0,-184],[21,-163],[40,-151]], '#457076');
  b.line([[-42,-151],[0,-183],[43,-151]],3.7);
  b.stroke(0,-189,0,-169,6,paint.sun);
}

function sculpture(b: Brush, x: number, y: number, s: number): void {
  b.place(x,y,s,()=>{
    b.tint([[-16,0],[-14,-11],[-6,-13],[-11,-24],[-16,-32],[-10,-38],[-5,-38],[-6,-47],[1,-51],[6,-47],[4,-39],[15,-34],[12,-27],[6,-26],[10,-11],[17,-8],[17,0]],trim);
    b.line([[-12,-36],[-5,-36],[-6,-48],[2,-51],[6,-47],[4,-39],[14,-34],[8,-23],[14,-7]],2,slate);
    b.hatch(-6,-28,14,19,6,slate);
    b.stroke(-19,0,20,0,3,umber);
  });
}

function centralBay(b: Brush): void {
  b.plane([[-127,421],[128,421],[129,663],[-128,663]],'#f1bd63');
  b.tint([[-132,427],[125,429],[132,468],[-110,451]],umber,.38,3);
  for (const x of [-97,-49,0,49,97]) {
    windowBay(b,x-11,454,22,27,false);
    windowBay(b,x-13,508,26,45,true);
    b.box(x-14,589,28,72,'#3b3040');
    b.stroke(x,593,x,662,2.7,ochre);
    for (let y = 605; y<650; y+=20) b.stroke(x-12,y,x+13,y,1.6,ochre);
  }
  b.box(-85,571,170,93,umber,.62);
  for (const x of [-119,-73,-24,24,73,119]) {
    b.box(x-6,436,12,228,trim);
    b.box(x+3,442,6,218,'#c89c62');
    b.stroke(x+9,445,x+9,660,1.8,umber);
    for (const y of [438,566,642]) b.box(x-10,y,20,8,trim);
  }
  cornice(b,-87,567,174,9);
  for (let x=-80;x<=80;x+=7) b.stroke(x,548,x,569,2.1);
  b.stroke(-83,551,84,551,3.8);
  b.plane(pediment,trim);
  b.line(pediment,8,slate);
  b.line([[-97,414],[0,366],[97,414],[-97,414]],2.4,ochre);
  for (let i=0;i<31;i++) {
    const x=b.r(-62,62);
    b.dab(x,403,b.r(3,16),b.r(3,14),b.pick([ochre,stoneBlue,trim]),.45);
  }
  b.line([[-14,386],[0,379],[13,386],[11,404],[0,412],[-11,403],[-14,386]],3.2,umber);
  cornice(b,-136,419,272,10);
  for (const y of [657,664,672]) b.stroke(-98,y,99,y,5,stoneBlue);
}
const stoneBlue = '#918e84';

function gatehouse(b: Brush): void {
  b.plane([[-74,0],[74,0],[74,77],[-74,77]],yellow);
  b.tint([[-82,0],[0,-42],[84,0]],slate);
  b.line([[-85,0],[0,-44],[86,0]],3);
  cornice(b,-82,0,164,8);
  for (const x of [-31,31]) windowBay(b,x-10,28,20,32,false);
  b.stroke(-74,77,75,77,4,umber);
}

function scale(f: Frame): number { return Math.min(.94, .35 + f.width/2150); }

export function karlsruhePalace(b: Brush, f: Frame): void {
  const s = scale(f);
  b.place(0,668*(1-s),s,()=>{
    b.place(0,291,1,()=>dome(b));
    for (const side of [-1,1]) {
      b.place(side < 0 ? -864 : 302, side < 0 ? 391 : 422, 1, ()=>wing(b,562,12,false),-.055*side);
      b.place(side*819,345,.44,()=>dome(b));
      b.place(side*819-62,386,1,()=>wing(b,124,3,false));
    }
    b.place(-309,422,1,()=>wing(b,618,13,true));
    for (const x of [-285,-212,-155,155,212,285]) sculpture(b,x,418,.71);
    centralBay(b);
    for (const side of [-1,1]) {
      b.place(side*222,605,1,()=>gatehouse(b));
      b.box(side*129-14,618,28,66,yellow);
      sculpture(b,side*129,618,1.1);
      for (const x of [346,423,488,573,645,704]) {
        b.stroke(side*x,676,side*x,638,5,umber);
        bough(b,side*x,633,19,canopy,.65);
      }
    }
    b.stroke(0,113,0,26,2.6);
    const flag: Path = [[1,30],[29,37],[49,53],[72,55],[63,86],[33,78],[1,61]];
    b.tint(flag,'#f9b839');
    b.line([[0,46],[21,52],[45,66],[68,70]],10,'#bf3f26');
    b.line(flag,1.65,umber);
  });
}

export function palaceStudy(pen: Strokes, f: Frame): void {
  const s = scale(f);
  const local = (path: Path): Path => path.map(([x,y]) => [x*s,mix(668,y,s)]);
  pen.sketch([
    local([[-859,392],[-309,422],[-309,665],[309,665],[309,422],[859,392]]),
    local(pediment), local([[-65,353],[-65,291],...cupola.map(([x,y]): [number,number] => [x,291+y]),[69,353]]),
    local([[-32,176],[-32,138],[0,108],[35,138],[35,178]]),
    local([[-859,316],[-309,346],[-115,349],[0,355],[104,345],[309,346],[859,316]]),
  ],.768,.808,2.7,.89);
  const bays: Path[]=[];
  for (let i=-11;i<=11;i++) {
    const x=i*48;
    bays.push(local([[x-11,558],[x-11,507],[x,501],[x+11,507],[x+11,557],[x-11,557]]));
  }
  pen.sketch(bays,.808,.841,1.9,.82);
}
