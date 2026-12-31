// A deterministic square plate for the covers. Geometry is specified in a
// 1000-unit scene so the same plate can be used for thumbnails and print.
function paint(canvas, theme, seed) {
  'use strict';
  const c = canvas.getContext('2d');
  const {sin, cos, exp, PI, abs, pow} = Math;
  const turn = PI * 2;
  let n = 2166136261;
  for (const v of String(seed)) n = Math.imul(n ^ v.charCodeAt(0), 16777619);
  function rand() {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  }
  const noise = () => rand() + rand() + rand() - 1.5;
  const warm = '#ffce75', light = '#fff0bd', copper = '#bd803d', pine = '#061411';
  c.save();
  c.setTransform(canvas.width / 1000, 0, 0, canvas.height / 1000, 0, 0);
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = pine;
  c.fillRect(0, 0, 1000, 1000);
  c.lineJoin = 'round';
  c.lineCap = 'round';

  function ramp(x1, y1, x2, y2, stops) {
    const fill = c.createLinearGradient(x1, y1, x2, y2);
    stops.forEach((s, i) => fill.addColorStop(i / (stops.length - 1), s));
    return fill;
  }
  function glow(x, y, w, h, color, a, angle = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(w, h);
    c.globalAlpha = a;
    const grad = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, color);
    grad.addColorStop(.32, color + '70');
    grad.addColorStop(.7, color + '14');
    grad.addColorStop(1, color + '00');
    c.fillStyle = grad;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function path(points, color, width, a) {
    c.globalAlpha = a;
    c.beginPath();
    c.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
    if (!width) {
      c.closePath();
      c.fillStyle = color;
      c.fill();
    } else {
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke();
    }
  }
  function curve(fn, count, color, width, a, begin = 0, end = 1) {
    const points = [];
    for (let i = 0; i <= count; i++) points.push(fn(begin + (end - begin) * i / count));
    path(points, color, width, a);
  }
  function fleck(x, y, a = .65, radius = 1.4, color = light) {
    c.globalAlpha = a;
    c.fillStyle = color;
    c.fillRect(x - radius * .5, y - radius * .5, radius, radius);
  }
  function flare(x, y, s) {
    glow(x, y, 50 * s, 50 * s, warm, .25);
    glow(x, y, 40 * s, 1.6 * s, light, .9);
    glow(x, y, 1.4 * s, 19 * s, warm, .8);
    glow(x, y, 6 * s, 6 * s, '#ffffe7', 1);
  }
  function gold(x1, y1, x2, y2) {
    return ramp(x1, y1, x2, y2, ['#6c4922', '#f6be60', '#fff7cf', '#a26f38', '#ffe6a0', '#734b21']);
  }
  function orb(x, y, r) {
    glow(x, y, r * 3.3, r * 3.3, '#ffb143', .45);
    c.globalAlpha = 1;
    c.fillStyle = ramp(x, y - r, x, y + r, ['#fffde2', '#ffe188', '#c57627']);
    c.beginPath(); c.arc(x, y, r, 0, turn); c.fill();
  }
  // Hand-inked distant ridges, also reused as individual frames on film.
  function landscape(x, y, w, h, phase) {
    c.save();
    c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = ramp(x, y, x, y + h, ['#0c2a29', '#417365', '#d4ad6b', '#1a453a', pine]);
    c.globalAlpha = 1; c.fillRect(x, y, w, h);
    const sx = x + w * (.59 + .12 * sin(phase)), sy = y + h * (.385 + .05 * cos(phase));
    orb(sx, sy, w * .108);
    for (let i = 0; i < 14; i++) {
      const low = sy + noise() * h * .13;
      path([[sx + noise() * w * .28, low], [sx + noise() * w * .35, low]], light, w / 740, .4);
    }
    for (let i = 0; i < 5; i++) {
      const edge = [];
      let rough = 0;
      for (let j = 0; j <= 100; j++) {
        const t = j / 100;
        rough = rough * .77 + .016 * noise();
        const ridge = .39 + .083 * i + .09 * sin(4 * t + i * 2.45 + phase) +
          .032 * cos(17 * t + i) + .011 * sin(45 * t + phase) + rough;
        edge.push([x + t * w, y + h * ridge]);
      }
      const hue = ['#567462', '#36574a', '#20463c', '#12342b', '#081f1b'][i];
      path([...edge, [x + w, y + h], [x, y + h]], hue, 0, .92);
      path(edge, gold(x, y, x + w, y), w / 400, .64);
      if (i === 3 || i === 4) {
        for (let k = 0; k < 130; k++) {
          const p = edge[Math.floor(rand() * edge.length)];
          fleck(p[0], p[1] + h * rand() * .083, .4, .004 * w, warm);
        }
      }
    }
    for (let i = 0; i < 140; i++) {
      const z = rand(), xx = sx + w * noise() * (.015 + z * .2), yy = y + h * (.775 + .225 * z);
      path([[xx, yy], [xx + w * rand() * .1, yy]], warm, .0034 * w, rand() * .56);
    }
    c.restore();
  }

  function picture() {
    for (let i = 3; i >= 0; i--) {
      c.save();
      c.translate(349 + i * 76, 270 - 17 * i);
      c.transform(.95 - i * .067, -.22 + i * .104, -.024, 1 - .026 * i);
      const w = 390, h = 538;
      path([[-9, -9], [w+9, -9], [w+9, h+9], [-9, h+9]], '#040d0a', 0, .92);
      landscape(0, 0, w, h, .38 * i + rand() * 2);
      if (i) path([[0, 0], [w, 0], [w, h], [0, h]], pine, 0, .18 * i);
      const rim = gold(0, 0, w, h);
      for (const [s, width] of [[-10, 1.3], [-4, 6], [0, 1], [8, .9], [13, .7]]) {
        path([[s, s], [w-s, s], [w-s, h-s], [s, h-s], [s, s]], rim, width, .97 - i*.14);
      }
      glow(120, -5, 138, 14, warm, .45);
      flare(120, -5, 1.1);
      if (!i) flare(330, h + 3, 1.5);
      c.restore();
    }
  }

  function wave() {
    const center = .6 + noise() * .03;
    const phase = rand() * turn;
    const height = t => 33 + 206 * exp(-pow((t - center) * 6, 2)) + 66 * exp(-pow((t - .8) * 12, 2));
    const base = t => 519 - 44 * t + 43 * sin(6 * t + phase);
    const ink = gold(140, 0, 980, 0);
    glow(602, base(.6), 455, 270, '#fbc568', .12);
    for (let i = 0; i < 400; i++) {
      const t = i / 400, h = height(t) * (.18 + pow(rand(), 3) * .85) * (.42 + .54 * abs(sin(28 * t + phase)));
      const x = 1000 * t, y = base(t);
      path([[x, y-h], [x, y+h]], warm, 1.1, .2 * sin(t * PI));
      glow(x, y, 2.5, h, '#ffc362', .32);
    }
    for (let i = 0; i < 57; i++) {
      const u = i / 56, phi = turn * u;
      const flow = t => {
        const h = height(t), w = (t - center) * 22 + phase;
        return [t * 1000, base(t) + h * (.71 * sin(w + 3.8*u) + .34 * sin(w * .61 + phi) + .12 * cos(w * 1.74 + phi))];
      };
      curve(flow, 140, ink, i % 9 ? .78 : 1.7, i % 9 ? .22 : .67);
      for (let j = 0; j < 130; j++) {
        const t = center + noise() * .29;
        const [x, y] = flow(t);
        fleck(x, y + 14 * noise(), rand() * .87, rand() * 2.2, j%2?warm:light);
      }
    }
    curve(t => [t * 1000, base(t)], 140, light, 1.9, .9);
    for (let j = 0; j < 18; j++) {
      const t = .32 + rand() * .53;
      glow(t * 1000, base(t), 80, 13, warm, .19);
    }
    flare(center * 1000, base(center), 2.5);
    for (let i = 0; i < 670; i++) {
      const x = center * 1000 + noise() * 135, y = base(center) + noise() * 235;
      fleck(x, y, rand()*.86, rand()*2.4);
      if (i % 71 === 0) flare(x, y, .5 + rand()*.66);
    }
  }

  function video() {
    // A strip emerging toward the viewer in an S-shaped turn. Sample the
    // edges and the tangent separately, so each still follows the ribbon.
    const phase = rand() * .6;
    function ribbon(t, v) {
      const theta = turn * (t - .147) + phase;
      const w = 68 + 75 * t;
      return [603 + 158 * sin(theta) + v * w,
        174 + 612 * t - v * (45 + 35 * t) * cos(theta)];
    }
    const rim = gold(302, 83, 866, 728);
    for (let k = 0; k < 140; k++) {
      const t = k/140, u = (k+1)/140;
      path([ribbon(t,-1),ribbon(t,1),ribbon(u,1),ribbon(u,-1)], '#143729', 0, 1);
      path([ribbon(t,-1),ribbon(t,1),ribbon(u,1),ribbon(u,-1)], warm, 0, .4*pow(abs(sin(t*turn)),4));
      if (k%2) for (const s of [-1,1]) {
        path([ribbon(t,.81*s),ribbon(t,.93*s),ribbon(u,.93*s),ribbon(u,.81*s)], light, 0, .81);
      }
    }
    for (const v of [-1,-.97,-.764,.764,.97,1]) {
      curve(t=>ribbon(t,v),200,rim,abs(v)===1?2.8:1.2,.96);
    }
    const cuts=[0,.071,.143,.225,.318,.456,.573,.672,.796,1];
    for(let i=0; i<cuts.length-1; i++) {
      const lo=cuts[i]+.006, hi=cuts[i+1]-.006;
      const points=[];
      for (let j=0;j<=12;j++) points.push(ribbon(lo+(hi-lo)*j/12,-.73));
      for (let j=12;j>=0;j--) points.push(ribbon(lo+(hi-lo)*j/12,.73));
      const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
      const l=Math.min(...xs), u=Math.min(...ys), w=Math.max(...xs)-l, h=Math.max(...ys)-u;
      c.save();
      path(points,pine,0,1); c.clip();
      landscape(l,u,w,h,i*.57);
      c.restore();
      path([...points,points[0]],light,1.2,.65);
    }
    for(const t of [.13,.36,.54,.75,.91]) flare(...ribbon(t,1),1.3);
  }

  function tools() {
    const x = 604, y = 470, phase = rand() * turn;
    glow(x,y,269,269,warm,.19);
    function orbit(radius, tilt, angle, ring) {
      const point = t => {
        const a = t * turn;
        const rx = cos(a) * radius, ry = sin(a) * radius * tilt;
        return [x + cos(angle)*rx - sin(angle)*ry, y + sin(angle)*rx + cos(angle)*ry];
      };
      const ink = gold(x-radius,y-radius*.3,x+radius,y+radius*.3);
      curve(point,200,ink,ring ? 2.4 : .85,ring ? .85 : .48);
      if(!ring)return;
      for(let i=0;i<1080;i++){
        const t = rand(), [px,py]=point(t);
        const d = 2 + 8 * pow(sin(phase+t*turn),2);
        fleck(px+noise()*d, py+noise()*d, rand()*.83, .8 + rand()*1.7, i%2 ? warm:light);
      }
      const u = .2 + .8 * rand();
      orb(...point(u), 3 + rand()*5);
      flare(...point((u+.35)%1),1.5);
    }
    orbit(290,1,0,false);
    orbit(283,1,0,false);
    for(let i=0;i<180;i++){
      const angle = i / 180 * turn, r = i%5 ? 279 : 272;
      path([[x+cos(angle)*r,y+sin(angle)*r],[x+cos(angle)*284,y+sin(angle)*284]],warm,.85,.71);
    }
    for(const [r,tilt,angle] of [[325,.26,-.49],[293,.32,.58],[263,.49,-1.65],[202,.7,-.39]]){
      orbit(r,tilt,angle,true);
      orbit(r-8,tilt,angle,false);
    }
    for(let i=0;i<2000;i++){
      const u = rand()*turn, v = rand()*2-1, r = (78+noise()*9)*Math.sqrt(1-v*v);
      fleck(x+cos(u)*r,y+sin(u)*r,.19+rand()*.68,rand()*2.3,light);
    }
    glow(x,y,120,120,warm,.6);
    glow(x,y,48,48,light,.85);
    flare(x,y,3);
  }
  glow(637,450,541,488,'#2f7565',.39);
  glow(633,415,340,500,'#a67834',.19,.42);
  glow(612,866,326,45,'#ecaf50',.21);
  glow(633,893,97,154,'#a76b2a',.19);
  for(let i=0;i<1200;i++){
    const x = 614 + noise()*229, y=460 + noise()*306;
    fleck(x,y,rand()*.55,rand()*1.9, warm);
    if(i%89===0)glow(x,y,8,8,warm,.13);
  }
  if(theme==='picture') picture();
  else if(theme==='video') video();
  else if(theme==='tools') tools();
  else wave();
  for(let i=0;i<780;i++){
    const x = 615 + noise()*218, y=465 + noise()*271;
    fleck(x,y,rand()*.81,rand()*2.2,light);
    if(i%101===0)flare(x,y,.4+rand()*.51);
  }
  // Keep the edges soft when the plate is mounted on a larger canvas.
  c.globalAlpha=1;
  for (const [x,y,w,h] of [[0,0,353,0],[1000,0,-80,0],[0,0,0,170],[0,1000,0,-160]]) {
    c.fillStyle=ramp(x,y,x+w,y+h,[pine,pine+'77',pine+'00']);
    c.fillRect(0,0,1000,1000);
  }
  c.restore();
}
