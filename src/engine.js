/* Mascot rig + exercise animations. Pure functions: drawMove(ex, t) -> SVG inner markup. */
const F = 196;                                   // floor line
const LN = { ua: 24, fa: 22, th: 37, sn: 35, to: 46 };
const RD = { ua: [4.9, 4.1], fa: [4, 3.2], th: [8, 6], sn: [5.8, 4], ft: [3.5, 2.9], hand: 3.2 };
const rad = d => d * Math.PI / 180;
const dir = a => [Math.sin(rad(a)), Math.cos(rad(a))];
const add = (p, v, s = 1) => [p[0] + v[0] * s, p[1] + v[1] * s];
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const f = n => Math.round(n * 10) / 10;
let UID = 0;

function mix(a, b, t) {
  if (typeof a === 'number') return a + (b - a) * t;
  if (Array.isArray(a)) return a.map((v, i) => mix(v, b[i], t));
  if (a && typeof a === 'object') { const o = {}; for (const k in a) o[k] = (b && k in b) ? mix(a[k], b[k], t) : a[k]; return o; }
  return a;
}
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
function rep(t) {            // 0 → 1 → 0 with short holds, like a controlled rep
  if (t < .38) return ease(t / .38);
  if (t < .46) return 1;
  if (t < .92) return 1 - ease((t - .46) / .46);
  return 0;
}
const breathe = t => .5 - .5 * Math.cos(2 * Math.PI * t);

function limb(root, s, l1, l2, side) {
  if (s.k) return [s.k, s.e];
  if (s.to) {
    const dx = s.to[0] - root[0], dy = s.to[1] - root[1], d = Math.hypot(dx, dy) || .01;
    const max = l1 + l2 - .01, dd = Math.min(d, max), base = Math.atan2(dy, dx);
    const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd))));
    const th = base - (s.bend || 1) * a;
    const j = [root[0] + l1 * Math.cos(th), root[1] + l1 * Math.sin(th)];
    return [j, d > max ? [root[0] + dx / d * max, root[1] + dy / d * max] : s.to];
  }
  const sc = s.s || [1, 1];
  const j = add(root, dir(s.a[0] * side), l1 * sc[0]);
  return [j, add(j, dir(s.a[1] * side), l2 * sc[1])];
}

/* ---------- drawing primitives ---------- */
function cap(p0, p1, r0, r1, cls, op) {
  let dx = p1[0] - p0[0], dy = p1[1] - p0[1], d = Math.hypot(dx, dy);
  if (d < .01) { dx = 0; dy = 1; d = 1; } dx /= d; dy /= d; const nx = -dy, ny = dx;
  return `<path class="${cls}"${op != null ? ` opacity="${f(op)}"` : ''} d="M${f(p0[0] + nx * r0)} ${f(p0[1] + ny * r0)}L${f(p1[0] + nx * r1)} ${f(p1[1] + ny * r1)}A${r1} ${r1} 0 0 0 ${f(p1[0] - nx * r1)} ${f(p1[1] - ny * r1)}L${f(p0[0] - nx * r0)} ${f(p0[1] - ny * r0)}A${r0} ${r0} 0 0 0 ${f(p0[0] + nx * r0)} ${f(p0[1] + ny * r0)}Z"/>`;
}
function smooth(pts) {                           // closed Catmull-Rom → cubic béziers
  const n = pts.length; let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}
const ln = (a, b, w, cls) => `<line class="${cls}" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke-width="${w}" stroke-linecap="round"/>`;
const ci = (p, r, cls) => `<circle class="${cls}" cx="${f(p[0])}" cy="${f(p[1])}" r="${r}"/>`;
const rc = (x, y, w, h, r, cls) => `<rect class="${cls}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}"/>`;
const el = (cx, cy, rx, ry, cls, op, rot) => `<ellipse class="${cls}" cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}"${op != null ? ` opacity="${f(op)}"` : ''}${rot ? ` transform="rotate(${rot} ${f(cx)} ${f(cy)})"` : ''}/>`;
const floor = (a = 22, b = 218) => ln([a, F + .5], [b, F + .5], 1.5, 'fl');
const dbEnd = p => ci(p, 5.4, 'wtf') + ci(p, 2.1, 'wt2');
function dbLen(p, ang) {
  const d = dir(ang), n = [-d[1], d[0]], a = add(p, d, -6.5), b = add(p, d, 6.5);
  return ln(a, b, 2.6, 'wt') + ln(add(a, n, -4), add(a, n, 4), 4.6, 'wt') + ln(add(b, n, -4), add(b, n, 4), 4.6, 'wt');
}
const kbell = p => `<path class="wt" fill="none" stroke-width="2.6" d="M${f(p[0] - 4.5)} ${f(p[1] + 5)}C${f(p[0] - 6)} ${f(p[1] - 4)} ${f(p[0] + 6)} ${f(p[1] - 4)} ${f(p[0] + 4.5)} ${f(p[1] + 5)}"/>` + ci([p[0], p[1] + 10.5], 7.6, 'wtf');

/* ---------- the figure ---------- */
/* limb silhouettes: [s along limb, front/outer half-width, back/inner half-width] */
const PF = {
  side: { ua: [[0, 4.6, 4.8], [.3, 5.2, 5.4], [.55, 5.2, 5], [.8, 4.3, 4.2], [1, 3.9, 3.9]], fa: [[0, 3.9, 3.9], [.25, 4.5, 4.3], [.6, 3.6, 3.5], [1, 2.9, 2.9]],
          th: [[0, 7.5, 8.5], [.3, 8.6, 8.4], [.6, 7.4, 7], [.85, 6, 5.6], [1, 5.6, 5.4]], sn: [[0, 5.4, 5.4], [.25, 5, 7.2], [.5, 4.4, 6], [.75, 3.7, 4], [1, 3.4, 3.6]] },
  flat: { ua: [[0, 5.2, 4.4], [.3, 5.4, 4.6], [.6, 4.8, 4.6], [1, 3.9, 3.9]], fa: [[0, 3.9, 3.9], [.25, 4.6, 4.2], [.6, 3.6, 3.4], [1, 2.9, 2.9]],
          th: [[0, 8.2, 7.4], [.3, 8.8, 7.4], [.6, 7.4, 6.4], [1, 5.6, 5.4]], sn: [[0, 5.4, 5.4], [.28, 6.6, 6], [.55, 5, 4.6], [1, 3.5, 3.5]] },
};
/* muscle bellies: stations s, outer edge a, inner edge b (px from the limb axis) */
const symA = { s: [.28, .45, .65, .85, .95], a: [1.2, 3.8, 3.8, 2.8, 1.2], b: [-1.2, -3.6, -3.6, -2.6, -1.2] };
const symT = { s: [.08, .3, .55, .8, .93], a: [3, 8.3, 7.1, 5.5, 3], b: [-2, -5.4, -5, -4.2, -2.4] };
const BL = {
  side: {
    ua: { biceps: { s: [.3, .45, .65, .85, .95], a: [1.5, 4.9, 4.9, 3.6, 2], b: [1, .4, .2, .6, 1.4] }, triceps: { s: [.22, .4, .62, .82, .93], a: [-1.2, -.3, -.2, -.7, -1.6], b: [-1.8, -5.1, -4.8, -3.6, -2.2] },
          delts: { s: [-.12, .02, .2, .38, .5], a: [.5, 4.6, 4.9, 2.6, .3], b: [-.5, -4.8, -5, -2.6, -.3] } },
    fa: { forearm: { s: [.04, .2, .5, .8, .92], a: [1, 4.2, 3.5, 2.6, 1.4], b: [-1, -4, -3.3, -2.5, -1.4] } },
    th: { quads: { s: [.1, .3, .55, .8, .93], a: [3, 8.2, 7.3, 5.7, 3.5], b: [1.5, .6, .2, .4, 1.5] }, hams: { s: [.12, .32, .58, .8, .92], a: [-1.5, -.7, -.4, -.6, -1.6], b: [-3.2, -8, -6.8, -5.2, -3.2] } },
    sn: { calves: { s: [.04, .2, .42, .62, .74], a: [-.8, .2, .3, -.3, -1.2], b: [-2.5, -6.8, -6, -3.8, -1.8] }, shins: { s: [.06, .25, .5, .75, .88], a: [2, 4.7, 4.2, 3.4, 2], b: [.8, .4, .3, .4, .9] } },
  },
  flat: {
    ua: { biceps: symA, triceps: { s: [.2, .4, .62, .82, .93], a: symA.a, b: symA.b }, delts: { s: [-.12, .02, .2, .38, .5], a: [.6, 5, 5.2, 3.2, .6], b: [-.6, -3.6, -3.8, -2.2, -.4] } },
    fa: { forearm: { s: [.04, .2, .5, .8, .92], a: [1, 4.3, 3.5, 2.6, 1.4], b: [-1, -4, -3.3, -2.5, -1.4] } },
    th: { quads: symT, hams: symT, adductors: { s: [.05, .25, .5, .72], a: [-3, -2.4, -2.2, -2.8], b: [-5, -7, -6, -3.4] } },
    sn: { calves: { s: [.04, .22, .45, .65, .75], a: [1.5, 6.2, 4.8, 3, 1.4], b: [-1.5, -5.6, -4.6, -3, -1.4] }, shins: { s: [.06, .25, .5, .75, .88], a: [.5, 3.5, 2.8, 1.8, .6], b: [-.5, -1.5, -1.4, -1, -.5] } },
  },
};
const DEFSHOW = { side: [], front: [], back: [], top: [] };
const SL = .88;                                  // overall limb slimness
function axis(p0, p1, flip) { let dx = p1[0] - p0[0], dy = p1[1] - p0[1], d = Math.hypot(dx, dy); if (d < .01) { dx = 0; dy = 1; d = .01; } const u = [dx / d, dy / d]; return { u, fr: [u[1] * flip, -u[0] * flip], d }; }
function wAt(st, s, i) { for (let k = 1; k < st.length; k++) if (s <= st[k][0]) { const a = st[k - 1], b = st[k]; return a[i] + (b[i] - a[i]) * (s - a[0]) / (b[0] - a[0] || 1); } return st[st.length - 1][i]; }
function prof(p0, p1, st, flip, cls, s1 = 1) {
  const { u, fr, d } = axis(p0, p1, flip), ss = st.map(x => x[0]).filter(s => s < s1).concat([s1]);
  const pt = (s, w) => [p0[0] + u[0] * s * d + fr[0] * w, p0[1] + u[1] * s * d + fr[1] * w];
  const A = ss.map(s => pt(s, SL * wAt(st, s, 1))), B = ss.map(s => pt(s, -SL * wAt(st, s, 2))).reverse();
  const pts = [add(p0, u, -(st[0][1] + st[0][2]) * .4 * SL), ...A];
  if (s1 === 1) { const e = st[st.length - 1]; pts.push(add(p1, u, (e[1] + e[2]) * .4 * SL)); }
  return `<path class="${cls}" d="${smooth(pts.concat(B))}"/>`;
}
function belly(p0, p1, b, flip, cls, op) {
  const { u, fr, d } = axis(p0, p1, flip), pt = (s, w) => [p0[0] + u[0] * s * d + fr[0] * w, p0[1] + u[1] * s * d + fr[1] * w];
  const A = b.s.map((s, i) => pt(s, SL * b.a[i])), B = b.s.map((s, i) => pt(s, SL * b.b[i])), path = smooth(A.concat(B.slice().reverse()));
  if (!cls) return `<path class="df" d="${path}"/>`;
  let s = `<path class="${cls}" opacity="${f(op)}" d="${path}"/>`;
  for (const k of [.27, .5, .73]) s += `<path class="st" opacity="${f(op)}" d="M${A.map((a, i) => { const q = lerp(a, B[i], k); return f(q[0]) + ' ' + f(q[1]); }).join('L')}"/>`;
  return s;
}
function tel(cx, cy, rx, ry, c, o, rot) {            // torso muscle: ellipse + fibre lines
  const v = ry >= rx; let s = '';
  for (const k of [-.45, 0, .45]) { const h = Math.sqrt(1 - k * k) * .78; s += v ? `M${f(cx + k * rx)} ${f(cy - ry * h)}V${f(cy + ry * h)}` : `M${f(cx - rx * h)} ${f(cy + k * ry)}H${f(cx + rx * h)}`; }
  return `<g${rot ? ` transform="rotate(${rot} ${f(cx)} ${f(cy)})"` : ''}>${el(cx, cy, rx, ry, c, o)}<path class="st" opacity="${f(o)}" d="${s}"/></g>`;
}

const HEAD = {
  side: smooth([[0, -12.6], [6.5, -9.6], [9, -4], [9.7, .6], [8.5, 5.6], [5.4, 10.6], [1, 10.2], [-4, 7.5], [-9.4, 2], [-10.2, -4], [-7, -10.4]]),
  sideHair: smooth([[7.4, -9], [2, -13.2], [-6, -11.8], [-11, -5], [-10.6, 2.4], [-6.4, 8], [-4.2, 3], [-2.6, -2.6], [2.6, -4.4], [6, -6.6]]),
  front: smooth([[0, -12.6], [7, -10], [9.5, -3.5], [8.5, 4], [4.6, 10.4], [0, 12], [-4.6, 10.4], [-8.5, 4], [-9.5, -3.5], [-7, -10]]),
  frontHair: smooth([[0, -13.5], [7.6, -10.7], [10.2, -3.5], [9.7, 2], [8, -3], [4, -7.6], [-2, -7.2], [-6.5, -4.2], [-8.4, -1], [-9.7, 2], [-10.2, -3.5], [-7.6, -10.7]]),
  back: smooth([[0, -13.3], [7.6, -10.5], [10.2, -3.5], [9, 4.5], [5, 10.6], [0, 11.6], [-5, 10.6], [-9, 4.5], [-10.2, -3.5], [-7.6, -10.5]]),
};
function drawMove(ex, t) {
  const p = ex.pose(t), V = ex.view, flat = V !== 'side', vw = flat ? 'flat' : 'side', id = 'c' + (ex._uid || (ex._uid = ++UID));
  const T = p.T || 0, Lt = LN.to * (p.Ts || 1), H = [p.x, p.y];
  const cT = Math.cos(rad(T)), sT = Math.sin(rad(T));
  const tw = (lx, ly) => [H[0] + lx * cT - ly * sT, H[1] + lx * sT + ly * cT];
  const pulse = ex.pulse ? ex.pulse(t) : rep(t);
  const lvl = (name, side) => { let v = 0; for (const m of ex.mus) if (m[0] === name && (!m[2] || !side || m[2] === side)) v = Math.max(v, 3 - m[1]); return v ? 3 - v : 0; };
  const mcls = l => l === 1 ? 'm1' : 'm2';
  const mop = (l, far) => (l === 1 ? .78 + .22 * pulse : .45) * (far ? .6 : 1);
  const J = { H, T, Lt, tw, sh: {}, el: {}, hand: {}, hip: {}, knee: {}, ankle: {}, toe: {}, p };
  const parts = {}, show = DEFSHOW[ex.head === 'top' ? 'top' : V];

  for (const k of ['L', 'R']) {
    const side = flat ? (k === 'R' ? 1 : -1) : 1, far = !flat && k === 'L';
    const sk = far ? 'skf' : 'sk', lg = far ? 'lgf' : 'lg', shc = far ? 'shf' : 'sh';
    const mus = (seg, p0, p1) => { let s = ''; const tb = BL[vw][seg]; for (const m in tb) {
      const l = m === 'delts' ? (Math.min(lvl('delts', k) || 9, lvl('rearDelt', k) || 9, lvl('cuff', k) || 9) % 9) : lvl(m, k);
      if (l) s += belly(p0, p1, tb[m], side, mcls(l), mop(l, far)); else if (show.includes(m)) s += belly(p0, p1, tb[m], side);
    } return s; };
    /* arm */
    const sh = flat ? tw(side * 15, -Lt + 3.5) : tw(0, -Lt + 2.5);
    const [e, h] = limb(sh, p['a' + k], LN.ua, LN.fa, side);
    J.sh[k] = sh; J.el[k] = e; J.hand[k] = h;
    parts['arm' + k] = prof(sh, e, PF[vw].ua, side, sk) + mus('ua', sh, e) + prof(e, h, PF[vw].fa, side, sk) + mus('fa', e, h) + ci(h, RD.hand, sk);
    /* leg */
    const hp = flat ? tw(side * 7, 0) : tw(0, 1);
    const Lg = p['l' + k], [kn, an] = limb(hp, Lg, LN.th, LN.sn, side);
    const fa = Lg.f != null ? Lg.f : (flat ? side * 22 : 90), fd = dir(fa);
    const heel = flat ? an : add(an, fd, -3), toe = add(an, fd, flat ? 7 : 8.5);
    J.hip[k] = hp; J.knee[k] = kn; J.ankle[k] = an; J.toe[k] = toe;
    parts['leg' + k] = prof(hp, kn, PF[vw].th, side, sk) + prof(hp, kn, PF[vw].th, side, lg, .46) + mus('th', hp, kn) + prof(kn, an, PF[vw].sn, side, sk) + mus('sn', kn, an) + cap(heel, toe, RD.ft[0], RD.ft[1], shc);
  }

  /* torso */
  let shape, tm = '', def = '';
  if (!flat) shape = [[7.2, 3], [7.4, -.12 * Lt], [5.6, -.42 * Lt], [8.6, -.7 * Lt], [6.8, -.9 * Lt], [3, -Lt - 1], [-4, -Lt - 1], [-7.2, -.85 * Lt], [-6.8, -.6 * Lt], [-5.4, -.4 * Lt], [-9.4, -.1 * Lt], [-8.6, 4], [-2, 7.5], [4.5, 6.6]];
  else shape = [[11.6, 4], [12.4, -.1 * Lt], [8.6, -.42 * Lt], [11.4, -.7 * Lt], [14.8, -.93 * Lt], [8.5, -Lt - 1.5], [-8.5, -Lt - 1.5], [-14.8, -.93 * Lt], [-11.4, -.7 * Lt], [-8.6, -.42 * Lt], [-12.4, -.1 * Lt], [-11.6, 4], [0, 7.6]];
  const tmus = (name, fn) => { for (const k of flat ? ['L', 'R'] : ['R']) { const l = lvl(name, flat ? k : null); if (l) tm += fn(mcls(l), mop(l), flat ? (k === 'R' ? 1 : -1) : 1); } };
  if (!flat) {
    def = '';
    tmus('chest', (c, o) => tel(6, -.72 * Lt, 5, 7.5, c, o));
    tmus('core', (c, o) => tel(4.5, -.3 * Lt, 4.5, 9, c, o));
    tmus('lats', (c, o) => tel(-4, -.55 * Lt, 5.5, 12, c, o, -6));
    tmus('upperBack', (c, o) => tel(-5, -.85 * Lt, 5, 7, c, o));
    tmus('lowerBack', (c, o) => tel(-5.5, -.24 * Lt, 4, 8, c, o));
    tmus('glutes', (c, o) => tel(-5.5, .5, 6.5, 8, c, o));
    tmus('hipflex', (c, o) => tel(5, -1, 4.5, 7.5, c, o));
  } else {
    def = '';
    tmus('chest', (c, o, s) => tel(s * 6.6, -.72 * Lt, 6, 5.2, c, o));
    if (lvl('core')) tm += rc(-5.5, -.52 * Lt, 11, .42 * Lt, 4, mcls(lvl('core'))).replace('/>', ` opacity="${mop(lvl('core'))}"/>`) + `<path class="st" d="M0 ${f(-.5 * Lt)}V${f(-.13 * Lt)}M-4.5 ${f(-.4 * Lt)}H4.5M-4.5 ${f(-.28 * Lt)}H4.5"/>`;
    if (lvl('upperBack')) tm += tel(0, -.8 * Lt, 10, Math.min(8, Lt * .2), mcls(lvl('upperBack')), mop(lvl('upperBack')));
    tmus('lats', (c, o, s) => `<path class="${c}" opacity="${f(o)}" d="${smooth([[s * 3.5, -.36 * Lt], [s * 10, -.3 * Lt], [s * 14, -.58 * Lt], [s * 15.5, -.84 * Lt], [s * 9, -.66 * Lt]])}"/><path class="st" opacity="${f(o)}" d="M${f(s * 14)} ${f(-.78 * Lt)}L${f(s * 5.5)} ${f(-.38 * Lt)}M${f(s * 13)} ${f(-.6 * Lt)}L${f(s * 8)} ${f(-.34 * Lt)}"/>`);
    if (lvl('lowerBack')) tm += tel(0, -.22 * Lt, 6, 7, mcls(lvl('lowerBack')), mop(lvl('lowerBack')));
    tmus('glutes', (c, o, s) => tel(s * 6.6, 1, 6.4, 7, c, o));
    tmus('hipflex', (c, o, s) => tel(s * 7, -1, 4, 6.5, c, o));
    tmus('abductors', (c, o, s) => tel(s * 11.5, 0, 3.6, 7.5, c, o));
    tmus('hipRot', (c, o, s) => tel(s * 8.5, .5, 6, 6.5, c, o));
  }
  const tr = `translate(${f(H[0])} ${f(H[1])}) rotate(${f(T)})`;
  parts.torso = `<g transform="${tr}"><clipPath id="${id}"><path d="${smooth(shape)}"/></clipPath>` +
    `<line class="nk" x1="0" y1="${f(-Lt + 3)}" x2="${f((p.hx || 0) * .5)}" y2="${f(-Lt - 10 + (p.hy || 0))}" stroke-width="6.4" stroke-linecap="round"/>` +
    `<g clip-path="url(#${id})"><rect class="sk" x="-20" y="${f(-Lt - 4)}" width="40" height="${f(Lt + 16)}"/>${def}` +
    `<rect class="tp" x="-20" y="${f(-Lt - 4)}" width="40" height="${f(.44 * Lt + 4)}"/><rect class="lg" x="-20" y="${f(-.13 * Lt)}" width="40" height="${f(.13 * Lt + 14)}"/>${tm}</g></g>`;

  /* head: faceless, sculpted; ponytail swings with gravity */
  const hd = p.hd || 0, HT = T + hd, cH = Math.cos(rad(HT)), sH = Math.sin(rad(HT));
  const nb = tw(0, -Lt), hl = [(p.hx || 0) + (flat ? 0 : 1.5), -17 + (p.hy || 0)];
  const hc = [nb[0] + hl[0] * cH - hl[1] * sH, nb[1] + hl[0] * sH + hl[1] * cH];
  J.head = hc;
  const hw = (lx, ly) => [hc[0] + lx * cH - ly * sH, hc[1] + lx * sH + ly * cH];
  const htr = `translate(${f(hc[0])} ${f(hc[1])}) rotate(${f(HT)})`;
  let head = '';
  if (V === 'side') {
    const a = hw(-8.5, -7), bx = -cH * 7, sw = Math.sin(t * Math.PI * 2) * 1.2;
    head = `<path class="hr" d="M${f(a[0] - 1)} ${f(a[1] - 3.5)}Q${f(a[0] + bx * 1.5 - 3)} ${f(a[1] + 3)} ${f(a[0] + bx + sw)} ${f(a[1] + 19)}Q${f(a[0] + bx * .5 + 5)} ${f(a[1] + 8)} ${f(a[0] + 3)} ${f(a[1] + 1.5)}Z"/>` +
      `<g transform="${htr}"><path class="sk" d="${HEAD.side}"/><path class="hr" d="${HEAD.sideHair}"/></g>`;
  } else if (V === 'front') {
    head = `<g transform="${htr}"><path class="hr" d="M6 -10Q16 -7 13.5 9Q9.5 4 7.5 -2Z"/><path class="sk" d="${HEAD.front}"/><path class="hr" d="${HEAD.frontHair}"/></g>`;
  } else {
    head = `<g transform="${htr}"><path class="hr" d="${HEAD.back}"/><path class="hr2" d="M-2.6 -7Q-5.5 6 -1.5 20Q0 22 1.5 20Q5.5 6 2.6 -7Z"/></g>`;
  }
  parts.head = head;

  const order = ex.order || (flat ? ['legL', 'legR', 'torso', 'head', 'armL', 'armR'] : ['armL', 'legL', 'torso', 'head', 'legR', 'armR']);
  return (ex.bg ? ex.bg(J, t) : floor()) + order.map(k => parts[k]).join('') + (ex.fg ? ex.fg(J, t) : '');
}

/* ---------- pose helpers ---------- */
const HIP = 118.6;
const standS = () => ({ lR: { a: [3, -2] }, lL: { a: [-3, -5] } });
const standF = () => ({ lR: { a: [4, 1] }, lL: { a: [4, 1] } });
const hipsS = { a: [-28, 38] };
const hipsF = { a: [30, -36] };
const between = (A, B, fn = rep) => t => mix(A, B, fn(t));
const backNormal = T => [-Math.cos(rad(T)), -Math.sin(rad(T))];

/* ---------- the movements ---------- */
const MOVES = [
  /* ===== UPPER · warm-up ===== */
  {
    id: 'wall-pec', day: 'upper', group: 'warm', name: 'Wall pectoral stretch', rx: '30 sec each side', view: 'front', dur: 4.5, pulse: breathe,
    mus: [['chest', 1, 'R'], ['delts', 2, 'R']], tags: ['Chest', 'Front shoulder'],
    pose: between(
      { x: 119, y: HIP, T: 0, ...standF(), aL: { a: [7, 4] }, aR: { k: [160, 78], e: [160.5, 56] } },
      { x: 113, y: HIP, T: -3, ...standF(), aL: { a: [9, 6] }, aR: { k: [160, 78], e: [160.5, 56] } }, breathe),
    bg: () => floor() + rc(165, 24, 9, F - 24, 2, 'e2f'),
  },
  {
    id: 'rotator-cuff', day: 'upper', group: 'warm', name: 'Cable rotator cuff warm-up', rx: '12 reps each arm', note: 'cable or light dumbbell', view: 'front', dur: 2.8,
    mus: [['cuff', 1, 'R']], tags: ['Rotator cuff', 'Rear shoulder'],
    pose: between(
      { x: 126, y: HIP, T: 0, ...standF(), aL: { a: [7, 4] }, aR: { a: [3, 90], s: [1, -.8] } },
      { x: 126, y: HIP, T: 0, ...standF(), aL: { a: [7, 4] }, aR: { a: [3, 90], s: [1, .85] } }),
    bg: J => floor() + rc(40, 34, 8, F - 34, 2, 'e1f') + rc(34, F - 5, 20, 5, 2, 'e1f') + ci([48, 101], 3.4, 'e2f'),
    fg: J => ln([50, 101], J.hand.R, 1.2, 'cb') + ln(add(J.hand.R, [0, -4.5]), add(J.hand.R, [0, 4.5]), 2.6, 'wt'),
  },
  {
    id: 'arm-circles', day: 'upper', group: 'warm', name: 'Arm circles', rx: '10 forward · 10 back', view: 'side', dur: 2.4, pulse: () => .6,
    mus: [['delts', 1], ['upperBack', 2]], tags: ['Shoulders', 'Upper back'],
    pose: t => ({ x: 120, y: HIP, T: 1, ...standS(120), aR: { a: [360 * t, 360 * t + 6] }, aL: { a: [360 * t - 24, 360 * t - 18] } }),
    fg: () => `<path class="hint" d="M150 60A42 42 0 0 1 150 118"/><path class="hintf" d="M150 118l-1.5 -7 6.5 2.5z"/>`,
  },
  /* ===== UPPER · workout ===== */
  {
    id: 'incline-press', day: 'upper', group: 'work', name: 'Incline bench dumbbell press', rx: '2 × 8–10', rest: 240, note: 'elbows about 45° from the body, soft at the top', view: 'side', dur: 3,
    mus: [['chest', 1], ['delts', 2], ['triceps', 2]], tags: ['Upper chest', 'Front shoulder', 'Triceps'],
    pose: t => { const q = rep(t), sh = [81.7, 121.9], e = lerp(add(sh, [9, 9]), add(sh, [3.5, -23.2]), q), h = lerp(add(sh, [8, -12.6]), add(sh, [1.5, -44.6]), q);
      return { x: 114, y: 151, T: -48, hd: -8, lR: { a: [79, 4] }, lL: { a: [74, 6] }, aR: { k: e, e: h }, aL: { k: add(e, [-1.5, 1]), e: add(h, [-1.5, 1]) } }; },
    bg: J => { const b = backNormal(J.T), u = [Math.sin(rad(J.T)), -Math.cos(rad(J.T))], a = add(add(J.H, b, 12.5), u, -2), c = add(add(J.H, b, 12.5), u, 68);
      return floor() + ln([98, 168], [92, F], 3, 'e1') + ln([134, 166], [138, F], 3, 'e1') + ln(lerp(a, c, .6), [78, F], 3, 'e1') + ln([70, F - 1], [146, F - 1], 3, 'e1') + ln(a, c, 7, 'e2') + ln([103, 165], [136, 164], 7, 'e2'); },
    fg: J => dbEnd(J.hand.R),
  },
  {
    id: 'machine-press', day: 'upper', group: 'work', name: 'Machine seated press', rx: '2 × 8–10', rest: 240, view: 'side', dur: 3,
    mus: [['chest', 1], ['triceps', 2], ['delts', 2]], tags: ['Chest', 'Triceps', 'Front shoulder'],
    pose: between(
      { x: 102, y: 153, T: -8, lR: { a: [84, 2] }, lL: { a: [80, 4] }, aR: { a: [94, 88], s: [-.34, 1] }, aL: { a: [94, 88], s: [-.34, 1] } },
      { x: 102, y: 153, T: -8, lR: { a: [84, 2] }, lL: { a: [80, 4] }, aR: { a: [92, 90], s: [.96, 1] }, aL: { a: [92, 90], s: [.96, 1] } }),
    bg: J => floor() + rc(66, 40, 9, F - 40, 2, 'e1f') + ln([70, 46], [122, 46], 4, 'e1') + ln([84, 100], [91, 150], 7, 'e2') + ln([90, 164], [124, 163], 7, 'e2') + ln([106, 168], [106, F], 3, 'e1') + ln([62, F - 1], [130, F - 1], 3, 'e1') + rc(56, 120, 10, 60, 2, 'e2f'),
    fg: J => ln([120, 46], add(J.hand.R, [2, -10]), 3, 'e1') + ln(add(J.hand.R, [2, -10]), add(J.hand.R, [1, 7]), 3.4, 'wt'),
  },
  {
    id: 'lat-pulldown', day: 'upper', group: 'work', name: 'Lat pulldown', rx: '2 × 8–10', rest: 240, note: 'bar comes down in front, to the upper chest', view: 'back', dur: 3,
    mus: [['lats', 1], ['rearDelt', 2]], tags: ['Lats', 'Rear shoulder', 'Biceps'],
    pose: between(
      { x: 120, y: 150, T: 0, lR: { a: [10, 3], s: [.22, .95] }, lL: { a: [10, 3], s: [.22, .95] }, aR: { a: [158, 176] }, aL: { a: [158, 176] } },
      { x: 120, y: 150, T: 0, lR: { a: [10, 3], s: [.22, .95] }, lL: { a: [10, 3], s: [.22, .95] }, aR: { a: [34, 186] }, aL: { a: [34, 186] } }),
    bg: J => { const y = (J.hand.L[1] + J.hand.R[1]) / 2, l = J.hand.L[0], r = J.hand.R[0];
      return floor() + ln([70, 18], [170, 18], 4, 'e1') + rc(166, 18, 8, F - 18, 2, 'e1f') + ci([120, 20], 4, 'e2f') + ln([120, 168], [120, F], 4, 'e1') + ln([98, F - 1], [142, F - 1], 3, 'e1') + rc(99, 153, 42, 11, 5, 'e2f') +
        ln([120, 22], [120, y], 1.2, 'cb') + ln([l - 11, y + 2.5], [l - 1, y], 3.2, 'wt') + ln([l - 1, y], [r + 1, y], 3.2, 'wt') + ln([r + 1, y], [r + 11, y + 2.5], 3.2, 'wt'); },
  },
  {
    id: 'cable-row', day: 'upper', group: 'work', name: 'Seated single-arm cable row', rx: '2 × 8–10 each arm', rest: 240, view: 'side', dur: 3,
    mus: [['lats', 1], ['upperBack', 2], ['biceps', 2, 'R'], ['rearDelt', 2, 'R']], tags: ['Lats', 'Mid back', 'Biceps'],
    pose: between(
      { x: 90, y: 158, T: 5, lR: { to: [152, 172], bend: 1, f: 152 }, lL: { to: [150, 176], bend: 1, f: 152 }, aR: { a: [72, 84] }, aL: { a: [34, 72] } },
      { x: 90, y: 158, T: -6, lR: { to: [152, 172], bend: 1, f: 152 }, lL: { to: [150, 176], bend: 1, f: 152 }, aR: { a: [-40, 72] }, aL: { a: [30, 72] } }),
    bg: () => floor() + rc(186, 96, 9, F - 96, 2, 'e1f') + rc(197, 130, 10, 62, 2, 'e2f') + ci([184, 128], 3.6, 'e2f') + ln([163, 186], [169, 160], 5, 'e1') + ln([166, 176], [186, 178], 3, 'e1') + ln([72, 170], [112, 170], 7, 'e2') + ln([80, 175], [80, F], 3, 'e1') + ln([106, 175], [106, F], 3, 'e1'),
    fg: J => ln([182, 128], J.hand.R, 1.2, 'cb') + ln(add(J.hand.R, [1, -5]), add(J.hand.R, [1, 5]), 2.8, 'wt'),
  },
  {
    id: 'incline-row', day: 'upper', group: 'work', name: 'Incline T-bar row', rx: '2 × 8–10', rest: 240, note: 'wide grip, elbows out for rhomboids', view: 'side', dur: 3,
    mus: [['upperBack', 1], ['rearDelt', 2], ['lats', 2], ['biceps', 2]], tags: ['Rhomboids', 'Rear shoulder', 'Lats'],
    pose: between(
      { x: 96, y: 146, T: 50, hd: -26, lR: { to: [44, 189], bend: 1, f: 40 }, lL: { to: [35, 189], bend: 1, f: 40 }, aR: { a: [4, 2], s: [1, 1] }, aL: { a: [4, 2], s: [1, 1] } },
      { x: 96, y: 146, T: 50, hd: -30, lR: { to: [44, 189], bend: 1, f: 40 }, lL: { to: [35, 189], bend: 1, f: 40 }, aR: { a: [-30, 6], s: [.3, 1] }, aL: { a: [-30, 6], s: [.3, 1] } }),
    bg: J => { const n = backNormal(J.T), u = [Math.sin(rad(J.T)), -Math.cos(rad(J.T))], a = add(add(J.H, n, -12.5), u, 2), c = add(add(J.H, n, -12.5), u, 44);
      /* the bar pivots at her feet and runs forward under her body; the plate sits just past the handles */
      const h = J.hand.R, pv = [30, F - 7], dx = h[0] - pv[0], dy = h[1] + 4 - pv[1], l = Math.hypot(dx, dy), d = [dx / l, dy / l], grip = [h[0], h[1] + 4], end = add(grip, d, 22), pl = add(grip, d, 13);
      return floor() + ln([24, F - 1], [150, F - 1], 3, 'e1') + ln([30, F - 7], [30, F], 4, 'e1') + ci(pv, 3.2, 'e1f') + ln(pv, end, 3.4, 'wt') + ci(pl, 9.5, 'wtf') + ci(pl, 3, 'wt2') +
        ln(lerp(a, c, .5), [122, F], 3, 'e1') + ln([104, 162], [108, F], 3, 'e1') + ln(a, c, 7, 'e2'); },
    fg: J => { const h = J.hand.R; return ln(add(h, [0, -1]), add(h, [0, 4]), 3, 'wt') + ci(h, 3.4, 'wtf') + ci(h, 1.3, 'wt2'); },
  },
  {
    id: 'rear-delt-fly', day: 'upper', group: 'work', name: 'Dumbbell rear delt flies', rx: '2 × 8–10', rest: 180, note: 'seated, chest about 45° forward, elbows soft', view: 'front', dur: 2.8,
    mus: [['rearDelt', 1]], tags: ['Rear shoulder', 'Upper back'],
    pose: between(
      { x: 120, y: 150, T: 0, Ts: .72, hy: 6, lR: { a: [16, 2], s: [.26, .95] }, lL: { a: [16, 2], s: [.26, .95] }, aR: { a: [7, -8] }, aL: { a: [7, -8] } },
      { x: 120, y: 150, T: 0, Ts: .72, hy: 6, lR: { a: [16, 2], s: [.26, .95] }, lL: { a: [16, 2], s: [.26, .95] }, aR: { a: [80, 56] }, aL: { a: [80, 56] } }),
    bg: () => floor() + rc(96, 152, 48, 11, 5, 'e2f') + ln([104, 164], [100, F], 3, 'e1') + ln([136, 164], [140, F], 3, 'e1'),
    fg: J => dbEnd(J.hand.L) + dbEnd(J.hand.R),
  },
  {
    id: 'lateral-raise', day: 'upper', group: 'work', name: 'Dumbbell lateral raises', rx: '2 × 8–10', rest: 180, note: 'seated, slight forward lean, elbows soft', view: 'front', dur: 2.8,
    mus: [['delts', 1]], tags: ['Side shoulder'],
    pose: between(
      { x: 120, y: 150, T: 0, Ts: .93, hy: 2, lR: { a: [16, 2], s: [.26, .95] }, lL: { a: [16, 2], s: [.26, .95] }, aR: { a: [8, -3] }, aL: { a: [8, -3] } },
      { x: 120, y: 150, T: 0, Ts: .93, hy: 2, lR: { a: [16, 2], s: [.26, .95] }, lL: { a: [16, 2], s: [.26, .95] }, aR: { a: [83, 62] }, aL: { a: [83, 62] } }),
    bg: () => floor() + rc(96, 152, 48, 11, 5, 'e2f') + ln([104, 164], [100, F], 3, 'e1') + ln([136, 164], [140, F], 3, 'e1'),
    fg: J => dbEnd(J.hand.L) + dbEnd(J.hand.R),
  },
  {
    id: 'shoulder-press', day: 'upper', group: 'work', name: 'Dumbbell shoulder press', rx: '2 × 8–10', rest: 240, view: 'front', dur: 3,
    mus: [['delts', 1], ['triceps', 2]], tags: ['Shoulders', 'Triceps'],
    pose: between(
      { x: 120, y: 150, T: 0, lR: { a: [16, 2], s: [.26, .95] }, lL: { a: [16, 2], s: [.26, .95] }, aR: { a: [74, 182] }, aL: { a: [74, 182] } },
      { x: 120, y: 150, T: 0, lR: { a: [16, 2], s: [.26, .95] }, lL: { a: [16, 2], s: [.26, .95] }, aR: { a: [168, 178] }, aL: { a: [168, 178] } }),
    bg: () => floor() + rc(102, 92, 36, 66, 6, 'e2f') + rc(96, 152, 48, 11, 5, 'e2f') + ln([104, 164], [100, F], 3, 'e1') + ln([136, 164], [140, F], 3, 'e1'),
    fg: J => dbLen(J.hand.L, 90) + dbLen(J.hand.R, 90),
  },
  {
    id: 'bicep-curl', day: 'upper', group: 'work', name: 'Dumbbell bicep curls', rx: '2 × 8–10', rest: 180, view: 'side', dur: 2.8,
    mus: [['biceps', 1], ['forearm', 2]], tags: ['Biceps', 'Forearms'],
    pose: between(
      { x: 116, y: HIP, T: 0, ...standS(116), aR: { a: [-3, 6] }, aL: { a: [-3, 6] } },
      { x: 116, y: HIP, T: 0, ...standS(116), aR: { a: [3, 152] }, aL: { a: [3, 152] } }),
    fg: J => dbEnd(J.hand.R),
  },
  {
    id: 'tricep-ext', day: 'upper', group: 'work', name: 'Cable rope tricep extensions', rx: '2 × 8–10', rest: 180, view: 'side', dur: 2.8,
    mus: [['triceps', 1]], tags: ['Triceps'],
    pose: between(
      { x: 122, y: HIP + 1, T: 9, hd: -6, ...standS(122), aR: { a: [12, 140] }, aL: { a: [12, 140] } },
      { x: 122, y: HIP + 1, T: 9, hd: -6, ...standS(122), aR: { a: [10, 6] }, aL: { a: [10, 6] } }),
    bg: () => floor() + rc(184, 26, 9, F - 26, 2, 'e1f') + ln([160, 30], [188, 30], 4, 'e1') + ci([160, 32], 3.8, 'e2f') + rc(195, 110, 10, 82, 2, 'e2f'),
    fg: J => { const h = J.hand.R, d = [160 - h[0], 34 - h[1]], l = Math.hypot(d[0], d[1]), k = add(h, d, 12 / l), e = add(h, d, -6.5 / l); return ln([160, 34], k, 1.2, 'cb') + ln(k, e, 3.6, 'wt') + ci(e, 2.9, 'wtf') + ci(k, 2, 'wtf'); },
  },
  /* ===== UPPER · cool-down ===== */
  {
    id: 'cross-body', day: 'upper', group: 'cool', name: 'Cross-body shoulder stretch', rx: '30 sec each side', view: 'front', dur: 4.5, pulse: breathe,
    mus: [['rearDelt', 1, 'R']], tags: ['Rear shoulder', 'Upper back'],
    pose: between(
      { x: 120, y: HIP, T: 0, ...standF(), aR: { a: [-78, -84] }, aL: { a: [6, -162] } },
      { x: 120, y: HIP, T: 0, ...standF(), aR: { a: [-88, -90] }, aL: { a: [3, -165] } }, breathe),
    order: ['legL', 'legR', 'torso', 'head', 'armR', 'armL'],
  },
  {
    id: 'tricep-stretch', day: 'upper', group: 'cool', name: 'Overhead triceps stretch', rx: '30 sec each side', view: 'front', dur: 4.5, pulse: breathe,
    mus: [['triceps', 1, 'R'], ['lats', 2, 'R']], tags: ['Triceps', 'Lats'],
    pose: between(
      { x: 120, y: HIP, T: 0, ...standF(), aR: { a: [180, -14] }, aL: { to: [137, 53], bend: 1 } },
      { x: 120, y: HIP, T: -2, ...standF(), aR: { a: [174, -22] }, aL: { to: [133, 54], bend: 1 } }, breathe),
    order: ['legL', 'legR', 'armR', 'armL', 'torso', 'head'],
  },
  {
    id: 'childs-pose', day: 'upper', group: 'cool', name: "Child's pose", rx: '30–45 sec', view: 'side', dur: 5, pulse: breathe,
    mus: [['lats', 1], ['lowerBack', 2], ['delts', 2]], tags: ['Lats', 'Lower back', 'Shoulders'],
    pose: between(
      { x: 100, y: 170, T: 72, hd: 14, lR: { k: [131, 189], e: [96, 190], f: -96 }, lL: { k: [129, 189], e: [94, 190], f: -96 }, aR: { a: [58, 76] }, aL: { a: [60, 78] } },
      { x: 97, y: 172, T: 79, hd: 16, lR: { k: [131, 189], e: [96, 190], f: -96 }, lL: { k: [129, 189], e: [94, 190], f: -96 }, aR: { a: [66, 82] }, aL: { a: [68, 84] } }, breathe),
  },
  /* ===== LOWER · warm-up ===== */
  {
    id: 'fwd-swing', day: 'lower', group: 'warm', name: 'Forward leg swings', rx: '10–12 each leg', view: 'side', dur: 2, pulse: breathe,
    mus: [['hipflex', 1], ['hams', 1, 'R'], ['glutes', 2]], tags: ['Hip flexors', 'Hamstrings', 'Glutes'],
    pose: between(
      { x: 116, y: HIP, T: 3, lL: { to: [114, F - 4.5], bend: 1 }, lR: { a: [-30, -52] }, aR: { a: [28, 50] }, aL: { to: [150, 96], bend: -1 } },
      { x: 116, y: HIP, T: -3, lL: { to: [114, F - 4.5], bend: 1 }, lR: { a: [64, 56], f: 140 }, aR: { a: [-26, -6] }, aL: { to: [150, 96], bend: -1 } }, breathe),
    bg: () => floor() + ln([152, 92], [152, F], 4, 'e1') + ln([144, F - 1], [160, F - 1], 3, 'e1'),
  },
  {
    id: 'lat-swing', day: 'lower', group: 'warm', name: 'Lateral leg swings', rx: '10–12 each leg', view: 'front', dur: 2, pulse: breathe,
    mus: [['abductors', 1, 'R'], ['adductors', 1, 'R']], tags: ['Outer hip', 'Inner thigh'],
    pose: between(
      { x: 112, y: HIP, T: 4, lL: { a: [2, 0] }, lR: { a: [-24, -22] }, aR: hipsF, aL: hipsF },
      { x: 112, y: HIP, T: -5, lL: { a: [2, 0] }, lR: { a: [50, 46] }, aR: hipsF, aL: hipsF }, breathe),
    order: ['legL', 'torso', 'legR', 'head', 'armL', 'armR'],
  },
  {
    id: 'crab-hip', day: 'lower', group: 'warm', name: 'Crab hip rotation', rx: '8–10 each side', view: 'front', dur: 4, pulse: t => Math.abs(Math.sin(2 * Math.PI * t)),
    mus: [['hipRot', 1], ['adductors', 2]], tags: ['Hip rotators', 'Glutes', 'Inner thigh'],
    pose: t => {
      const s = Math.sin(2 * Math.PI * t), q = ease(Math.abs(s)), d = Math.sign(s) || 1, base = { x: 120, y: 184, T: 0, Ts: .84, aR: { a: [24, 6] }, aL: { a: [24, 6] } };
      const N = { lR: { k: [140, 153], e: [147, 191], f: 30 }, lL: { k: [100, 153], e: [93, 191], f: -30 } };
      const Rt = { lR: { k: [163, 184], e: [147, 191], f: 80 }, lL: { k: [124, 170], e: [93, 191], f: 40 } };
      const Lf = { lR: { k: [116, 170], e: [147, 191], f: -40 }, lL: { k: [77, 184], e: [93, 191], f: -80 } };
      return { ...base, ...mix(N, d > 0 ? Rt : Lf, q), T: d * q * 3 };
    },
    order: ['armL', 'armR', 'torso', 'head', 'legL', 'legR'],
  },
  {
    id: 'low-lunge', day: 'lower', group: 'warm', name: 'Low lunges', rx: '6–8 each side', view: 'side', dur: 3.6, pulse: breathe,
    mus: [['hipflex', 1], ['quads', 2, 'L'], ['glutes', 2]], tags: ['Hip flexors', 'Quads', 'Glutes'],
    pose: between(
      { x: 110, y: 158, T: 2, lR: { to: [156, F - 4.5], bend: 1 }, lL: { k: [87, 190], e: [53, 191], f: -98 }, aR: { a: [36, 62] }, aL: { a: [36, 62] } },
      { x: 121, y: 164, T: -5, lR: { to: [156, F - 4.5], bend: 1 }, lL: { k: [87, 190], e: [53, 191], f: -98 }, aR: { a: [150, 172] }, aL: { a: [146, 168] } }, breathe),
  },
  {
    id: 'ankle-circles', day: 'lower', group: 'warm', name: 'Standing ankle circles', rx: '10 each direction', view: 'side', dur: 2.2, pulse: () => .7,
    mus: [['calves', 1, 'R'], ['shins', 1, 'R']], tags: ['Ankles', 'Calves'],
    pose: t => ({ x: 114, y: HIP, T: 0, lL: { to: [112, F - 4.5], bend: 1 }, lR: { a: [34, 8 + 3 * Math.cos(2 * Math.PI * t)], f: 92 + 32 * Math.sin(2 * Math.PI * t) }, aR: hipsS, aL: hipsS }),
    fg: (J, t) => { const c = add(J.ankle.R, [9, 3]), a = 2 * Math.PI * t; return `<circle class="hint" cx="${f(c[0])}" cy="${f(c[1])}" r="13"/>` + ci([c[0] + 13 * Math.cos(a), c[1] + 13 * Math.sin(a)], 2.2, 'hintf'); },
  },
  /* ===== LOWER · workout ===== */
  {
    id: 'ham-curl', day: 'lower', group: 'work', name: 'Lying hamstring curl', rx: '2 × 8–10', rest: 180, view: 'side', dur: 3,
    mus: [['hams', 1], ['calves', 2]], tags: ['Hamstrings', 'Calves'],
    pose: t => { const q = rep(t), sn = -92 - 112 * q; return { x: 106, y: 149, T: 88, hd: -24, lR: { a: [-87, sn], f: sn + 86 }, lL: { a: [-87, sn], f: sn + 86 }, aR: { a: [44, 108] }, aL: { a: [44, 108] } }; },
    bg: J => floor() + ln([64, 160], [112, 160], 8, 'e2') + ln([112, 160], [166, 163], 8, 'e2') + ln([84, 166], [80, F], 3, 'e1') + ln([150, 168], [154, F], 3, 'e1') + ln([66, F - 1], [170, F - 1], 3, 'e1') + ln([J.knee.R[0], 163], [J.knee.R[0], 172], 3, 'e1'),
    fg: J => { const k = J.knee.R, a = J.ankle.R, d = [(a[0] - k[0]) / 35, (a[1] - k[1]) / 35], n = [-d[1], d[0]], r = add(add(k, d, 32), n, 9.5), pv = [k[0], k[1] + 9];
      return ln(pv, add(pv, d, 32), 3, 'e1') + ln(add(pv, d, 32), r, 3, 'e1') + ci(r, 5.4, 'e2f') + ci(pv, 2.6, 'e1f') + ln(add(J.hand.R, [0, -5]), add(J.hand.R, [0, 5]), 2.8, 'wt'); },
  },
  {
    id: 'leg-ext', day: 'lower', group: 'work', name: 'Leg extensions', rx: '2 × 8–10', rest: 180, view: 'side', dur: 3,
    mus: [['quads', 1]], tags: ['Quads'],
    pose: t => { const q = rep(t), sn = -8 + 90 * q; return { x: 96, y: 150, T: -18, hd: 10, lR: { a: [86, sn], f: sn + 94 }, lL: { a: [86, sn], f: sn + 94 }, aR: { a: [-6, 26] }, aL: { a: [-6, 26] } }; },
    bg: J => floor() + ln([74, 100], [86, 150], 7, 'e2') + ln([84, 161], [128, 161], 8, 'e2') + ln([100, 166], [100, F], 4, 'e1') + ln([76, F - 1], [132, F - 1], 3, 'e1') + rc(58, 128, 10, 64, 2, 'e2f'),
    fg: J => { const k = J.knee.R, a = J.ankle.R, d = [(a[0] - k[0]) / 35, (a[1] - k[1]) / 35], n = [-d[1], d[0]], r = add(add(k, d, 31), n, -9.5), pv = [k[0] - 2, k[1] + 9];
      return ln(pv, add(pv, d, 30), 3, 'e1') + ln(add(pv, d, 30), r, 3, 'e1') + ci(r, 5.4, 'e2f') + ci(pv, 2.6, 'e1f') + ln(add(J.hand.R, [-4, 2]), add(J.hand.R, [5, 2]), 2.8, 'wt'); },
  },
  {
    id: 'kb-squat', day: 'lower', group: 'work', name: 'Kettlebell front squats', rx: '2 × 8–10', rest: 240, view: 'side', dur: 3.2,
    mus: [['quads', 1], ['glutes', 1], ['core', 2]], tags: ['Quads', 'Glutes', 'Core'],
    pose: between(
      { x: 121, y: 120.5, T: 3, hd: 0, lR: { to: [124, F - 4.5], bend: 1 }, lL: { to: [118, F - 4.5], bend: 1 }, aR: { a: [28, 158] }, aL: { a: [28, 158] } },
      { x: 99, y: 158, T: 27, hd: -16, lR: { to: [124, F - 4.5], bend: 1 }, lL: { to: [118, F - 4.5], bend: 1 }, aR: { a: [40, 164] }, aL: { a: [40, 164] } }),
    fg: J => kbell(add(J.hand.R, [1, -1])),
  },
  {
    id: 'calf-raise', day: 'lower', group: 'work', name: 'Single-leg calf raise on step', rx: '2 × 8–10 each leg', rest: 180, view: 'side', dur: 2.8,
    mus: [['calves', 1, 'R']], tags: ['Calves'],
    pose: t => { const q = rep(t), ft = 116 - 60 * q, an = add([120, 180.5], dir(ft), -8); return { x: an[0], y: an[1] - 72, T: 2, lR: { a: [0, 0], f: ft }, lL: { a: [8, -72], f: 0 }, aR: { to: [158, 96], bend: -1 }, aL: { a: [-10, 20] } }; },
    bg: () => floor() + rc(112, 184, 62, 12, 2, 'e2f') + ln([160, 86], [160, 184], 4, 'e1'),
  },
  /* ===== LOWER · cool-down ===== */
  {
    id: 'quad-stretch', day: 'lower', group: 'cool', name: 'Standing quad stretch', rx: '30 sec each side', view: 'side', dur: 4.5, pulse: breathe,
    mus: [['quads', 1, 'R'], ['hipflex', 2]], tags: ['Quads', 'Hip flexors'],
    pose: t => { const q = breathe(t), th = -4 - 12 * q, sn = -158 - 6 * q, H = [118, HIP], kn = add(add(H, [0, 1]), dir(th), 37), an = add(kn, dir(sn), 35);
      return { x: 118, y: HIP, T: 2 - 2 * q, lL: { to: [116, F - 4.5], bend: 1 }, lR: { a: [th, sn], f: sn - 16 }, aR: { to: add(an, [0, -6]), bend: 1 }, aL: { to: [152, 100], bend: -1 } }; },
    bg: () => floor() + ln([154, 96], [154, F], 4, 'e1') + ln([146, F - 1], [162, F - 1], 3, 'e1'),
  },
  {
    id: 'ham-stretch', day: 'lower', group: 'cool', name: 'Seated hamstring stretch', rx: '30–45 sec', view: 'side', dur: 5, pulse: breathe,
    mus: [['hams', 1], ['calves', 2], ['lowerBack', 2]], tags: ['Hamstrings', 'Calves', 'Lower back'],
    pose: between(
      { x: 84, y: 183, T: 16, hd: 4, lR: { a: [89, 90], f: 172 }, lL: { a: [88, 89], f: 172 }, aR: { to: [158, 172], bend: -1 }, aL: { to: [158, 174], bend: -1 } },
      { x: 84, y: 183, T: 46, hd: 10, lR: { a: [89, 90], f: 172 }, lL: { a: [88, 89], f: 172 }, aR: { to: [158, 172], bend: -1 }, aL: { to: [158, 174], bend: -1 } }, breathe),
  },
  {
    id: 'calf-stretch', day: 'lower', group: 'cool', name: 'Wall calf stretch', rx: '30 sec each side', view: 'side', dur: 4.5, pulse: breathe,
    mus: [['calves', 1, 'R']], tags: ['Calves', 'Achilles'],
    pose: between(
      { x: 128, y: 127, T: 13, hd: -8, lR: { to: [98, F - 4.5], bend: 1 }, lL: { to: [158, F - 4.5], bend: 1 }, aR: { to: [182, 92], bend: -1 }, aL: { to: [182, 96], bend: -1 } },
      { x: 135, y: 128, T: 19, hd: -12, lR: { to: [98, F - 4.5], bend: 1 }, lL: { to: [158, F - 4.5], bend: 1 }, aR: { to: [182, 92], bend: -1 }, aL: { to: [182, 96], bend: -1 } }, breathe),
    bg: () => floor() + rc(186, 24, 9, F - 24, 2, 'e2f'),
  },
  /* ===== CARDIO ===== */
  {
    id: 'treadmill', day: 'both', group: 'cardio', name: 'Treadmill walk', rx: '15–30 min', view: 'side', dur: 1.5, pulse: () => .5,
    mus: [['quads', 2], ['calves', 2], ['glutes', 2]], tags: ['Heart & lungs', 'Legs'],
    pose: t => { const a = 2 * Math.PI * t, leg = ph => { const th = 26 * Math.sin(a + ph); return { a: [th, th - 7 - 34 * Math.pow(Math.max(0, Math.cos(a + ph - .5)), 1.4)] }; }, arm = ph => { const u = -22 * Math.sin(a + ph); return { a: [u, u + 28] }; };
      return { x: 112, y: 119.5 + 1.4 * Math.cos(2 * a), T: 4, lR: leg(0), lL: leg(Math.PI), aR: arm(0), aL: arm(Math.PI) }; },
    bg: () => rc(58, F - 3, 126, 8, 4, 'e2f') + ln([172, F - 2], [182, 108], 4, 'e1') + ln([160, 112], [186, 104], 5, 'e1') + rc(164, 96, 22, 10, 3, 'e2f') + ln([40, F + 5.5], [204, F + 5.5], 1.5, 'fl'),
  },
  /* ===== celebration (shown when a day is finished) ===== */
  {
    id: 'cheer', day: 'none', group: 'none', name: 'Good job', rx: '', view: 'front', dur: 1.1, pulse: () => 0, mus: [], tags: [],
    pose: t => { const j = Math.abs(Math.sin(Math.PI * t)), w = Math.sin(4 * Math.PI * t); return { x: 120, y: HIP - 13 * j, T: 2 * w, lR: { a: [5 + 7 * j, 1 - 9 * j] }, lL: { a: [5 + 7 * j, 1 - 9 * j] }, aR: { a: [150 + 9 * w, 166 + 11 * w] }, aL: { a: [150 - 9 * w, 166 - 11 * w] } }; },
    bg: () => floor(70, 170),
  },
];

if (typeof module !== 'undefined') module.exports = { MOVES, drawMove };
