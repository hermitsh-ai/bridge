// node tools/sky.mjs: draws the star chart behind the "On the Bridge" page (site/on-the-bridge.html) again, one drawing for each width of
// window, so a visitor loads one: site/img/sky-1-wide.svg, sky-1-middle.svg and sky-5-phone.svg; and for the front page (site/landing.html), whose words keep
// their size on every window, the great planet (globe-2.svg), the stars behind it (sky-4-stars.svg) and the
// console below (console-2.svg). It needs nothing but Node, and draws the same thing every
// time. The card's place in each drawing is the page's own: move one and the other must follow. Give a changed drawing a new number.
import { readFileSync, writeFileSync } from "node:fs";
const INK = "#151515", RED = "#8a2b22", PAPER = "#f4f0e7", DESK = "#efe9dc", BR = "#857d6c";
const f = n => String(+n.toFixed(2)), f1 = n => String(+n.toFixed(1));
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const D = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const SERIF = `font-family="'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif"`, MONO = `font-family="ui-monospace,'Cascadia Mono','SF Mono',Menlo,Consolas,monospace"`;

// many small round dots as one path per size: round-capped strokes of no length
const dots = (list, col = INK) => { const by = {}; for (const [x, y, r] of list) { const k = f(Math.round(r * 2 / .15) * .15 || .3); (by[k] ||= []).push(`M${f1(x)} ${f1(y)}h0`); }
  return `<g fill="none" stroke="${col}" stroke-linecap="round">` + Object.entries(by).map(([w, d]) => `<path stroke-width="${w}" d="${d.join("")}"/>`).join("") + `</g>`; };

// ── an engraved globe: every line is a latitude of the sphere, cut as a ribbon that swells with the shade and dies out in the light ──
const L = (v => { const n = Math.hypot(...v); return v.map(c => c / n); })([-.70, -.66, .06]);
// the same outline in fewer characters: each point as its distance from the one before, for a planet that fills the window
const tight = (pts, per) => { let px = 0, py = 0; const n = v => { const s = String(Math.abs(v) / per).replace(/^0\./, "."); return (v < 0 ? "-" : "") + s; }; return pts.map((p, i) => { const [x, y] = p.split(" ").map(v => Math.round(v * per)), dx = x - px, dy = y - py; px = x; py = y; return i ? (i === 1 ? "l" : dx < 0 ? "" : " ") + n(dx) + (dy < 0 ? "" : " ") + n(dy) : `M${n(x)} ${n(y)}`; }).join("") + "z"; };
function globe({ cx, cy, r, step = 2.3, tilt = -34, nod = 26, box, wmax = 1.5, cross = true, ink = RED, hide, per = 10 }) {
  const cut = (tiltDeg, nodDeg, gap, width) => {
    const t = tiltDeg * D, n = nodDeg * D, a = [Math.sin(t) * Math.cos(n), -Math.cos(t) * Math.cos(n), Math.sin(n)];
    let u = [Math.cos(t), Math.sin(t), 0]; const v = [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]];
    let out = ""; const dl = gap / r / D, da = Math.max(1.8, 420 / r); let row = 0;
    for (let la = -90 + dl; la < 90; la += dl) { const s = Math.sin(la * D), c = Math.cos(la * D), j = row++ % 4; let run = [];
      const flush = () => { if (run.length > 2) { const A = [], B = []; run.forEach(([x, y, w], i) => { const p = run[Math.max(0, i - 1)], q = run[Math.min(run.length - 1, i + 1)], m = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / m * w / 2, ny = (q[0] - p[0]) / m * w / 2; A.push(f(x + nx) + " " + f(y + ny)); B.push(f(x - nx) + " " + f(y - ny)); }); out += hide ? tight([...A, ...B.reverse()], per) : "M" + A.join("L") + "L" + B.reverse().join("L") + "Z"; } run = []; };
      // start each circle at its hidden side so a visible run is never split
      const st = Math.atan2(v[2], u[2]) / D + 180;
      for (let th = st; th <= st + 360; th += da) { const ct = Math.cos(th * D), sn = Math.sin(th * D), N = [0, 1, 2].map(k => s * a[k] + c * (ct * u[k] + sn * v[k])), x = cx + r * N[0], y = cy + r * N[1];
        const w = N[2] > 0 && x > box[0] && x < box[2] && y > box[1] && y < box[3] && !(hide && x > hide.x + 9 && x < hide.x + hide.w - 9 && y > hide.y + 9 && y < hide.y + hide.h - 9) ? width(N[0] * L[0] + N[1] * L[1] + N[2] * L[2], la, j) : 0;
        if (w > .07) run.push([x, y, w]); else flush(); }
      flush(); }
    return out; };
  const band = la => .5 + .5 * Math.sin(la * .31 + 1.1) * Math.sin(la * .127 + .5);        // soft cloud belts
  const main = cut(tilt, nod, step, (s, la, j) => { const d = 1 - smooth(-.3, 1.05, s); return wmax * (Math.pow(d, 1.15) * (.72 + .2 * band(la)) - [0, .15, .05, .22][j] * (1 - smooth(.12, .5, d))); }); // toward the light every line thins, and three of each four stop early, at different points
  const x2 = cross ? cut(tilt - 58, nod + 14, step * 1.15, s => { const d = 1 - smooth(-.2, .42, s); return wmax * .62 * d; }) : "";
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${PAPER}"/><path d="${main}" fill="${ink}"/>${x2 ? `<path d="${x2}" fill="#5c1d18"/>` : ""}<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width=".75"/>`; }

// ── instruments, drawn as real hardware. each fits a 150 x 76 plate ──
// words and numbers on the instruments: none on "On the Bridge", where they could pass for the product's own controls; engraved, too small to read as
// anything but engraving, on the front page's panel
let engraved = false; const T = (x, y, s, size = 4.4) => engraved && s !== undefined && s !== "" ? `<text x="${f(x)}" y="${f(y)}" font-size="${size}" text-anchor="middle">${s}</text>` : "";
const C = (x, y, r, a = "") => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" ${a}/>`;
const hex = (x, y, r, rot = 0) => { let d = ""; for (let i = 0; i < 6; i++) d += (i ? "L" : "M") + f(x + r * Math.cos((i * 60 + rot) * D)) + " " + f(y + r * Math.sin((i * 60 + rot) * D)); return `<path d="${d}Z"/>`; };
const lamp = (x, y, r, on) => C(x, y, r + 1.5) + C(x, y, r, `fill="${on === 2 ? RED : on ? BR : DESK}" ${on === 2 ? `fill-opacity=".62"` : ""}`) + `<path d="M${f(x - r * .55)} ${f(y - r * .1)}A${f(r * .6)} ${f(r * .6)} 0 0 1 ${f(x - r * .05)} ${f(y - r * .58)}" stroke="${on ? PAPER : BR}" stroke-width=".6"/>`;
const toggle = (x, y, up) => { const s = up ? -1 : 1, e = y + s * 8.6; return hex(x, y, 5, 30) + C(x, y, 3.5) + C(x, y, 2) + `<path fill="${PAPER}" d="M${f(x - 1.1)} ${f(y)}L${f(x - 1.9)} ${f(e)}A1.9 1.9 0 0 ${up ? 1 : 0} ${f(x + 1.9)} ${f(e)}L${f(x + 1.1)} ${f(y)}Z"/><path d="M${f(x + .7)} ${f(y + s * 1.5)}L${f(x + 1.1)} ${f(e)}" stroke-width=".9"/>`; };
const knob = (x, y, deg, n) => { let t = ""; for (let i = 0; i <= 10; i++) { const a = (-225 + i * 27) * D, l = i % 5 ? 1.8 : 3; t += `M${f(x + 13 * Math.cos(a))} ${f(y + 13 * Math.sin(a))}L${f(x + (13 + l) * Math.cos(a))} ${f(y + (13 + l) * Math.sin(a))}`; }
  let k = ""; for (let i = 0; i < 40; i++) { const a = i * 9 * D; k += `M${f(x + 8.6 * Math.cos(a))} ${f(y + 8.6 * Math.sin(a))}L${f(x + 10.4 * Math.cos(a))} ${f(y + 10.4 * Math.sin(a))}`; }
  let sh = ""; for (let i = -5; i <= 5; i++) { const o = i * 1.25, h = Math.sqrt(Math.max(0, 49 - o * o)); if (o > .5) sh += `M${f(x + o * .707 - h * .707)} ${f(y + o * .707 + h * .707)}L${f(x + o * .707 + h * .707)} ${f(y + o * .707 - h * .707)}`; }
  const a = (deg - 90) * D; return `<path d="${t}"/>` + C(x, y, 10.6, `fill="${PAPER}"`) + `<path d="${k}" stroke-width=".55"/>` + C(x, y, 7.6) + C(x, y, 7) + `<path d="${sh}" stroke-width=".35"/><path d="M${f(x + 2.5 * Math.cos(a))} ${f(y + 2.5 * Math.sin(a))}L${f(x + 9.8 * Math.cos(a))} ${f(y + 9.8 * Math.sin(a))}" stroke="${RED}" stroke-width="1.1"/>` + T(x, y + 21.5, n); };
const gauge = (x, y, r, deg, n) => { let t = ""; for (let i = 0; i <= 20; i++) { const a = (-210 + i * 12) * D, l = i % 5 ? (i % 5 && 1.8) : 3.6; t += `M${f(x + (r - 2) * Math.cos(a))} ${f(y + (r - 2) * Math.sin(a))}L${f(x + (r - 2 - l) * Math.cos(a))} ${f(y + (r - 2 - l) * Math.sin(a))}`; }
  const a = (deg - 90) * D, p = (q, b) => f(x + q * Math.cos(b)) + " " + f(y + q * Math.sin(b)); return C(x, y, r + 2.6) + C(x, y, r + 1.2, `stroke-width=".35"`) + C(x, y, r, `fill="${PAPER}"`) + `<path d="${t}"/><path d="M${p(1.2, a + 1.57)}L${p(r - 4, a)}L${p(1.2, a - 1.57)}L${p(5, a + Math.PI)}Z" fill="${RED}" stroke="none" opacity=".8"/>` + C(x, y, 2, `fill="${PAPER}"`) + T(x, y + r * .62, n, 3.8); };
const slider = (x, y, w, p, n) => { let t = ""; for (let i = 0; i <= 20; i++) t += `M${f(x + w * i / 20)} ${f(y - 3.4)}v${i % 5 ? -1.5 : -2.8}`; const k = x + w * p; return T(x - 13, y + 1.6, n) + `<path d="${t}" stroke-width=".45"/><rect x="${f(x - 2)}" y="${f(y - 1.3)}" width="${w + 4}" height="2.6" rx="1.3" fill="${BR}" fill-opacity=".35"/><rect x="${f(k - 4)}" y="${f(y - 4.2)}" width="8" height="8.4" rx="1" fill="${PAPER}"/><path d="M${f(k - 2)} ${f(y - 3)}v6M${f(k + 2)} ${f(y - 3)}v6" stroke-width=".4"/><path d="M${f(k)} ${f(y - 4.2)}v8.4" stroke="${RED}" stroke-width=".8"/>`; };
const key = (x, y, w, h, s, lit) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.8"/><rect x="${x + 1.6}" y="${y + 1}" width="${w - 3.2}" height="${h - 3.4}" rx="1.3" fill="${lit ? BR : PAPER}"/><path d="M${x + .6} ${y + h - .6}l1.4 -1.9M${x + w - .6} ${y + h - .6}l-1.4 -1.9" stroke-width=".4"/>` + T(x + w / 2, y + h / 2 + 1.1, s, 4.4, lit ? `style="fill:${PAPER}"` : "");
const jack = (x, y, n) => hex(x, y, 4.9) + C(x, y, 3.4) + C(x, y, 1.9, `fill="${BR}"`) + T(x, y + 10, n, 3.9);
const button = (x, y, n, on) => C(x, y, 6) + C(x, y, 4.6, `fill="${PAPER}"`) + C(x, y, 3.4, on ? `fill="${on === 2 ? RED : BR}" fill-opacity=".6"` : "") + `<path d="M${f(x - 2)} ${f(y - .4)}A2.1 2.1 0 0 1 ${f(x - .2)} ${f(y - 2.1)}" stroke="${PAPER}" stroke-width=".6"/>` + T(x, y + 11.5, n, 4);
const row = (n, x0, x1, fn) => Array.from({ length: n }, (_, i) => fn(x0 + (x1 - x0) * (n > 1 ? i / (n - 1) : 0), i)).join("");
const KIT = {
  bus: p => row(7, 18, 132, (x, i) => button(x, 26, p + (i + 1), i === 4 ? 2 : i % 3 !== 1)) + row(7, 18, 132, (x, i) => button(x, 51, p + (i + 8), i % 4 === 1 ? 0 : 1)),
  lamps: () => [9, 13, 6, 11].map((n, j) => T(14, 24.5 + j * 12.4, ["I", "II", "III", "IV"][j]) + row(14, 24, 128, (x, i) => lamp(x, 23 + j * 12.4, 2, i < n ? (j === 2 ? 2 : 1) : 0))).join("") + [9, 13, 6, 11].map((n, j) => T(139, 24.5 + j * 12.4, n)).join(""),
  circuits: b => row(8, 17, 133, (x, i) => { const up = (i + b) % 3 !== 1; return lamp(x, 23, 2.1, up ? (i === 5 ? 2 : 1) : 0) + toggle(x, 45, up) + T(x, 66, i + 1 + b); }),
  trim: () => [["PITCH", .62], ["ROLL", .48], ["YAW", .33], ["DRIFT", .8]].map(([n, p], i) => slider(36, 24.5 + i * 13, 100, p, n)).join(""),
  helm: () => gauge(75, 41, 22.5, 28, "TRUE") + knob(26, 38, -40, "I") + knob(124, 38, 60, "II"),
  keys: () => ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "CLR", "ENT"].map((s, i) => key(13 + (i % 6) * 21, i < 6 ? 19 : 43, 19, 20, s, s === "ENT")).join(""),
  patch: () => row(8, 17, 133, (x, i) => jack(x, 25, i + 1)) + row(8, 17, 133, (x, i) => jack(x, 50, i + 9)) + `<path d="M50.1 25C50.1 44 99.9 36 99.9 50" stroke="${RED}" stroke-width="1.5" opacity=".75"/><path d="M17 50C17 62 66.7 64 66.7 50" stroke-width="1.4"/>`,
  dials: () => row(3, 28, 122, (x, i) => gauge(x, 41, 18, [-50, 15, 74][i], ["A", "B", "C"][i])),
};
const plate = (x, y, name, body) => `<g transform="translate(${f(x)} ${f(y)})"><path d="M2 78H152V3" stroke-width="1.4" opacity=".45"/><rect width="150" height="76" rx="2.5" fill="${DESK}" stroke-width=".9"/><rect x="2.6" y="2.6" width="144.8" height="70.8" rx="1.4" stroke-width=".35"/>`
  + [[7, 7, 40], [143, 7, 115], [7, 69, 80], [143, 69, 10]].map(([a, b, r]) => C(a, b, 2.3) + `<path d="M${f(a - 1.7 * Math.cos(r * D))} ${f(b - 1.7 * Math.sin(r * D))}L${f(a + 1.7 * Math.cos(r * D))} ${f(b + 1.7 * Math.sin(r * D))}"/>`).join("") + T(75, 9.6, name, 4.7, `style="letter-spacing:1.5px"`) + body + `</g>`;

// ── a scene ──
function scene(o) {
  const { id, W, H, x0, V, extra = [], P, M, title } = o;
  const curve = ([c, k]) => ({ y: x => c + k * (x - x0) ** 2, d: (dy = 0) => { const s = c + k * x0 * x0; return `0 ${f(s + dy)}Q${W / 2} ${f(s - k * x0 * W + dy)} ${W} ${f(c + k * (W - x0) ** 2 + dy)}`; } });
  const HEAD = curve(o.head), SILL = curve(o.sill), EDGE = curve(o.edge), boxes = [...V ? [V] : [], ...extra];
  const sky = (x, y, m = 5) => y > HEAD.y(x) + m && y < SILL.y(x) - m && x > 2 && x < W - 2 && !boxes.some(b => x > b.x - m && x < b.x + b.w + m + 4 && y > b.y - m && y < b.y + b.h + m + 4) && Math.hypot(x - P.cx, y - P.cy) > P.r + 7 && Math.hypot(x - M.x, y - M.y) > M.r + 7;
  const inTitle = (x, y) => title.some(([a, b, c, d]) => x > a && x < c && y > b && y < d);
  let S = `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ebe5d6"/><stop offset="1" stop-color="#f3efe4"/></linearGradient>
<pattern id="${id}h" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M.5 0V3" stroke="${INK}" stroke-width=".55"/></pattern>
<filter id="${id}b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>
<mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><g filter="url(#${id}b)">${title.map(([a, b, c, d]) => `<rect x="${a}" y="${b}" width="${c - a}" height="${d - b}" fill="#000" opacity=".8"/>`).join("")}</g></mask>
<clipPath id="${id}c"><path d="M0 0L${SILL.d()}V0Z"/></clipPath></defs><rect width="${W}" height="${H}" fill="url(#${id}g)"/>`;
  // graticule
  const lab = [], onLab = (x, y) => lab.some(q => Math.abs(q[0] - x) < 15 && Math.abs(q[1] - y) < 8);
  { const G = o.pole; let g = "", t = ""; const dec = ["+50°", "+40°", "+30°", "+20°", "+10°", "0°", "−10°", "−20°", "−30°", "−40°", "−50°", "−60°"];
    for (let r = G.r0, i = 0; r <= G.r1; r += G.dr, i++) { g += C(G.x, G.y, r); for (const [x, an] of [[12, "start"], [W - 12, "end"]]) { const y = G.y + Math.sqrt(Math.max(0, r * r - (x - G.x) ** 2)); if (dec[i] && sky(x, y - 4, 9) && !inTitle(an === "end" ? x - 20 : x + 26, y) && !o.stars.some(q => Math.hypot(q[0] - x, q[1] - y) < 34)) lab.push([an === "end" ? x - 11 : x + 11, y - 6]), t += `<text x="${x}" y="${f(y - 3.5)}" text-anchor="${an}">${dec[i]}</text>`; } }
    for (let a = 10; a <= 170; a += G.da) g += `<path d="M${f(G.x + Math.cos(a * D) * 400)} ${f(G.y + Math.sin(a * D) * 400)}L${f(G.x + Math.cos(a * D) * (G.r1 + 200))} ${f(G.y + Math.sin(a * D) * (G.r1 + 200))}"/>`;
    S += `<g mask="url(#${id}m)"><g fill="none" stroke="${INK}" stroke-width=".5" opacity=".2">${g}</g></g><g ${SERIF} font-style="italic" font-size="8.5" fill="${INK}" opacity=".6">${t}</g>`; }
  // dust, field, named stars
  { const R = rng(11), [ax, ay, bx, by, wd, n] = o.dust, len = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / len, ny = (bx - ax) / len, list = [];
    for (let i = 0; i < n; i++) { const t = R(), q = (R() + R() + R() + R() - 2) * wd * (.6 + .7 * Math.sin(t * 9 + 1) ** 2), x = ax + (bx - ax) * t + nx * q, y = ay + (by - ay) * t + ny * q; if (sky(x, y) && !inTitle(x, y) && !onLab(x, y)) list.push([x, y, .22 + .36 * R() * R()]); }
    S += `<g opacity=".72">${dots(list)}</g>`; }
  { const R = rng(o.seed ?? 5), list = [], near = (x, y) => o.stars.some(s => Math.hypot(x - s[0], y - s[1]) < 20);
    for (let i = 0; i < o.field; i++) { const x = R() * W, y = R() * H, r = R() ** 4; if (sky(x, y) && !inTitle(x, y) && !near(x, y) && !onLab(x, y)) list.push([x, y, .34 + .75 * r]); }
    let c = "", t = "", ln = "";
    for (const [a, b] of o.lines) { const [x1, y1] = o.stars[a], [x2, y2] = o.stars[b], n = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / n, uy = (y2 - y1) / n; ln += `M${f(x1 + ux * 7)} ${f(y1 + uy * 7)}L${f(x2 - ux * 7)} ${f(y2 - uy * 7)}`; }
    for (const [x, y, m, l, dx, dy] of o.stars) { const a = [0, 7.5, 5, 0][m]; if (a) c += `M${x - a} ${y}h${2 * a}M${x} ${y - a}v${2 * a}`; list.push([x, y, [0, 1.8, 1.4, 1.05][m]]); if (l) t += `<text x="${x + (dx ?? 6)}" y="${y + (dy ?? -5.5)}">${l}</text>`; }
    S += `<path d="${ln}" fill="none" stroke="${INK}" stroke-width=".5" opacity=".45"/><path d="${c}" fill="none" stroke="${INK}" stroke-width=".5"/>${dots(list)}<g ${SERIF} font-style="italic" font-size="10" fill="${INK}" opacity=".85">${t}</g>`; }
  // planet and moon
  S += `<g clip-path="url(#${id}c)">${globe({ ...P, box: [Math.max(0, P.cx - P.r) - 6, 0, W + 6, H] })}${C(P.cx, P.cy, P.r + 5, `fill="none" stroke="${INK}" stroke-width=".4" opacity=".4"`)}</g>` + globe({ cx: M.x, cy: M.y, r: M.r, step: 1.7, wmax: .8, tilt: -20, ink: INK, box: [0, 0, W, H], cross: false });
  // lintel, slender struts (only ever behind the card), sill, hood, console
  let lin = ""; for (const [dy, w] of [[-9, .4], [-6.6, .4], [-4.4, .45], [-2.4, .5]]) lin += `<path d="M${HEAD.d(dy)}" stroke-width="${w}"/>`;
  S += (o.struts || []).map(x => `<rect x="${x - 3.5}" y="0" width="7" height="${f(SILL.y(x))}" fill="${PAPER}" stroke="${INK}" stroke-width=".7"/><path d="M${x + 1.4} 0V${f(SILL.y(x))}" stroke="${INK}" stroke-width=".45"/>`).join("");
  S += `<path d="M0 0H${W}V${f(HEAD.y(W))}Q${W / 2} ${f(HEAD.y(0) - o.head[1] * x0 * W)} 0 ${f(HEAD.y(0))}Z" fill="${PAPER}"/><g fill="none" stroke="${INK}">${lin}<path d="M${HEAD.d()}" stroke-width="1.2"/></g>`;
  let hood = ""; for (let k = 1; k < 8; k++) { const s = (k / 8) ** 1.45, mix = curve([o.sill[0] + (o.edge[0] - o.sill[0]) * s, o.sill[1] + (o.edge[1] - o.sill[1]) * s]); hood += `<path d="M${mix.d()}" stroke-width="${f(.35 + .4 * s)}"/>`; }
  S += `<path d="M${SILL.d()}V${H}H0Z" fill="${PAPER}"/><g fill="none" stroke="${INK}" opacity=".8">${hood}</g><path d="M${SILL.d()}" fill="none" stroke="${INK}" stroke-width="1"/><path d="M${EDGE.d()}V${H}H0Z" fill="${DESK}"/><g fill="none" stroke="${INK}"><path d="M${EDGE.d()}" stroke-width="1.7"/><path d="M${EDGE.d(3.6)}" stroke-width=".5"/></g>`;
  { let tk = "", nm = ""; const u = o.tick; for (let i = -120; i <= 120; i++) { const x = x0 + i * u; if (x < 4 || x > W - 4) continue; tk += `M${f(x)} ${f(EDGE.y(x) + 3.6)}v${i % 10 === 0 ? 6 : i % 5 === 0 ? 4.4 : 2.6}`; if (i % 10 === 0 && x > 14 && x < W - 14) nm += `<text x="${f(x)}" y="${f(EDGE.y(x) + 15.6)}" text-anchor="middle">${String((i + 360) % 360).padStart(3, "0")}</text>`; }
    S += `<path d="${tk}" fill="none" stroke="${BR}" stroke-width=".55"/><g ${MONO} font-size="5.2" letter-spacing=".5" fill="${BR}" opacity=".7">${nm}</g>`; }
  S += `<g fill="none" stroke="${BR}" stroke-width=".6" opacity=".58">` + o.plates.map(([x, dy, name, body]) => plate(x, Math.max(EDGE.y(x), EDGE.y(x + 150)) + dy, name, body)).join("") + `</g>`;
  // the frame the card sits in
  for (const b of boxes) { const g = b.g ?? 1; S += `<rect x="${b.x + 5 * g}" y="${b.y + 5 * g}" width="${b.w}" height="${f(b.h)}" fill="${PAPER}"/><rect x="${b.x + 5 * g}" y="${b.y + 5 * g}" width="${b.w}" height="${f(b.h)}" fill="url(#${id}h)" stroke="${INK}" stroke-width=".7"/><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${f(b.h)}" fill="${PAPER}" stroke="${INK}" stroke-width="${1.4 * g}"/><rect x="${b.x + 3.4 * g}" y="${b.y + 3.4 * g}" width="${f(b.w - 6.8 * g)}" height="${f(b.h - 6.8 * g)}" fill="none" stroke="${INK}" stroke-width=".45"/><rect x="${b.x + b.p - .5}" y="${b.y + b.p - .5}" width="${f(b.w - 2 * b.p + 1)}" height="${f(b.h - 2 * b.p + 1)}" fill="none" stroke="${INK}" stroke-width=".7"/>`; }
  return `<svg class="art ${id}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${S}</svg>`;
}

// ── the instrument panel: plates 50 high, packed edge to edge along the sill's bend, in the chart's own ink ──
// narrow: 390 across, for a phone, with whole plates only, so that a window as wide as it cuts none in two
function panel(narrow) {
  engraved = true; const R = rng(41), W = narrow ? 390 : 1920, HP = 50, H = 118, bend = x => .000012 * (x - W / 2) ** 2, GR = "#6a6252";
  const txt = (x, y, s, z = 2.9, a = "middle") => `<text x="${f(x)}" y="${f(y)}" font-size="${z}" text-anchor="${a}">${s}</text>`, line = d => `<path d="${d}"/>`;
  const ticks = (x, y, r, n, a0, a1, long, l0 = 1.3, l1 = 2.4) => { let d = ""; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * D, l = i % long ? l0 : l1; d += `M${f(x + r * Math.cos(a))} ${f(y + r * Math.sin(a))}L${f(x + (r - l) * Math.cos(a))} ${f(y + (r - l) * Math.sin(a))}`; } return line(d); };
  // the shade on the lower right of anything round
  const shade = (x, y, r, n = 5, g = .8) => { let d = ""; for (let i = 0; i < n; i++) { const o = r * .42 + i * g, h = Math.sqrt(Math.max(0, r * r - o * o)) * .82; d += `M${f(x + o * .707 - h * .707)} ${f(y + o * .707 + h * .707)}L${f(x + o * .707 + h * .707)} ${f(y + o * .707 - h * .707)}`; } return `<path d="${d}" stroke-width=".22"/>`; };
  const dial = (x, y, r, deg, name, nums = 0) => { const a = (deg - 90) * D; let n = ""; if (nums) for (let i = 0; i <= nums; i++) { const b = (-225 + 270 * i / nums) * D; n += txt(x + (r - 4.4) * Math.cos(b), y + (r - 4.4) * Math.sin(b) + .8, i * 2, 2.1); }
    return C(x, y, r + 1.7, `fill="${DESK}"`) + C(x, y, r + .7, 'stroke-width=".25"') + C(x, y, r, `fill="${PAPER}"`) + ticks(x, y, r - .4, 30, -225, 45, 5) + n + shade(x, y, r + 1.2, 3, .7) + line(`M${f(x - 2 * Math.cos(a))} ${f(y - 2 * Math.sin(a))}L${f(x + (r - 2.6) * Math.cos(a))} ${f(y + (r - 2.6) * Math.sin(a))}`) + C(x, y, .9, `fill="${GR}"`) + txt(x, y + r + 5, name); };
  const kn = (x, y, r, deg, marks = 9) => { const a = (deg - 90) * D; let g = ""; for (let i = 0; i < 24; i++) { const b = i * 15 * D; g += `M${f(x + (r - .9) * Math.cos(b))} ${f(y + (r - .9) * Math.sin(b))}L${f(x + r * Math.cos(b))} ${f(y + r * Math.sin(b))}`; } return ticks(x, y, r + 3, marks, -225, 45, 4, 1, 1.7) + C(x, y, r, `fill="${PAPER}"`) + line(g) + C(x, y, r - 1.7) + shade(x, y, r - 1.7, 4, .6) + line(`M${f(x + 1 * Math.cos(a))} ${f(y + 1 * Math.sin(a))}L${f(x + (r - .6) * Math.cos(a))} ${f(y + (r - .6) * Math.sin(a))}`); };
  const sw = (x, y, up) => { const e = y + (up ? -3.9 : 3.9); return hex(x, y, 2.5, 30) + C(x, y, 1.6) + `<path fill="${PAPER}" d="M${f(x - .6)} ${f(y)}L${f(x - .95)} ${f(e)}A.95 .95 0 0 ${up ? 1 : 0} ${f(x + .95)} ${f(e)}L${f(x + .6)} ${f(y)}Z"/>`; };
  const pick = a => a[Math.floor(R() * a.length)], WORDS = ["HYD", "FUEL", "O2", "GYRO", "BUS", "CABIN", "RCS", "MAIN", "AUX", "PUMP", "VENT", "DOCK", "COMM", "NAV", "RADAR", "HEAT", "COOL", "XFER", "SEAL", "LOCK", "SYNC", "TANK", "VALVE", "IGN"];
  // each plate: its width, its name, and what is on it, drawn from its own corner
  const P = {
    dials: (n, names) => [n * 27 + 5, "", row(n, 16, n * 27 - 11, (x, i) => dial(x, 22, 10, -120 + 240 * R(), names[i]))],
    big: (name, deg) => [50, "", dial(25, 23.5, 16, deg, name, 5)],
    breakers: (c, r, name) => [c * 7.2 + 8, name, Array.from({ length: r }, (_, j) => row(c, 7.6, c * 7.2 + .4, x => { const o = R() > .12; return C(x, 13 + j * 12.6, 2.6) + C(x, 13 + j * 12.6, 1.7, `fill="${o ? PAPER : DESK}"`) + (o ? "" : C(x, 13 + j * 12.6, .7)) + txt(x, 19 + j * 12.6, pick([1, 2, 3, 5, 5, 10, 15]), 2.4); })).join("")],
    toggles: (c, name) => [c * 9 + 8, name, [0, 1].map(j => row(c, 8.5, c * 9 - .5, x => txt(x, 11.4 + j * 19.4, pick(WORDS), 2) + sw(x, 18.6 + j * 19.4, R() > .35))).join("")],
    tapes: (n, name) => [n * 12 + 8, name, row(n, 12, n * 12, (x, i) => { let d = ""; for (let t = 0; t <= 16; t++) d += `M${f(x - 3)} ${f(10.5 + t * 1.9)}h${t % 4 ? 1.5 : 2.8}`; const y = 14 + 23 * R(); return `<rect x="${f(x - 3)}" y="9" width="6" height="33.4" fill="${PAPER}"/>` + line(d) + `<path d="M${f(x + 3)} ${f(y - 1.5)}L${f(x + .4)} ${f(y)}L${f(x + 3)} ${f(y + 1.5)}Z" fill="${GR}"/>` + txt(x, 46.4, ["A", "B", "C", "D", "E", "F"][i], 2.6); })],
    legends: (c, r, name) => [c * 13 + 7, name, Array.from({ length: r }, (_, j) => row(c, 4, c * 13 - 9, x => `<rect x="${f(x)}" y="${f(9.4 + j * 7.2)}" width="11.6" height="5.8" fill="${R() > .2 ? PAPER : DESK}"/>` + txt(x + 5.8, 13.2 + j * 7.2, pick(WORDS), 2.4))).join("")],
    orbit: () => { const x = 27, y = 25, r = 17; let g = ""; for (const q of [.35, .7]) g += `M${f(x - r * q * .62)} ${y}A${f(r * q * .62)} ${f(r * .62)} 0 0 1 ${f(x + r * q * .62)} ${y}A${f(r * q * .62)} ${f(r * .62)} 0 0 1 ${f(x - r * q * .62)} ${y}`; for (const q of [-.5, 0, .5]) { const h = Math.sqrt(1 - q * q) * r * .62; g += `M${f(x - h)} ${f(y + q * r * .62)}h${f(2 * h)}`; }
      return [54, "", `<rect x="4.5" y="3.5" width="45" height="43" rx="5" fill="${DESK}"/>` + C(x, y, r + 1.8) + C(x, y, r, `fill="${PAPER}"`) + ticks(x, y, r + 1.6, 48, -90, 270, 4, 1, 1.8) + C(x, y, r * .62) + `<path d="${g}" stroke-width=".22"/>` + shade(x, y, r * .62, 5, .8) + `<ellipse cx="${x}" cy="${y}" rx="${f(r * .92)}" ry="${f(r * .34)}" transform="rotate(-24 ${x} ${y})"/>` + C(x + 12.6, y - 9.2, 1.1, `fill="${GR}"`)]; },
    rose: () => { const x = 27, y = 25, r = 18.5; let n = ""; for (let i = 0; i < 12; i++) { const a = (i * 30 - 90 + 14) * D; n += txt(x + (r - 5) * Math.cos(a), y + (r - 5) * Math.sin(a) + 1, i * 30, 2.7); }
      return [54, "", `<rect x="4.5" y="3.5" width="45" height="43" rx="5" fill="${DESK}"/>` + C(x, y, r + 1.4) + C(x, y, r, `fill="${PAPER}"`) + ticks(x, y, r - .3, 72, -76, 284, 2, 1.1, 2.2) + n + C(x, y, 8.4, 'stroke-width=".25"') + C(x, y, 3.2) + line(`M${x} ${y - 8.4}v5.2M${x} ${y + 3.2}v5.2M${x - 8.4} ${y}h5.2M${x + 3.2} ${y}h5.2`) + C(x, y, .6, `fill="${GR}"`)]; },
    counters: () => [47, "ELAPSED", ["0417", "0018", "0046"].map((s, j) => [...s].map((c, i) => `<rect x="${9 + i * 5.6}" y="${9.6 + j * 11.6}" width="5.2" height="7.4" fill="${PAPER}"/>` + txt(11.6 + i * 5.6, 15.2 + j * 11.6, c, 5)).join("") + txt(33.4, 14.6 + j * 11.6, ["DAY", "HR", "MIN"][j], 2.5, "start")).join("")],
    chart: () => { let g = "", a = "", b = ""; for (let x = 0; x <= 48; x += 4) g += `M${6 + x} 9v31`; for (let y = 0; y <= 31; y += 3.9) g += `M6 ${f(9 + y)}h48`; let u = 16, v = 30; for (let i = 0; i <= 48; i++) { u += (R() - .5) * 2.4 + (17 - u) * .12; v += (R() - .5) * 1.8 + (31 - v) * .14; a += (i ? "L" : "M") + (6 + i) + " " + f(u); b += (i ? "L" : "M") + (6 + i) + " " + f(v); }
      return [70, "TRACE", `<rect x="6" y="9" width="48" height="31" fill="${PAPER}"/><path d="${g}" stroke-width=".16"/>` + line(a + b) + `<path d="M6 42.4h48M6 44h48" stroke-width=".25"/>` + kn(62, 16, 3, 40, 6) + kn(62, 32, 3, -70, 6)]; },
    knobs: (n, name) => [n * 20 + 6, name, row(n, 13, n * 20 - 7, (x, i) => kn(x, 21, 5, -130 + 260 * R()) + txt(x, 35, pick(WORDS), 2.6) + txt(x - 7, 29.4, "LO", 2) + txt(x + 7, 29.4, "HI", 2) + sw(x, 41.6, i % 2)) ],
    grille: w => { let d = ""; for (let j = 0; j < 12; j++) for (let x = 6; x < w - 7; x += 5) d += `M${f(x + (j % 2) * 2.5)} ${f(8 + j * 3.1)}h2.4`; return [w, "", `<path d="${d}" stroke-width="1" stroke-linecap="round" opacity=".55"/>`]; },
    placard: () => { let o = ""; for (let j = 0; j < 9; j++) o += txt(5, 12.6 + j * 3.9, Array.from({ length: 4 }, () => pick(WORDS)).join(" ").slice(0, 17), 2.3, "start"); return [36, "CHECK", o]; } };
  // a plate from the other console at two thirds of its size
  const old = (body, name) => [100, "", `<g transform="scale(.667)">${T(75, 9.6, name, 4.7)}${body}</g>`];
  const rows = narrow ? [[P.toggles(6, "PUMPS"), P.big("THRUST", 48), P.counters(), P.tapes(4, "TRIM"), P.orbit(), P.rose(), P.big("RANGE", -62)]] : [
    [P.breakers(12, 3, "CIRCUIT BREAKERS"), P.dials(3, ["VOLTS", "AMPS", "FREQ"]), P.toggles(9, "LIGHTING"), P.tapes(5, "TANKS"), old(KIT.patch(), "PATCH"), P.legends(5, 5, "STATUS"), P.knobs(3, "INTERCOM"), P.dials(2, ["PRESS", "TEMP"]), P.chart(), P.toggles(8, "PUMPS"), P.big("THRUST", 48), P.counters(), P.tapes(4, "TRIM"), P.orbit(), P.rose(), P.big("RANGE", -62), old(KIT.keys(), "ENTRY"), P.legends(4, 5, "CAUTION"), P.dials(2, ["FLOW", "LEVEL"]), P.toggles(10, "BUS TIE"), P.knobs(2, "RADAR"), P.placard(), old(KIT.trim(), "TRIM"), P.breakers(9, 3, "HEATERS"), P.dials(3, ["CABIN", "SUIT", "O2"]), P.grille(44), P.tapes(5, "COOLANT"), P.toggles(7, "VENTS"), P.big("ALT", 105), P.legends(5, 5, "DOCKING"), P.breakers(10, 3, "AUX POWER")]];
  let out = "";
  // each row is as wide as the drawing, so that on a wider screen it goes on without a seam
  rows.forEach(plates => { const wide = () => plates.reduce((n, p) => n + p[0] + 2, 0); while (wide() > W) plates.pop(); const gap = 2 + (W - wide()) / plates.length; let x = gap / 2;
    for (const [w, name, body] of plates) { const sc = [[2.6, 2.6], [w - 2.6, 2.6], [2.6, HP - 2.6], [w - 2.6, HP - 2.6]].map(([a, b], i) => C(a, b, 1.1) + line(`M${f(a - .8)} ${f(b + (i % 2 ? .5 : -.5))}L${f(a + .8)} ${f(b - (i % 2 ? .5 : -.5))}`)).join("");
      out += `<g transform="translate(${f(x)} ${f(27 + bend(x))}) rotate(${f(Math.atan2(bend(x + w) - bend(x), w) / D)})"><path d="M.9 ${HP + .7}H${f(w + .7)}V1" stroke-width=".9" opacity=".5"/><rect width="${f(w)}" height="${HP}" rx="1.2" fill="${DESK}" stroke-width=".55"/><rect x="1.1" y="1.1" width="${f(w - 2.2)}" height="${HP - 2.2}" rx=".7" stroke-width=".18"/>${sc}${name ? txt(w / 2, 5.6, name, 3) : ""}${body}</g>`; x += w + gap; } });
  // the face the plates are set in: close lines, so the gaps read as depth
  let face = ""; for (let y = 24; y < H; y += 1.6) face += `M0 ${f(y + bend(0))}Q${W / 2} ${f(y - bend(0))} ${W} ${f(y + bend(0))}`;
  engraved = false;
  const base = scene({ id: "N", W, H, x0: W / 2, head: [-60, 0], sill: [2, .000007], edge: [14, .000012], P: { cx: -900, cy: -900, r: 1, step: 2 }, M: { x: -900, y: -900, r: 1 }, title: [], pole: { x: 0, y: -9000, r0: 10, r1: 9, dr: 1, da: 200 }, dust: [0, 0, 1, 1, 1, 0], field: 0, tick: 4.1, stars: [], lines: [], plates: [] }).replace(new RegExp(`<g ${MONO.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} font-size="5.2"[\\s\\S]*?</g>`), "");
  return base.replace("</svg>", `<g ${MONO} letter-spacing=".12" fill="none" stroke="${INK}" stroke-width=".3" opacity=".62"><path d="${face}" stroke-width=".28" opacity=".5"/>${out.replaceAll(`fill="${BR}"`, `fill="${PAPER}"`).replaceAll(`style="fill:${PAPER}"`, "").replaceAll(RED, GR).replaceAll(BR, GR).replace(/<text /g, `<text fill="${INK}" stroke="none" `)}</g></svg>`);
}

const RATIO = 1952 / 2400;
// wide: 1440 units across
const cw = 880, cx = 352, cyy = 44, x0 = cx + cw / 2, WH = 936;
const names = [["BUS A", KIT.bus("A")], ["DIALS", KIT.dials()], ["LAMPS", KIT.lamps()], ["CIRCUITS", KIT.circuits(0)], ["TRIM", KIT.trim()], ["HELM", KIT.helm()], ["KEYS", KIT.keys()], ["CIRCUITS", KIT.circuits(8)], ["PATCH", KIT.patch()], ["BUS B", KIT.bus("B")]];
const wide = scene({ id: "w", W: 1440, H: WH, x0, head: [19, -.000012], sill: [777, .00003], edge: [794, .00005], V: { x: cx - 9, y: cyy - 9, w: cw + 18, h: cw * RATIO + 18, p: 9 },
  P: { cx: 1482, cy: 742, r: 216, step: 2 }, M: { x: 1318, y: 330, r: 17 }, title: [[22, 56, 330, 122], [18, 146, 322, 230], [24, 226, 336, 520]], struts: [x0 - 300, x0 + 300], pole: { x: 560, y: -700, r0: 780, r1: 1620, dr: 120, da: 8 }, dust: [-20, 800, 700, -60, 90, 6500], field: 1500, tick: 8.2,
  stars: [[70, 537, 1, "α"], [166, 555, 2, "β", -11, 13], [262, 532, 2, "γ"], [292, 585, 2, "δ"], [146, 598, 3], [58, 629, 2, "ε", -11, 13], [226, 647, 1, "ζ"], [116, 683, 2], [296, 701, 3, "η"], [66, 738, 2], [206, 752, 3, "θ", -12, 4],
    [1286, 74, 2, "λ"], [1352, 128, 3], [1408, 70, 2], [1296, 208, 1, "μ", -13, 13], [1376, 252, 2, "ν"], [1400, 372, 2, "ξ"], [1284, 440, 3], [1338, 412, 3]],
  lines: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [6, 7], [7, 9], [6, 8], [8, 10], [11, 12], [12, 13], [12, 14], [14, 15], [15, 16], [16, 18], [18, 17]],
  plates: names.map((n, i) => [x0 - 75 + (i - 5) * 157, 23, ...n]) });
// phone: 390 units across
const PHONE = [1098,3456], pw = 362, px = 14, py = 532, ph = pw * PHONE[1] / PHONE[0], SL = Math.round(py + ph + 118), PHH = SL + 118;
const phone = scene({ id: "p", W: 390, H: PHH, x0: 195, head: [14, -.00006], sill: [SL, .00016], edge: [SL + 12, .0003], V: { x: px - 6, y: py - 6, w: pw + 12, h: ph + 12, p: 6, g: .6 },
  P: { cx: 322, cy: SL + 74, r: 150, step: 2 }, M: { x: 352, y: 74, r: 12 }, title: [[4, 44, 330, 104], [4, 98, 386, 520]], pole: { x: 130, y: -500, r0: 560, r1: 2480, dr: 120, da: 8 }, dust: [-20, SL + 10, 420, SL - 110, 60, 1100], field: 1650, tick: 7, seed: 9,
  stars: [[262, 34, 2, "α"], [316, 40, 3], [374, 36, 2, "β", -13, 12], [34, SL - 88, 1, "γ"], [96, SL - 58, 2, "δ", 8, 10], [150, SL - 92, 3], [196, SL - 70, 2, "ζ"]], lines: [[0, 1], [1, 2], [3, 4], [4, 5], [5, 6]],
  plates: [["TRIM", KIT.trim()], ["HELM", KIT.helm()], ["KEYS", KIT.keys()]].map((n, i) => [120 + (i - 1) * 157, 24, ...n]) });

// between the two, a tablet or a pane beside a chat: 720 units across, the computer card whole under the words
const mw = 688, mx = 16, my = 298, MH = 1118;
const middle = scene({ id: "m", W: 720, H: MH, x0: 360, head: [16, -.00003], sill: [992, .00006], edge: [1006, .0001], V: { x: mx - 7, y: my - 7, w: mw + 14, h: mw * RATIO + 14, p: 7, g: .75 },
  P: { cx: 636, cy: 1034, r: 142, step: 2 }, M: { x: 340, y: 186, r: 12 }, title: [[20, 40, 316, 106], [20, 100, 84, 124], [16, 122, 306, 208], [360, 40, 704, 286]], pole: { x: 240, y: -560, r0: 620, r1: 1700, dr: 120, da: 8 }, dust: [-20, 996, 520, 866, 60, 1500], field: 1300, tick: 7.4, seed: 7,
  stars: [[336, 52, 2, "α"], [346, 112, 3], [44, 904, 1, "γ"], [124, 938, 2, "δ", 8, 10], [206, 898, 2, "ε"], [292, 944, 3], [376, 904, 2, "ζ"], [452, 934, 3]], lines: [[0, 1], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]],
  plates: [["CIRCUITS", KIT.circuits(0)], ["TRIM", KIT.trim()], ["HELM", KIT.helm()], ["KEYS", KIT.keys()], ["CIRCUITS", KIT.circuits(8)]].map((n, i) => [285 + (i - 2) * 157, 23, ...n]) });

// ── the front page: a great planet, the stars, the window's upper edge, the console and its lamps, each by itself ──
const front = {
  // the planet by itself, all of it: it shows through the board
  globe: (() => { const r = 430, c = r + 8; return `<svg viewBox="0 0 ${2 * c} ${2 * c}" xmlns="http://www.w3.org/2000/svg">${globe({ cx: c, cy: c, r, step: 2.85, wmax: 2, box: [0, 0, 2 * c, 2 * c], hide: { x: -9, y: -9, w: 0, h: 0 } })}${C(c, c, r + 5, `fill="none" stroke="${INK}" stroke-width=".4" opacity=".4"`)}</svg>`; })(),
  // the stars, 1920 across and shown from the middle; none where the words stand
  stars: scene({ id: "S", W: 1920, H: 1240, x0: 960, head: [-60, 0], sill: [1400, 0], edge: [1420, 0], P: { cx: -900, cy: -900, r: 1, step: 2 }, M: { x: 318, y: 486, r: 18 }, title: [[270, 0, 1164, 276]], pole: { x: 660, y: -760, r0: 900, r1: 2220, dr: 132, da: 8 }, dust: [-40, 1190, 560, 330, 90, 2600], field: 2100, tick: 8.2, seed: 5,
    stars: [[298, 640, 2, "α"], [368, 706, 2, "β"], [310, 792, 1, "γ", 9, 13], [390, 852, 3], [292, 930, 2, "δ"], [362, 1010, 2, "ε"], [306, 1096, 3, "ζ"], [1540, 948, 2, "η"], [1624, 1002, 1, "θ", -13, 15], [1550, 1082, 2, "ι"], [1632, 1136, 3], [96, 300, 2, "κ"], [170, 372, 3], [120, 470, 2, "λ"], [1788, 760, 2, "μ"], [1836, 846, 3]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [7, 8], [8, 9], [9, 10], [11, 12], [12, 13], [14, 15]], plates: [] }),
  // the window's upper edge, bent as the sill is, 1920 across and shown from the middle
  "lintel-1": (() => { const y = 27, q = d => `0 ${f(y - d)}Q960 ${f(y - 17 - d)} 1920 ${f(y - d)}`; return `<svg viewBox="0 0 1920 30" xmlns="http://www.w3.org/2000/svg"><path d="M${q(0)}V0H0Z" fill="${PAPER}"/><g fill="none" stroke="${INK}">${[[0, 1.4], [2.6, .5], [5, .45], [7.6, .4], [10.6, .35]].map(([d, w]) => `<path d="M${q(d)}" stroke-width="${w}"/>`).join("")}</g></svg>`; })(),
  // a lamp, dark and lit
  ...Object.fromEntries([["lamp-1-off", 0], ["lamp-1-lit", 1]].map(([name, lit]) => { let knurl = "", cut = "", ring = "";
    for (let i = 0; i < 36; i++) { const t = i * 10 * D; knurl += `M${f(15 + 8.7 * Math.cos(t))} ${f(15 + 8.7 * Math.sin(t))}L${f(15 + 10.1 * Math.cos(t))} ${f(15 + 10.1 * Math.sin(t))}`; }
    for (let i = -6; i <= 6; i++) { const o = i * .95, h = Math.sqrt(Math.max(0, 33 - o * o)); if (o > (lit ? 1.2 : -1.5)) cut += `M${f(15 + o * .707 - h * .707)} ${f(15 + o * .707 + h * .707)}L${f(15 + o * .707 + h * .707)} ${f(15 + o * .707 - h * .707)}`; }
    if (lit) for (const [r, n, w] of [[12.4, 30, .45], [14.2, 36, .3]]) for (let i = 0; i < n; i++) { const t = (i + (n === 36 ? .5 : 0)) * 2 * Math.PI / n; ring += C(15 + r * Math.cos(t), 15 + r * Math.sin(t), w); }
    return [name, `<svg viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg"><g fill="${RED}" opacity=".8">${ring}</g>${C(15.7, 16, 10.4, `fill="${INK}" opacity=".28"`)}${C(15, 15, 10.4, `fill="${PAPER}" stroke="${INK}" stroke-width=".8"`)}<path d="${knurl}" stroke="${INK}" stroke-width=".45"/>${C(15, 15, 8.2, `fill="#ddd5c4" stroke="${INK}" stroke-width=".6"`)}${C(15, 15, 6.7, `fill="${lit ? "#9c2f25" : "#cfc7b5"}" stroke="${INK}" stroke-width=".8"`)}<path d="${cut}" stroke="${lit ? "#5a1711" : INK}" stroke-width=".42" opacity="${lit ? .9 : .5}"/><path d="M10.8 13.6A4.7 4.7 0 0 1 14.2 10.5" fill="none" stroke="#fffaf0" stroke-width="${lit ? 1.25 : .95}" stroke-linecap="round" opacity="${lit ? .95 : .8}"/>${C(16.1, 10.3, .5, `fill="#fffaf0"`)}</svg>`]; })),
  // the instrument panel under the window, 1920 across and shown from the middle: a row of plates, small and close, as on an engraving of a real one. It is
  // scenery: no part of it stands for anything on the board
  "console-3": panel(),
  "console-4-phone": panel(true),
  // the console before it, 1920 across and shown from the middle
  "console-2": scene({ id: "K", W: 1920, H: 116, x0: 960, head: [-60, 0], sill: [2, .000007], edge: [14, .000012], P: { cx: -900, cy: -900, r: 1, step: 2 }, M: { x: -900, y: -900, r: 1 }, title: [], pole: { x: 0, y: -9000, r0: 10, r1: 9, dr: 1, da: 200 }, dust: [0, 0, 1, 1, 1, 0], field: 0, tick: 8.2, stars: [], lines: [], plates: [...names, ...names.slice(1, 4)].map((n, i) => [960 - 75 + (i - 6) * 157, 20, ...n]) })
};

// ── the same morning, before and after: twelve agents' reports as they came, and the lane they become. Two drawings: side by side, and stacked for a phone ──
const HAIR = `fill="none" stroke="${INK}" stroke-width=".4"`, esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const star = (x, y, r = 5.5, col = RED) => `<path d="M${f(x - r)} ${f(y)}h${f(2 * r)}M${f(x)} ${f(y - r)}v${f(2 * r)}" stroke="${col}" stroke-width=".8"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .36)}" fill="${col}"/>`;
// a stamp with a small ringed world on it, and the lines of a postmark
const stamp = (x, y) => { let teeth = ""; for (let i = 0; i < 6; i++) teeth += C(x + 2 + i * 3.4, y, .95, `fill="${PAPER}"`) + C(x + 2 + i * 3.4, y + 24, .95, `fill="${PAPER}"`); for (let i = 0; i < 7; i++) teeth += C(x, y + 2 + i * 3.4, .95, `fill="${PAPER}"`) + C(x + 21, y + 2 + i * 3.4, .95, `fill="${PAPER}"`);
  let sh = ""; for (let i = 0; i < 6; i++) { const o = i * 1.1 - .6, h = Math.sqrt(Math.max(0, 27 - o * o)); sh += `M${f(x + 10.5 + o)} ${f(y + 11.5 - h * .9)}V${f(y + 11.5 + h * .9)}`; }
  return `<rect x="${f(x)}" y="${f(y)}" width="21" height="24" fill="#efe1dc" stroke="${INK}" stroke-width=".6"/><g stroke="${INK}" stroke-width=".4">${teeth}</g><circle cx="${f(x + 10.5)}" cy="${f(y + 11.5)}" r="5.2" fill="${PAPER}" stroke="${RED}" stroke-width=".7"/><path d="${sh}" stroke="${RED}" stroke-width=".55"/><path d="M${f(x + 2.5)} ${f(y + 14.5)}Q${f(x + 10.5)} ${f(y + 8)} ${f(x + 18.5)} ${f(y + 9.5)}" ${HAIR}/>`
    + [0, 3.4, 6.8].map(d => `<path d="M${f(x - 19)} ${f(y + 8 + d)}q4 -2.4 8 0t8 0t8 0" ${HAIR}/>`).join(""); };
// what a chat writes before it gets to the point: lines of words too small to read
const dump = (x, y, w, n, step, seed) => { const R = rng(seed); let d = ""; for (let i = 0; i < n; i++) { let at = x; const end = x + w * (i === n - 1 ? .45 + .3 * R() : .93 + .07 * R()); while (at < end - 6) { const l = Math.min(5 + 26 * R() ** 1.4, end - at); d += `M${f1(at)} ${f1(y + i * step)}h${f1(l)}`; at += l + 4.6; } } return `<path d="${d}" fill="none" stroke="#7d7566" stroke-width="2.1" opacity=".62"/>`; };
const slip = ({ x, y, w, h, base, lines, who, says, em, kind, size, small, seed }, id) => {
  const last = y + h - base;   // the words at the end sit where a short message's do
  const tail = kind === "mail" ? "" : kind === "chat" ? `M${x + 18} ${y + h}v9l11 -9` : `M${x + w - 18} ${y + h}v9l-11 -9`;
  return `<rect x="${x + 4}" y="${y + 4}" width="${w}" height="${h}" rx="${kind === "mail" ? 1 : 5}" fill="${PAPER}"/><rect x="${x + 4}" y="${y + 4}" width="${w}" height="${h}" rx="${kind === "mail" ? 1 : 5}" fill="url(#${id}h)" stroke="${INK}" stroke-width=".5"/>`
    + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${kind === "mail" ? 1 : 5}" fill="#faf7f0" stroke="${INK}" stroke-width="1"/>${tail ? `<path d="${tail}" fill="#faf7f0" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/><path d="M${kind === "chat" ? x + 18.6 : x + w - 28.4} ${y + h}h9.8" stroke="#faf7f0" stroke-width="1.6"/>` : `<rect x="${x + 2.6}" y="${y + 2.6}" width="${w - 5.2}" height="${h - 5.2}" ${HAIR}/>${stamp(x + w - 28, y + 7)}`}`
    + `${lines ? dump(x + 13, y + small * .72 + base * .22 + base * .2, w - 26, lines, base * .165, seed) : ""}<text x="${x + 13}" y="${f(y + small * .72 + base * .22)}" ${MONO} font-size="${small}" fill="#4d483e">${esc(who)}</text><text x="${x + 13}" y="${f(last + base * .76)}" ${SERIF} font-size="${size}" textLength="${f(em * size)}" lengthAdjust="spacingAndGlyphs" fill="${INK}">${esc(says)}</text>`; };
// the Needs you lane, as the card draws it, in the frame the card has above. Its lines are the sample board's own, read from its file
const YOU = (() => { const w = {}; new Function("window", readFileSync(new URL("../card/preview-data.js", import.meta.url), "utf8"))(w); return w.PREVIEW.board.items.filter(it => it.lane === "you"); })();
const under = it => [it.must ? "only you" : "", it.survey ? "survey" : "", it.due ? "due " + it.due : "", it.team.split("+").join(" + ")].filter(Boolean).join(" · ");
const laneOf = ({ x, y, w, pad, size, small, gap, wrap = 99 }) => {
  // a title too long for one line is cut in two where the halves are most alike
  const halves = s => { if (s.length <= wrap) return [s]; const w = s.split(" "), at = i => Math.abs(w.slice(0, i).join(" ").length - w.slice(i).join(" ").length - 2); let k = 1; for (let i = 2; i < w.length; i++) if (at(i) < at(k)) k = i; return [w.slice(0, k).join(" "), w.slice(k).join(" ")]; };
  const rows = YOU.map(it => [...halves(it.title), under(it)]);
  const L = x + pad, R = x + w - pad, top = y + pad + small + 9; let at = top, body = "", ends = [];
  for (const row of rows) { const titles = row.slice(0, -1), h = gap + titles.length * size * 1.28 + small * 1.5; ends.push(at + h / 2);
    body += `<rect x="${L}" y="${f(at)}" width="${R - L}" height="${f(h)}" fill="#efe1dc"/><path d="M${L} ${f(at + h)}H${R}" stroke="${INK}" stroke-width=".5" opacity=".3"/><rect x="${L + 11}" y="${f(at + gap * .5 + size * .5)}" width="5.4" height="5.4" fill="${RED}"/>`
      + titles.map((s, i) => `<text x="${L + 26}" y="${f(at + gap * .5 + size * (.98 + i * 1.28))}" ${SERIF} font-size="${size}" font-weight="700" fill="${INK}">${esc(s)}</text>`).join("")
      + `<text x="${L + 26}" y="${f(at + gap * .5 + titles.length * size * 1.28 + small * 1.05)}" ${MONO} font-size="${small}" fill="#4d483e">${esc(row.at(-1))}</text>`; at += h; }
  const h = at + pad - y;
  return { h, ends, art: id => `<rect x="${x + 5}" y="${y + 5}" width="${w}" height="${f(h)}" fill="${PAPER}"/><rect x="${x + 5}" y="${y + 5}" width="${w}" height="${f(h)}" fill="url(#${id}h)" stroke="${INK}" stroke-width=".7"/><rect x="${x}" y="${y}" width="${w}" height="${f(h)}" fill="#f5f2eb" stroke="${INK}" stroke-width="1.3"/><rect x="${x + 3.5}" y="${y + 3.5}" width="${w - 7}" height="${f(h - 7)}" ${HAIR}/>`
    + `<g ${MONO} font-size="${small}" letter-spacing=".9" fill="${RED}"><text x="${L}" y="${f(y + pad + small * .8)}">NEEDS YOU</text><text x="${R}" y="${f(y + pad + small * .8)}" text-anchor="end">4</text></g>${body}<path d="M${L} ${f(top)}H${R}" stroke="${RED}" stroke-width="1"/><path d="M${L + 1} ${f(top)}V${f(at)}" stroke="${RED}" stroke-width="2.2"/>` }; };
const field = (W, H, n, seed, clear) => { const R = rng(seed), list = []; for (let i = 0; i < n; i++) { const x = R() * W, y = R() * H; if (!clear.some(b => x > b.x - 6 && x < b.x + b.w + 10 && y > b.y - 6 && y < b.y + b.h + 14)) list.push([x, y, .4 + .8 * R() ** 4]); } return dots(list); };
// who, the last line of the report, its words' width in ems (every phone then draws them that wide, whatever serif it has), and where it goes:
// the line of the board that it became, counted from the top, or none
const TEXTS = { release: ["Release", "Two questions for you first", 11.8, 1], code: ["Code", "41 of 44 closed. Two questions", 13.38, 1], design: ["Design", "Home pages done. Two questions", 14.79, 1], pricing: ["Pricing", "Prices compared. Two questions", 14.24, 1],
  billing: ["Billing", "Please sign in once, by tomorrow", 14.5, 0], help: ["Help pages", "How late can people cancel?", 12.41, 2], support: ["Support", "Two customers wrote to you", 12.42, 3],
  testing: ["Testing", "Seven of nine browsers pass", 12.35], email: ["Launch email", "Writing two launch emails", 11.63], research: ["Research", "Reading about no-shows", 10.89], german: ["German", "Jonas reads it on Tuesday", 11.4], photos: ["Photos", "180 of 240 pictures done", 10.96] };
const morning = ({ id, W, slips, size, small, h, lane, course, stars, seed }) => {
  const all = slips.map(([k, x, y, lines = 0], i) => ({ k, x, y, w: Math.round(TEXTS[k][2] * size + 28), base: h, lines, h: h + lines * h * .165, seed: 31 + i, who: TEXTS[k][0], says: TEXTS[k][1], em: TEXTS[k][2], to: TEXTS[k][3], kind: "chat", size, small })), L = laneOf(lane), H = Math.ceil(Math.max(lane.y + L.h, ...all.map(b => b.y + b.h + 10)) + 6);
  const go = course(all.filter(b => b.to !== undefined), L.ends);
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="${id}h" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M.5 0V3" stroke="${INK}" stroke-width=".55"/></pattern></defs><g opacity=".8">${field(W, H, stars, seed, [...all, { ...lane, h: L.h }])}</g>`
    + `<path d="${go.d}" fill="none" stroke="${RED}" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="0 5"/>${all.map(b => slip(b, id)).join("")}${L.art(id)}${go.stars.map(p => star(...p)).join("")}</svg>`; };
const side = morning({ id: "s", W: 1124, size: 15, small: 11, h: 52, stars: 420, seed: 21,
  slips: [["photos", 4, 26, 3], ["release", 206, 4, 5], ["billing", 420, 22, 4], ["german", 2, 132, 2], ["code", 208, 124, 5], ["design", 424, 128, 4], ["testing", 0, 226, 4], ["email", 222, 246, 2], ["pricing", 424, 236, 5], ["research", 22, 340, 2], ["support", 214, 336, 4], ["help", 436, 352, 3]],
  lane: { x: 722, y: 84, w: 396, pad: 15, size: 16, small: 11, gap: 19 },
  course: (from, ends) => { const at = from.map(b => [b.x + b.w - 15, b.y + 14, b.to]); return { d: at.map(([x, y, to]) => `M${f(x)} ${f(y)}L${f(712 - 9)} ${f(ends[to])}`).join(""), stars: [...at.map(([x, y]) => [x, y]), ...ends.map(y => [712, y, 4])] }; } });
const stack = morning({ id: "t", W: 346, size: 15, small: 10.5, h: 53, stars: 190, seed: 4,
  // one under another, each over the foot of the one before, and never over its words
  slips: (() => { let y = 2; return [["photos", 1, 2], ["billing", 74, 3], ["german", 6, 1], ["release", 104, 3], ["code", 40, 2], ["testing", 1, 2], ["design", 66, 3], ["email", 1, 1], ["pricing", 76, 2], ["research", 4, 1], ["help", 98, 2], ["support", 48, 2]].map(([k, x, n]) => { const at = y; y += 53 + n * 53 * .165 - 7; return [k, x, Math.round(at), n]; }); })(),
  lane: { x: 1, y: 788, w: 339, pad: 13, size: 15, small: 11, gap: 17, wrap: 36 },
  course: from => { const x = 335, ys = from.map(b => b.y + b.h - 21).sort((a, b) => a - b); return { d: `M${x} ${ys[0] + 9}V778`, stars: ys.map(y => [x, y]) }; } });

for (const [name, svg] of [["1-wide", wide], ["1-middle", middle], ["5-phone", phone], ["4-stars", front.stars]]) writeFileSync(new URL(`../site/img/sky-${name}.svg`, import.meta.url), svg.replace(/^<svg class="[^"]*"/, "<svg").replace(' aria-hidden="true"', ""));
writeFileSync(new URL("../site/img/globe-2.svg", import.meta.url), front.globe);
for (const n of ["console-2", "console-3", "console-4-phone", "lintel-1", "lamp-1-off", "lamp-1-lit"]) writeFileSync(new URL(`../site/img/${n}.svg`, import.meta.url), front[n]);
console.log("wrote site/img/sky-1-wide.svg, sky-1-middle.svg and sky-5-phone.svg, and the front page's sky-4-stars.svg, globe-2.svg, console-2.svg, console-3.svg, console-4-phone.svg, lintel-1.svg, lamp-1-off.svg and lamp-1-lit.svg");
for (const [name, svg] of [["side", side], ["stack", stack]]) writeFileSync(new URL(`../site/img/slips-2-${name}.svg`, import.meta.url), svg);
console.log("wrote site/img/slips-2-side.svg and -stack");
