// Motion Mind page: the working example in the hero, and the chatbot.
// Every example is a list of layers with keyframes. The picture and the timeline are both drawn from that one list,
// so what you see in the comp is what the bars and diamonds say.
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // ------------------------------------------------------------------ the chatbot (same drawing everywhere)
  const BOT = '<svg viewBox="0 0 220 214" role="img" aria-label="Motion Mind chatbot"><g class="b-all"><g class="b-arm l"><path d="M34 118q-16 6-18 24" fill="none" stroke="#e9e4ff" stroke-width="10" stroke-linecap="round"/><circle cx="16" cy="148" r="10" fill="#ffc526"/></g><g class="b-arm r"><path d="M186 118q16 6 18 24" fill="none" stroke="#e9e4ff" stroke-width="10" stroke-linecap="round"/><circle cx="204" cy="148" r="10" fill="#ffc526"/></g>'
    + '<g class="b-bolt"><path d="M117 3 88 39h19l-9 27 34-38h-21z" fill="#ffc526"/><path d="M117 3 88 39h9l24-30z" fill="#fff" opacity=".35"/></g>'
    + '<path d="M62 58h96a36 36 0 0 1 36 36v52a36 36 0 0 1-36 36h-50l-34 27 6-27H62a36 36 0 0 1-36-36V94a36 36 0 0 1 36-36z" fill="#fff"/><path d="M158 58a36 36 0 0 1 36 36v52a36 36 0 0 1-36 36h-50l-34 27 6-27h70a30 30 0 0 0 30-30V88a30 30 0 0 0-26-30z" fill="#d9d1ff"/>'
    + '<rect x="42" y="76" width="136" height="86" rx="27" fill="#150c45"/><path d="M69 76h40L76 162h-7a27 27 0 0 1-27-27v-32a27 27 0 0 1 27-27z" fill="#fff" opacity=".06"/>'
    + '<g class="b-look"><g class="b-eyes"><rect x="72" y="99" width="17" height="29" rx="8.5" fill="#7fe3ff"/><rect x="131" y="99" width="17" height="29" rx="8.5" fill="#7fe3ff"/></g><g class="b-happy" fill="none" stroke="#7fe3ff" stroke-width="7" stroke-linecap="round"><path d="M69 119q11-17 22 0"/><path d="M129 119q11-17 22 0"/></g><path class="b-mouth" d="M98 137q12 10 24 0" fill="none" stroke="#7fe3ff" stroke-width="6" stroke-linecap="round"/><g class="b-dots" fill="#ffc526"><circle cx="97" cy="142" r="4.500"/><circle cx="110" cy="142" r="4.500"/><circle cx="123" cy="142" r="4.500"/></g></g></g></svg>';
  $$('[data-bot]').forEach((e) => { e.innerHTML = BOT; });
  const bot = $('#bot'), say = $('#botsay');
  const mood = (m, text, x = 0, y = 0) => { bot.className = 'bot ' + m; bot.style.setProperty('--lx', x + 'px'); bot.style.setProperty('--ly', y + 'px'); if (text && say.textContent !== text) say.textContent = text; };

  // ------------------------------------------------------------------ drawing helpers
  const NS = 'http://www.w3.org/2000/svg', mix = (a, b, t) => a + (b - a) * t, clamp = (v) => Math.max(0, Math.min(1, v));
  const EASE = { out: (t) => 1 - (1 - t) ** 4, back: (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, io: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), lin: (t) => t };
  const txt = (s, size, fill, w = 700, x = 0, a = 'middle') => `<text x="${x}" text-anchor="${a}" dominant-baseline="central" font-size="${size}" font-weight="${w}" fill="${fill}">${s}</text>`;
  const phones = '<g><path d="M-92 26C-104-92-52-138 0-138S104-92 92 26" fill="none" stroke="#1b1140" stroke-width="22" stroke-linecap="round"/><path d="M-92 26C-104-92-52-138 0-138" fill="none" stroke="#4a37a8" stroke-width="7" stroke-linecap="round"/><path d="M-52-121Q0-150 52-121" fill="none" stroke="#ffc526" stroke-width="20" stroke-linecap="round"/><g id="cupL"><rect x="-128" y="-8" width="62" height="120" rx="31" fill="#1b1140"/><rect x="-86" y="2" width="30" height="100" rx="15" fill="#ffc526"/><rect x="-119" y="10" width="9" height="64" rx="4.500" fill="#5d49c9"/></g><g><rect x="66" y="-8" width="62" height="120" rx="31" fill="#1b1140"/><rect x="56" y="2" width="30" height="100" rx="15" fill="#e6a800"/><rect x="108" y="10" width="9" height="64" rx="4.500" fill="#372781"/></g></g>';
  const icon = { belt: '<path d="M-26-30 22 30M-26 30 22-30" stroke="#fff" stroke-width="12" stroke-linecap="round"/><rect x="-15" y="-13" width="28" height="26" rx="6" fill="#ffc526"/>', eye: '<path d="M-38 0Q0-42 38 0 0 42-38 0z" fill="#fff"/><circle r="14" fill="#17104a"/>', fork: '<path d="M-18-36V18H34" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M-36 34H36" stroke="#ffc526" stroke-width="8" stroke-linecap="round"/>' };

  // ------------------------------------------------------------------ the scooter picture, already in parts (also used by the picture card)
  const SCOOT = {
    wheel: (deg) => `<circle r="33" fill="#1b1140"/><circle r="21" fill="#e9e4ff"/><g transform="rotate(${deg.toFixed(1)})" stroke="#6c5fc0" stroke-width="5" stroke-linecap="round"><path d="M0-17V17M-17 0H17"/></g><circle r="7" fill="#ffc526"/>`,
    body: '<path d="M98 66 78-52" stroke="#1b1140" stroke-width="11" stroke-linecap="round"/><path d="M66-66 100-72" stroke="#1b1140" stroke-width="10" stroke-linecap="round"/><path d="M84-58c22 6 30 34 26 70L92 46 62 52H-4c-16 0-20-34-38-38l-72-2c-22 2-30 24-26 44h36a44 44 0 0 1 72 16H72c14 0 22-10 22-24z" fill="#ff6f59"/><path d="M-6 52h70l-4 14H4z" fill="#d94f3c"/><path d="M-128 2c0-9 7-14 16-14h62c10 0 16 6 14 14z" fill="#1b1140"/><circle cx="103" cy="-34" r="11" fill="#ffe9a8"/><rect x="-168" y="-62" width="62" height="54" rx="8" fill="#ffc526"/><path d="M-168-38h62" stroke="#d99f00" stroke-width="5"/>',
    scarf: (t, k) => { const y = (i) => (k ? Math.sin(t * 9 - i * 1.15) * (3 + i * 3.4) : i * 7); return `<path d="M-52-134C-70 ${-136 + y(1)} -84 ${-128 + y(2)} -100 ${-132 + y(3)} S-124 ${-130 + y(4)} -138 ${-134 + y(4.6)}" fill="none" stroke="#3ddc97" stroke-width="15" stroke-linecap="round"/><path d="M-62-132q22 11 40-2" fill="none" stroke="#2bbd7e" stroke-width="16" stroke-linecap="round"/>`; },
    rider: (a, b) => { const R = Math.PI / 180, ex = -34 + Math.sin(a * R) * 58, ey = -112 + Math.cos(a * R) * 58, hx = ex + Math.sin(b * R) * 56, hy = ey + Math.cos(b * R) * 56; return '<path d="M-62-14H-10L18 44" fill="none" stroke="#2a1a78" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 47h24" stroke="#fff" stroke-width="15" stroke-linecap="round"/><path d="M-76-12c-6-52-4-112 34-114 34 0 34 54 22 114z" fill="#5b46e8"/><rect x="-51" y="-146" width="22" height="26" rx="10" fill="#b87448"/><circle cx="-36" cy="-168" r="29" fill="#c98a5c"/><path d="M-70-164c-4-28 14-46 38-44 20 2 32 16 32 34l-32 4-6 14c-14 4-28 2-32-8z" fill="#ffc526"/><path d="M-14-166v6" stroke="#1b1140" stroke-width="5" stroke-linecap="round"/><path d="M-24-150q6 5 13 1" fill="none" stroke="#1b1140" stroke-width="4" stroke-linecap="round"/>' + `<path d="M-34-112 ${ex.toFixed(1)} ${ey.toFixed(1)} ${hx.toFixed(1)} ${hy.toFixed(1)}" fill="none" stroke="#7a66f7" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="11" fill="#c98a5c"/>`; },
  };
  const S1 = 1.5, SPEED = 210, came = (t) => 640 * (1 - Math.min(1, t / 1.5)) ** 3, went = (t) => t * SPEED + 640 - came(t);   // px driven so far: the wheels turn by exactly this
  const ride = (html, x = 0, y = 0) => (p, t, st) => `<g transform="translate(${-came(t)} ${Math.sin(t * 11) * 1.6}) scale(${S1}) translate(${x} ${y})">${typeof html === 'function' ? html(t, st) : html}</g>`;
  const wheelAt = (x) => (p, t) => `<g transform="translate(${-came(t)} 0) scale(${S1}) translate(${x} 70)">${SCOOT.wheel(went(t) / (33 * S1) * 57.3)}</g>`;
  const riderNow = (t, st) => { if (!st.mark) return SCOOT.rider(60, 78); const u = clamp((t - 1.5) / 0.55), e = EASE.back(u); return SCOOT.rider(mix(60, 118, e), mix(78, 168, e) + (u >= 1 ? Math.sin((t - 2.05) * 8.5) * 24 : 0)); };
  window.MM_SCOOT = SCOOT;

  // a layer: n name, c label colour, i in, o out (fraction of the video), h/v place in 16:9 and 9:16 [x, y, scale], in/out how it arrives and leaves, art
  const DEMOS = [
    { tab: 'Make a headphones promo', comp: 'Headphones promo', len: 10, bg: ['#ffc526', '#ffb000'], ask: 'Make a 10-second promo for our new headphones.', then: 'Make it faster, and give me a 9:16 version for Reels.',
      layers: [
        { n: 'Button', c: '#e2674a', i: 0.42, h: [250, 440, 1], v: [270, 850, 1.25], in: 'pop', art: () => '<rect x="-105" y="-31" width="210" height="62" rx="31" fill="#1b1140"/>' + txt('Order now', 27, '#fff', 600) },
        { n: 'Price', c: '#2f9e8f', i: 0.32, h: [250, 356, 1], v: [270, 748, 1.35], in: 'up', art: (p) => txt('₹' + Math.round(mix(0, 2999, EASE.out(clamp(p * 1.4)))).toLocaleString('en-IN'), 54, '#1b1140', 700) },
        { n: 'Headline', c: '#6c4df2', i: 0.17, h: [250, 210, 1], v: [270, 138, 1.02], in: 'left', art: () => '<g transform="translate(0 -36)">' + txt('Hear the', 78, '#1b1140', 700) + '</g><g transform="translate(0 46)">' + txt('whole song', 78, '#1b1140', 700) + '</g>' },
        { n: 'Headphones', c: '#0d99ff', i: 0.05, h: [690, 286, 1.45], v: [270, 468, 1.42], in: 'spin', art: () => phones, live: (t) => `rotate(${Math.sin(t * 2.6) * 5}) translate(0 ${Math.sin(t * 2.1) * 7})` },
        { n: 'Sound rings', c: '#c98f55', i: 0.12, h: [690, 286, 1], v: [270, 468, 1], in: 'grow', art: (p, t) => [0, 1, 2].map((k) => { const q = ((t * 0.55 + k / 3) % 1); return `<circle r="${120 + q * 190}" fill="none" stroke="#fff" stroke-width="${10 * (1 - q)}" opacity="${(1 - q) * 0.9}"/>`; }).join('') },
        { n: 'Circle', c: '#9b8cff', i: 0.02, h: [690, 286, 1], v: [270, 468, 1], in: 'pop', art: () => '<circle r="205" fill="#fff" opacity=".92"/>' }],
      one: [['Created comp "Headphones promo"', 0], ['Made 6 edits', 6], ['Animated 6 layers', 7], ['Rendered a contact sheet', 8], ['Checked the motion', 8]], done: 'Done. The headphones land first, then the headline, price and button. Every layer is editable.',
      two: [['Smoothed the easing', 'fast'], ['Made a 9:16 version', 'tall'], ['Rendered a contact sheet', '']], done2: 'It now runs 6 seconds, and the 9:16 version has its own layout.' , speed: 0.6 },
    { tab: 'Animate my sales numbers', comp: 'Yearly sales', len: 7, bg: ['#ffffff', '#efeaff'], file: 'sales.csv', ask: 'Turn these sales numbers into an animated chart.', then: 'Use our brand colours and highlight December.',
      layers: [
        { n: 'Callout', c: '#e2674a', i: 0.62, h: [806, 86, 1], in: 'pop', only: 1, art: () => '<path d="M-92-32h184a16 16 0 0 1 16 16v32a16 16 0 0 1-16 16H14L0 52-14 32H-92a16 16 0 0 1-16-16v-32a16 16 0 0 1 16-16z" fill="#17104a"/>' + txt('Best month', 28, '#ffc526', 600) },
        { n: 'Title', c: '#6c4df2', i: 0.05, h: [74, 74, 1], in: 'left', art: () => txt('Sales in 2026', 48, '#17104a', 700, 0, 'start') },
        { n: 'Total', c: '#2f9e8f', i: 0.2, h: [74, 132, 1], in: 'up', art: (p) => txt('₹' + (EASE.out(clamp(p * 1.2)) * 8.68).toFixed(2) + ' lakh in total', 30, '#5a5475', 500, 0, 'start') },
        ...[['Q4', 3], ['Q3', 2], ['Q2', 1], ['Q1', 0]].map(([n, q]) => ({ n: n + ' bars', c: '#0d99ff', i: 0.16 + q * 0.1, h: [0, 0, 1], in: 'none', art: (p, t, st) => [0, 1, 2].map((k) => { const m = q * 3 + k, v = [38, 46, 41, 58, 63, 55, 72, 69, 84, 90, 104, 148][m], g = EASE.back(clamp(p * 1.5 - k * 0.16)), H = Math.max(0, v * 1.75 * g), x = 74 + m * 68.5, hot = m === 11 ? st.mark : 0; return `<rect x="${x}" y="${458 - H}" width="48" height="${H}" rx="9" fill="${st.mark > 0.5 ? (hot ? '#ffc526' : '#5b46e8') : '#a9b1c9'}"/><g transform="translate(${x + 24} 486)" opacity="${clamp(p * 3)}">${txt('JFMAMJJASOND'[m], 22, '#5a5475', 500)}</g>`; }).join('') }))],
      one: [['Read sales.csv', 0], ['Created comp "Yearly sales"', 0], ['Made 6 edits', 7], ['Rendered a contact sheet', 8]], done: 'Done. 12 months, with the total counting up. The bars are shape layers.', two: [['Applied the brand kit', 'mark'], ['Added text layer "Best month"', 'add'], ['Rendered a frame', '']], done2: 'December stands out now: it is the only yellow bar.' },
    { tab: 'Turn a script into training', comp: 'Forklift safety', len: 9, bg: ['#2a1a78', '#1a0f52'], file: 'forklift-safety.docx', ask: 'Turn this safety script into a short training video.', then: 'Make a Telugu version too.',
      layers: [
        { n: 'Low forks', c: '#e2674a', i: 0.66, h: [480, 398, 1], in: 'left', art: (p, t, st) => row(icon.fork, ['Keep the forks low', 'ఫోర్క్‌లను కిందకు ఉంచండి'][+st.te]) },
        { n: 'Look behind', c: '#2f9e8f', i: 0.46, h: [480, 290, 1], in: 'left', art: (p, t, st) => row(icon.eye, ['Look behind you', 'వెనక్కి చూడండి'][+st.te]) },
        { n: 'Seat belt', c: '#0d99ff', i: 0.26, h: [480, 182, 1], in: 'left', art: (p, t, st) => row(icon.belt, ['Wear your seat belt', 'సీటు బెల్టు పెట్టుకోండి'][+st.te]) },
        { n: 'Title', c: '#6c4df2', i: 0.05, h: [480, 74, 1], in: 'up', art: (p, t, st) => txt(['Before you drive a forklift', 'ఫోర్క్‌లిఫ్ట్ నడిపే ముందు'][+st.te], 48, '#fff', 700) },
        { n: 'Stripes', c: '#c98f55', i: 0, h: [480, 510, 1], in: 'none', art: (p, t) => '<rect x="-480" y="-30" width="960" height="60" fill="#ffc526"/>' + Array.from({ length: 16 }, (_, k) => { const x = -560 + k * 74 + ((t * 26) % 74); return `<path d="M${x} 30l34-60h34l-34 60z" fill="#17104a"/>`; }).join('') }],
      one: [['Read forklift-safety.docx', 0], ['Created comp "Forklift safety"', 0], ['Made 5 edits', 5], ['Animated text on 4 layers', 6], ['Rendered a contact sheet', 7]], done: 'Done. One title and three rules, timed so each can be read.', two: [['Made a Telugu copy of the comp', 'te'], ['Rendered a contact sheet', '']], done2: 'The Telugu version is a separate comp, so the English one is untouched.' },
    { tab: 'Make this scooter ride', comp: 'Scooter ride', len: 6, bg: ['#cfe6ff', '#e6dcff'], file: 'scooter.png', ask: 'Make this scooter ride through the city.', then: 'Let the rider wave, and move the scarf in the wind.',
      layers: [
        { n: 'Rider', c: '#6c4df2', i: 0, h: [500, 330, 1], in: 'none', art: ride(riderNow) },
        { n: 'Scarf', c: '#2f9e8f', i: 0, h: [500, 330, 1], in: 'none', art: ride((t, st) => SCOOT.scarf(t, st.mark)) },
        { n: 'Front wheel', c: '#0d99ff', i: 0, h: [500, 330, 1], in: 'none', art: wheelAt(98) },
        { n: 'Back wheel', c: '#0d99ff', i: 0, h: [500, 330, 1], in: 'none', art: wheelAt(-92) },
        { n: 'Scooter', c: '#e2674a', i: 0, h: [500, 330, 1], in: 'none', art: ride(SCOOT.body) },
        { n: 'Road', c: '#c98f55', i: 0, h: [0, 0, 1], in: 'none', art: (p, t) => '<rect y="462" width="960" height="78" fill="#3a2f7a"/>' + Array.from({ length: 9 }, (_, k) => `<rect x="${((k * 140 - went(t)) % 1260 + 1260) % 1260 - 140}" y="506" width="74" height="8" rx="4" fill="#fff" opacity=".7"/>`).join('') },
        { n: 'City', c: '#9b8cff', i: 0, h: [0, 0, 1], in: 'none', art: (p, t) => [[0, 150, 190], [170, 110, 270], [300, 170, 150], [490, 120, 240], [630, 160, 180], [810, 120, 300], [950, 180, 160]].map(([x, w, h], k) => { const X = ((x - went(t) * 0.22) % 1140 + 1140) % 1140 - 180; return `<g transform="translate(${X.toFixed(1)} ${462 - h})"><rect width="${w}" height="${h}" rx="6" fill="${k % 2 ? '#a99bf5' : '#bdb2f8'}"/>${Array.from({ length: Math.floor((h - 20) / 44) * 3 }, (_, q) => `<rect x="${w * 0.15 + (q % 3) * w * 0.26}" y="${22 + Math.floor(q / 3) * 44}" width="${w * 0.17}" height="22" rx="3" fill="#fff" opacity=".55"/>`).join('')}</g>`; }).join('') }],
      one: [['Looked at scooter.png', 0], ['Created comp "Scooter ride"', 0], ['Cut the picture into 5 parts', 7], ['Animated the wheels and the ride', 7], ['Rendered a contact sheet', 8]], done: 'Done. The wheels turn exactly as far as the scooter drives.',
      two: [['Bent the arm at the elbow', 'mark'], ['Added wind to the scarf', ''], ['Rendered a contact sheet', '']], done2: 'He waves now, and the scarf flutters. Each part is its own layer.' }];
  function row(ic, s) { return '<rect x="-370" y="-46" width="740" height="92" rx="24" fill="#fff" opacity=".1"/><g transform="translate(-306 0) scale(.8)">' + ic + '</g>' + txt(s, 36, '#fff', 600, -244, 'start'); }

  // ------------------------------------------------------------------ picture + timeline
  const svg = $('#comp'), tl = $('#rows'), head = $('#playhead'), nameEl = $('#compname'), sizeEl = $('#compsize'), timeEl = $('#comptime');
  let D = DEMOS[0], st, t = 0, shown = 0, G = [], R = [];
  const reset = (k) => {
    D = DEMOS[k]; st = { tall: 0, tallTo: 0, speed: 1, speedTo: 1, mark: 0, te: false, extra: false, built: 0 }; t = 0; shown = 0; svg.innerHTML = ''; tl.innerHTML = ''; nameEl.textContent = 'New project'; timeEl.textContent = '';
    const el = () => document.createElementNS(NS, 'g'), bg = el(), all = el(); svg.innerHTML = '<clipPath id="edge"><rect width="960" height="540"/></clipPath>'; all.setAttribute('clip-path', 'url(#edge)'); svg.appendChild(all); all.appendChild(bg); G = D.layers.map(el); G.bg = bg; [...G].reverse().forEach((g) => all.appendChild(g));   // first in the list is the top layer
    R = D.layers.map((l) => { const r = document.createElement('div'); r.className = 'row off'; r.innerHTML = `<b><i style="background:${l.c}"></i>${l.n}</b><span><u></u><s></s><s></s></span>`; tl.appendChild(r); return r; }); draw();
  };
  // layers go in from the bottom of the list up, the way they are built
  const isOn = (i) => { const usable = D.layers.map((l, k) => k).filter((k) => !D.layers[k].only || st.extra).reverse(); return usable.indexOf(i) >= 0 && usable.indexOf(i) < shown; };
  function draw() {
    const L = D.len * st.speed, W = mix(960, 540, st.tall), H = mix(540, 960, st.tall); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); const edge = $('#edge rect', svg); if (edge) { edge.setAttribute('width', W); edge.setAttribute('height', H); }
    G.bg.innerHTML = st.built ? `<rect width="${W}" height="${H}" fill="${D.bg[0]}"/><circle cx="${W}" cy="${H}" r="${H * 0.75}" fill="${D.bg[1]}"/>` : `<rect width="${W}" height="${H}" fill="#0c0c10"/>`;
    D.layers.forEach((l, i) => {
      const g = G[i], on = isOn(i), at = l.i * L, dur = 0.75 * st.speed; g.style.display = on ? '' : 'none'; R[i].classList.toggle('off', !on); R[i].style.display = l.only && !st.extra ? 'none' : ''; if (!on) return;
      const p = clamp((t - at) / dur), pos = l.v ? l.h.map((v, k) => mix(v, l.v[k], st.tall)) : l.h; let x = pos[0], y = pos[1], s = pos[2], o = 1, r = 0;
      if (l.in === 'pop') { s *= EASE.back(p); o = clamp(p * 4); } else if (l.in === 'up') { y += (1 - EASE.back(p)) * 90; o = clamp(p * 3); } else if (l.in === 'left') { x -= (1 - EASE.back(p)) * 220; o = clamp(p * 3); } else if (l.in === 'spin') { s *= EASE.back(p); r = (1 - EASE.out(p)) * -110; o = clamp(p * 4); } else if (l.in === 'grow') { s *= EASE.out(p); o = p; }
      const e = clamp((t - at) / 1.6); g.setAttribute('opacity', t < at && l.in !== 'none' ? 0 : o); g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${Math.max(0.001, s).toFixed(4)})`); const h = l.art(e, t, st); g.innerHTML = l.live ? `<g transform="${l.live(t)}">${h}</g>` : h;
      const a = l.i * st.speed * 100, q = [...R[i].querySelectorAll('u,s')]; q[0].style.cssText = `background:${l.c};left:${a}%;width:${100 * st.speed - a}%`; q[1].style.left = a + '%'; q[2].style.left = a + (dur / D.len) * 100 + '%';
    });
    head.style.left = (t / D.len) * 100 + '%'; sizeEl.textContent = st.built ? (st.tall > 0.5 ? '1080 x 1920' : '1920 x 1080') : ''; if (st.built) timeEl.textContent = `0:${String(Math.floor(t)).padStart(2, '0')} / 0:${String(Math.round(L)).padStart(2, '0')}`;
  }
  let last = 0, playing = false, visible = true, paused = false;
  function tick(now) { const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; if (visible && !paused) { ['tall', 'speed'].forEach((k) => { const to = st[k + 'To']; st[k] += (to - st[k]) * Math.min(1, dt * 5); if (Math.abs(to - st[k]) < 0.002) st[k] = to; }); if (playing) { t += dt; if (t > D.len * st.speed) t = 0; } draw(); } requestAnimationFrame(tick); }

  // ------------------------------------------------------------------ the conversation
  const log = $('#log'), box = $('#ask'), send = $('#send'), tabs = $('#demos'), pauseB = $('#pause'); let run = 0, demo = 0;
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const wait = (ms, id) => new Promise((res, rej) => { let left = ms, was = performance.now(); (function f() { const n = performance.now(); if (visible && !paused) left -= n - was; was = n; if (id !== run) return rej(new Error('stop')); if (left <= 0) res(); else setTimeout(f, Math.min(left, 60)); })(); });
  const put = (html, cls) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
  const chip = (f) => (f ? `<span class="att"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 1.500h5L12.500 5v9.500H4z" fill="none" stroke="currentColor" stroke-width="1.300" stroke-linejoin="round"/></svg>${f}</span>` : '');
  const btnMode = (m) => { send.className = m; };
  async function type(q, f, id) { btnMode(''); mood('listen', 'I\'m listening', 6, 9); box.innerHTML = chip(f); const s = document.createElement('span'); box.appendChild(s); box.classList.add('on'); btnMode('has'); for (let k = 1; k <= q.length; k += 1) { s.textContent = q.slice(0, k); bot.style.setProperty('--lx', (-4 + (k / q.length) * 12) + 'px'); await wait(30, id); } await wait(350, id); btnMode('has hit'); await wait(220, id); btnMode('stop'); box.classList.remove('on'); box.textContent = 'Ask anything…'; put(chip(f) + esc(q), 'me'); }
  async function steps(list, act, id) {
    const g = put('', 'steps'); btnMode('stop');
    for (const [label, a] of list) { const r = document.createElement('div'); r.className = 'step now'; r.innerHTML = `<i></i><span>${esc(label)}</span>`; g.appendChild(r); log.scrollTop = log.scrollHeight; const look = /^Rendered|^Checked/.test(label); mood(look ? 'watch' : 'think', look ? 'Checking my own frames' : 'Working on it', look ? -9 : 0, look ? 8 : -3); await act(a, look, label); r.className = 'step'; } }
  async function talk(k, auto) {
    const id = ++run; demo = k; btnMode(''); $$('button', tabs).forEach((b, i) => b.setAttribute('aria-pressed', i === k)); log.innerHTML = ''; box.textContent = 'Ask anything…'; playing = false; reset(k);
    if (still) { Object.assign(st, { built: 1 }); shown = 99; nameEl.textContent = D.comp; t = D.len * 0.95; draw(); put(chip(D.file) + esc(D.ask), 'me'); const g = put('', 'steps'); g.innerHTML = D.one.map(([l]) => `<div class="step"><i></i><span>${esc(l)}</span></div>`).join(''); put(D.done, 'ai'); mood('happy', 'Done'); return; }
    try {
      await wait(500, id); await type(D.ask, D.file, id);
      await steps(D.one, async (n, look, label) => {
        await wait(420, id); if (/^Created/.test(label)) { st.built = 1; nameEl.textContent = D.comp; }
        while (shown < n) { shown += 1; t = D.len * 0.97; await wait(230, id); }
        if (look) { playing = true; t = 0; } await wait(look ? 900 : 380, id); }, id);
      btnMode(''); put(D.done, 'ai'); mood('cheer', 'Done! Want to change anything?'); await wait(k ? 4200 : 3400, id);
      await type(D.then, '', id);
      await steps(D.two, async (a, look) => { await wait(500, id); if (a === 'fast') st.speedTo = D.speed; if (a === 'tall') { st.tallTo = 1; t = 0; } if (a === 'mark') st.mark = 1; if (a === 'add') { st.extra = true; shown = 99; t = D.len * 0.55; } if (a === 'te') { st.te = true; nameEl.textContent = D.comp + ' [te]'; t = 0; } await wait(look ? 1000 : 900, id); }, id);
      btnMode(''); put(D.done2, 'ai'); mood('cheer', 'All yours'); await wait(5200, id); mood('', 'Try another one'); await wait(3200, id); if (auto) talk((k + 1) % DEMOS.length, true);
    } catch (e) { if (e.message !== 'stop') throw e; }
  }
  tabs.innerHTML = DEMOS.map((d, i) => `<button data-d="${i}">${d.tab}</button>`).join('');
  tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { setPause(false); talk(+b.dataset.d, false); } });
  const setPause = (v) => { paused = v; pauseB.setAttribute('aria-pressed', v); pauseB.textContent = v ? 'Play' : 'Pause'; }; pauseB.addEventListener('click', () => setPause(!paused)); if (still) pauseB.hidden = true;
  if ('IntersectionObserver' in window) { const eye = new IntersectionObserver((x) => { visible = x[0].isIntersecting; }, { threshold: 0.05 }); eye.observe($('#sim')); }
  addEventListener('pointermove', (e) => { if (still || bot.className !== 'bot ') return; const r = bot.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, m = Math.hypot(dx, dy) || 1; bot.style.setProperty('--lx', dx / m * 9 + 'px'); bot.style.setProperty('--ly', dy / m * 7 + 'px'); }, { passive: true });
  reset(0); talk(0, true); if (!still) requestAnimationFrame(tick);
}
