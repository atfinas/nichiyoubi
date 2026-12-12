/* NICHIYOUBI — halaman, router (#hash), aksi, dan boot. Bergantung pada store.js, core.js, engine.js. */
{
const { locked, $, esc, escUrl, fmtDate, shuffle, furi, ic, D, S, TAG, STATUS, level, trackOf, levelMods, levelChecks, levelParts, levelPct, levelStatus, overallPct, nextAction, modState, srcMap, srcLinks, toast, say } = N;

/* ---------- navigasi ---------- */
const NAV = [
  { h: 'home', t: 'Beranda', i: 'home' }, { h: 'roadmap', t: 'Roadmap 8 Level', i: 'map' }, { h: 'belajar', t: 'Bahasa Jepang', i: 'book' },
  { g: 'Jalur IM Japan' }, { h: 'im', t: 'IM Japan · Panduan', i: 'flag' }, { h: 'im-roadmap', t: 'Roadmap IM Japan', i: 'map' }, { h: 'im-latihan', t: 'Latihan Seleksi IM', i: 'pen' }, { h: 'im-seleksi', t: 'Info Seleksi IM', i: 'pin' },
  { g: 'Jalur & bidang' }, { h: 'ikusei', t: 'Ikusei Shuro', i: 'leaf' }, { h: 'ssw', t: 'Tokutei Ginou', i: 'badge' }, { h: 'bidang', t: 'Bidang & Spesialisasi', i: 'helmet' }, { h: 'karier', t: 'Japan Career · Lowongan', i: 'brief' },
  { g: 'Latihan' }, { h: 'flashcard', t: 'Flashcard Kotoba', i: 'cards' }, { h: 'ujian', t: 'Exam Center', i: 'pen' }, { h: 'simulasi', t: 'Simulasi Kerja', i: 'chat' }, { h: 'kesiapan', t: 'Career Readiness', i: 'gauge' },
  { g: 'Milik saya' }, { h: 'akun', t: 'Akun & Premium', i: 'user' }, { h: 'catatan', t: 'Target & Catatan', i: 'note' }, { h: 'progres', t: 'Progres & Data', i: 'chart' },
  { g: 'Info' }, { h: 'sumber', t: 'Sumber Resmi', i: 'link' }, { h: 'donasi', t: 'Donasi Seikhlasnya', i: 'heart' }
];
function drawNav(cur) {
  const top = cur.split('-')[0];
  const map = { mod: 'belajar', level: 'roadmap', eval: 'roadmap', job: 'karier', fc: 'flashcard' };
  let active = map[top] || cur;
  if (top === 'im') { const im = { 'im-step': 'im-roadmap', 'im-tracker': 'im-roadmap', 'im-mod': 'im-latihan' }; const k = Object.keys(im).find(p => cur === p || cur.startsWith(p + '-')); active = k ? im[k] : (NAV.some(n => n.h === cur) ? cur : (/^im-(mtk|bank|sim|gabungan|jepang|fisik|wawancara|kurikulum|evaluasi)/.test(cur) ? 'im-latihan' : 'im')); }
  if (top === 'mod' && /^mod-im-/.test(cur)) active = 'im-latihan';
  if (top === 'mod') { const lv = D.modLevel[cur.slice(4)]; active = ['lv2', 'lv3', 'lv4'].includes(lv) ? 'belajar' : lv === 'lv6' ? 'bidang' : 'roadmap'; }
  const navList = window.IM && IM.isAdmin() ? NAV.concat([{ h: 'im-admin', t: 'Admin IM Japan', i: 'gear' }]) : NAV;
  $('#nav').innerHTML = navList.map(n => n.g ? `<div class="navgrp">${n.g}</div>` : `<a href="#${n.h}" class="${n.h === active ? 'on' : ''}">${ic(n.i)}<span>${n.t}</span></a>`).join('');
  const tabs = [['home', 'Beranda', 'home'], ['roadmap', 'Roadmap', 'map'], ['belajar', 'Belajar', 'book'], ['kesiapan', 'Kesiapan', 'gauge']];
  $('#tabbar').innerHTML = tabs.map(([h, t, i]) => `<a href="#${h}" class="${h === active ? 'on' : ''}">${ic(i, 22)}${t}</a>`).join('') + `<button type="button" data-act="menu">${ic('menu', 22)}Menu</button>`;
}

/* ---------- komponen kecil ---------- */
const stIcon = st => ic(st === 'done' ? 'check' : st === 'lock' ? 'lock' : st === 'prog' ? 'play' : 'dot', 18);
const chipSt = (st, pct) => `<span class="chip ${st}">${STATUS[st]}${st === 'prog' && pct != null ? ' · ' + pct + '%' : ''}</span>`;
const bar = (p, w) => `<div class="bar" ${w ? `style="max-width:${w}px"` : ''}><i style="width:${p}%"></i></div>`;
const ADMIN_WA = () => String((window.NCY_CONFIG && window.NCY_CONFIG.adminWa) || '').replace(/\D/g, '');
const waAdmin = (txt) => ADMIN_WA() ? `https://wa.me/${ADMIN_WA()}?text=${encodeURIComponent(txt || 'Halo admin NICHIYOUBI, saya mau bertanya.')}` : '';
const waAdminLabel = () => { const d = ADMIN_WA(); return d ? '0' + d.replace(/^62/, '') : ''; };
const foot = () => `${donateStrip()}<footer class="foot">${esc(D.config.disclaimer)}<br>Informasi regulasi terakhir diperiksa ${fmtDate(D.config.lastChecked)} · Versi ${esc(D.config.version)}${ADMIN_WA() ? `<br>Pertanyaan atau keluhan: <a href="${escUrl(waAdmin())}" target="_blank" rel="noopener">WhatsApp Admin ${esc(waAdminLabel())}</a>` : ''}</footer>`;
function head(o) {
  return `${o.crumb ? `<div class="crumb">${o.crumb}</div>` : ''}<div class="term"><span class="k jp">${esc(o.jp)}</span>${o.kana ? `<span class="jp mute">${esc(o.kana)}</span>` : ''}<span class="mute rmj">${esc(o.romaji || '')}</span></div><h1 style="margin-top:6px">${esc(o.title)}</h1>${o.sub ? `<p class="mute lead2">${o.sub}</p>` : ''}`;
}
function ring(pct, size = 132) {
  const r = 54, c = 2 * Math.PI * r;
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="${r}" fill="none" stroke="#26324a" stroke-width="12"/><circle cx="66" cy="66" r="${r}" fill="none" stroke="#E5394F" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/></svg><b>${pct}%</b></div>`;
}
function modRow(id) {
  const m = D.mods[id]; if (!m) return '';
  const s = Store.lesson(id), st = s ? s.status : 'open';
  if (m.locked) return `<li><a href="#mod-${id}"><span class="st lock">${ic('lock', 16)}</span><span class="lt"><b>${esc(m.title)}</b><br><span class="tiny jp">${esc(m.jp)}<span class="rmj"> · ${esc(m.romaji)}</span> · ${esc(m.estimate)}</span></span><span class="chip prem">${ic('lock', 12)}Premium</span></a></li>`;
  return `<li><a href="#mod-${id}"><span class="st ${st}" style="--p:25%">${stIcon(st)}</span><span class="lt"><b>${esc(m.title)}</b><br><span class="tiny jp">${esc(m.jp)}<span class="rmj"> · ${esc(m.romaji)}</span> · ${esc(m.estimate)}</span></span><span class="chip ${st}">${st === 'done' ? 'Selesai' + (s.score != null ? ' · ' + esc(s.score) + '%' : '') : st === 'prog' ? 'Dibuka' : 'Belum'}</span></a></li>`;
}
const modList = ids => `<ul class="lessons">${ids.map(modRow).join('')}</ul>`;
function checkList(items) {
  return `<ul class="check">${items.map(c => `<li><label><input type="checkbox" data-act="check" data-k="${c.key}" data-i="${c.i}" ${Store.check(c.key, c.i) ? 'checked' : ''}><span>${esc(c.t)}</span></label></li>`).join('')}</ul>`;
}
function pathPicker() {
  const p = S().path;
  return `<div class="pathpick">
    <button type="button" data-act="path" data-v="ikusei" class="${p === 'ikusei' ? 'on' : ''}"><span class="pk jp">育成就労</span><b>Jalur A · Ikusei Shuro</b><span class="tiny">Mulai dari A1, dilatih ±3 tahun di Jepang, lalu ke SSW 1. Berlaku mulai 1 April 2027.</span></button>
    <button type="button" data-act="path" data-v="ssw" class="${p === 'ssw' ? 'on' : ''}"><span class="pk jp">特定技能</span><b>Jalur B · Tokutei Ginou</b><span class="tiny">Bahasa A2 (N4/JFT-Basic) + ujian keterampilan, langsung bekerja sebagai SSW 1.</span></button>
  </div>`;
}
function trackPicker() {
  const t = trackOf(), L = level('lv6');
  return `<div class="pathpick">${Object.entries(L.tracks).map(([k, v]) => `<button type="button" data-act="track" data-v="${k}" class="${t === k ? 'on' : ''}"><span class="pk jp">${esc(v.jp)}</span><b>${esc(v.title)}</b><span class="tiny">${v.modules.length} modul · ${Math.round(v.modules.filter(id => modState(id) === 'done').length / v.modules.length * 100)}% selesai</span></button>`).join('')}</div>`;
}
const fieldSelect = () => `<label class="tiny" for="fieldSel" style="display:block;margin:14px 0 6px">Bidang pekerjaan yang diminati</label><select class="inp" id="fieldSel" data-act="fieldsel"><option value="">— Pilih bidang —</option>${D.fields.fields.map(f => `<option value="${f.id}" ${S().field === f.id ? 'selected' : ''}>${esc(f.id_name)} · ${esc(f.jp)}${f.ikusei ? '' : ' (hanya SSW)'}</option>`).join('')}</select>`;

/* ---------- soal ---------- */
function kanaPool(m) { return [...m.kanaRows, ...(m.kanaExtra || [])].flat().filter(Boolean).map(([k, r]) => [k, r.split(' ')[0]]); }
function kanaQuiz(m, n = 10) {
  const pool = kanaPool(m);
  return shuffle(pool).slice(0, n).map(([k, r], i) => {
    const wrong = shuffle(pool.filter(x => x[1] !== r)).slice(0, 3);
    return i % 2 === 0 ? { t: 'mc', q: `Bagaimana membaca 「${k}」?`, opts: [r, ...wrong.map(w => w[1])], a: 0, why: `${k} dibaca "${r}".` }
      : { t: 'mc', q: `Huruf ${m.script} untuk bunyi "${r}"?`, opts: [k, ...wrong.map(w => w[0])], a: 0, why: `"${r}" ditulis ${k}.` };
  });
}
const modQs = m => m.locked ? [] : [...(m.quiz || []).map(q => Object.assign({ t: 'mc' }, q)), ...(m.ex || []), ...(m.kanaRows ? kanaQuiz(m, m.randomCount || (m.quiz ? 5 : 10)) : [])];
function levelPool(L) {
  if (L.branches) return S().path ? L.branches[S().path].eval.slice() : [];
  return levelMods(L).flatMap(id => D.mods[id] ? modQs(D.mods[id]) : []);
}
function bankPool() {
  const out = [];
  D.levels.levels.forEach(L => {
    const ids = [...L.modules, ...(L.tracks ? Object.values(L.tracks).flatMap(t => t.modules) : [])];
    ids.forEach(id => { const m = D.mods[id]; if (m && !m.locked) [...(m.quiz || []).map(q => Object.assign({ t: 'mc' }, q)), ...(m.ex || [])].forEach(q => out.push(Object.assign({ lv: L.id, mod: id, trk: m.track || '' }, q))); });
  });
  return out;
}


/* ---------- urutan menulis (書き順) — data KanjiVG, CC BY-SA 3.0 ---------- */
function strokeSVG(ch, script, o = {}) {
  const g = D.strokes && D.strokes[script] && D.strokes[script][ch]; if (!g) return '';
  const nums = o.nums === false ? '' : g.n.map(([x, y], i) => `<text x="${x}" y="${y}" class="snum">${i + 1}</text>`).join('');
  return `<svg viewBox="0 0 109 109" class="ssvg" aria-label="${esc(ch)}, ${g.p.length} goresan" role="img">${o.guide ? '<path class="sguide" d="M54.5 4v101M4 54.5h101"/>' : ''}<g class="spaths">${g.p.map((d, i) => `<path d="${d}" data-i="${i}"${o.marker ? ' marker-end="url(#sarr)"' : ''}/>`).join('')}</g><g class="snums">${nums}</g>${o.marker ? '<defs><marker id="sarr" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto"><path d="M0 0L10 5L0 10z" fill="#E5394F"/></marker></defs>' : ''}</svg>`;
}
function strokeSection(m, id) {
  const sc = m.script, list = [...m.kanaRows, ...(m.kanaExtra || [])].flat();
  return `<section class="sec"><h2>Urutan menulis <span class="jp mute" style="font-weight:400">書き順</span></h2><p class="tiny" style="margin-bottom:10px">Angka merah = urutan goresan, ditulis di dekat titik awal goresan. Ketuk huruf untuk melihat animasi arah menulis, langkah per goresan, dan papan latihan menulis dengan jari.</p>
  <div class="kgrid sgrid">${list.map(c => c ? `<button type="button" data-act="stroke" data-ch="${esc(c[0])}" data-s="${sc}" data-m="${id}" aria-label="Urutan menulis ${esc(c[0])} (${esc(c[1])})">${strokeSVG(c[0], sc)}<small>${esc(c[1])}</small></button>` : '<span></span>').join('')}</div>
  <p class="tiny" style="margin-top:8px">Data urutan goresan: <a href="https://kanjivg.tagaini.net" target="_blank" rel="noopener">KanjiVG</a> © Ulrich Apel, lisensi <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>.</p></section>`;
}
const SV = { list: [], i: 0, k: 0, script: '', timers: [], trace: false };
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function svList(mid) { const m = D.mods[mid]; return [...m.kanaRows, ...(m.kanaExtra || [])].flat().filter(Boolean); }
function svOpen(ch, script, mid) { SV.list = svList(mid); SV.i = SV.list.findIndex(c => c[0] === ch); SV.script = script; SV.trace = false; svDraw(); svPlay(); }
function svClear() { SV.timers.forEach(clearTimeout); SV.timers = []; }
function svDraw() {
  svClear();
  const [ch, ro] = SV.list[SV.i], n = D.strokes[SV.script][ch].p.length; SV.k = n;
  let o = $('#sv'); if (!o) { o = document.createElement('div'); o.id = 'sv'; o.className = 'overlay'; document.body.appendChild(o); }
  o.innerHTML = `<div class="card svbox" role="dialog" aria-modal="true" aria-label="Urutan menulis ${esc(ch)}">
    <div class="row between"><div><span class="jp" style="font-size:28px">${esc(ch)}</span> <span class="mute">${esc(ro)}</span> · <span class="tiny">${n} goresan</span></div><button class="btn ghost sm" data-act="svclose" aria-label="Tutup">✕</button></div>
    <div class="svstage ${SV.trace ? 'tracing' : ''}">${strokeSVG(ch, SV.script, { guide: true, marker: true })}<canvas id="svcv" ${SV.trace ? '' : 'hidden'}></canvas></div>
    <p class="small" id="svinfo" style="text-align:center;margin:8px 0">&nbsp;</p>
    <div class="row" style="justify-content:center"><button class="btn sm" data-act="svstep" data-v="-1" aria-label="Goresan sebelumnya">◀</button><button class="btn pri sm" data-act="svplay">${ic('play', 14)}Putar</button><button class="btn sm" data-act="svstep" data-v="1" aria-label="Goresan berikutnya">▶</button><button class="btn sm" data-act="say" data-t="${esc(ch)}" aria-label="Dengarkan">${ic('sound', 14)}</button></div>
    <div class="row" style="justify-content:center;margin-top:8px"><button class="btn ghost sm" data-act="svtrace">${SV.trace ? 'Selesai latihan' : '✍ Coba tulis'}</button>${SV.trace ? '<button class="btn ghost sm" data-act="svwipe">Hapus coretan</button>' : ''}</div>
    <div class="row between" style="margin-top:12px"><button class="btn ghost sm" data-act="svch" data-v="-1">← Huruf sebelumnya</button><button class="btn ghost sm" data-act="svch" data-v="1">Huruf berikutnya →</button></div></div>`;
  if (SV.trace) svCanvas();
}
function svShow(k, animate) {
  svClear(); SV.k = k;
  const ps = [...document.querySelectorAll('#sv .spaths path')], ns = [...document.querySelectorAll('#sv .snum')], n = ps.length;
  ps.forEach((p, i) => { p.classList.toggle('cur', i === k - 1 && k < n + 1 && !animate); p.classList.toggle('todo', i >= k); p.style.transition = 'none'; p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; p.setAttribute('marker-end', i === k - 1 && !animate ? 'url(#sarr)' : ''); });
  ns.forEach((t, i) => t.classList.toggle('todo', i >= k));
  const info = $('#svinfo'); if (info) info.textContent = k >= n ? `Semua ${n} goresan` : k === 0 ? 'Mulai dari goresan 1' : `Goresan ${k} dari ${n}`;
}
function svPlay() {
  const ps = [...document.querySelectorAll('#sv .spaths path')]; if (!ps.length) return;
  if (reduceMotion()) { svShow(ps.length); return; }
  svShow(0, true); let t = 150;
  ps.forEach((p, i) => {
    const len = p.getTotalLength(), dur = Math.max(350, len * 9);
    SV.timers.push(setTimeout(() => {
      p.classList.remove('todo'); p.classList.add('cur'); p.style.transition = 'none'; p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
      p.getBoundingClientRect();
      p.style.transition = `stroke-dashoffset ${dur}ms ease-in-out`; p.style.strokeDashoffset = 0;
      const nt = document.querySelectorAll('#sv .snum')[i]; if (nt) nt.classList.remove('todo');
      const info = $('#svinfo'); if (info) info.textContent = `Goresan ${i + 1} dari ${ps.length}`;
    }, t));
    SV.timers.push(setTimeout(() => p.classList.remove('cur'), t + dur));
    t += dur + 250;
  });
  SV.timers.push(setTimeout(() => svShow(ps.length), t));
}
function svCanvas() {
  const cv = $('#svcv'); if (!cv) return; const r = cv.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  cv.width = r.width * dpr; cv.height = r.height * dpr; const c = cv.getContext('2d'); c.scale(dpr, dpr);
  c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = Math.max(6, r.width / 28); c.strokeStyle = '#3d8bfd';
  let down = false;
  const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.onpointerdown = e => { down = true; cv.setPointerCapture(e.pointerId); const [x, y] = pt(e); c.beginPath(); c.moveTo(x, y); c.lineTo(x + .01, y); c.stroke(); };
  cv.onpointermove = e => { if (!down) return; const [x, y] = pt(e); c.lineTo(x, y); c.stroke(); };
  cv.onpointerup = cv.onpointercancel = () => { down = false; };
}


/* ---------- daftar halaman ---------- */
const V = {};

/* ---------- flashcard ---------- */
const FC = { id: '', order: [], i: 0, flip: false, rev: false, only: false };
const fcKnown = (id, i) => Store.check('fc-' + id, i);
function fcDecks() {
  const out = [];
  D.levels.levels.forEach(L => {
    const groups = L.tracks ? Object.entries(L.tracks).map(([k, t]) => [`Level ${L.no} · ${t.title}`, t.modules]) : [[`Level ${L.no} · ${L.title}`, L.modules]];
    groups.forEach(([name, ids]) => { const ms = ids.map(id => D.mods[id]).filter(m => m && (m.locked ? (m.counts && m.counts.items) : (m.items && m.items.length))); if (ms.length) out.push([name, ms]); });
  });
  return out;
}
V.flashcard = () => `${head({ jp: '単語カード', kana: 'たんごカード', romaji: 'tango kādo', title: 'Flashcard Kotoba', sub: 'Hafalkan kosakata setiap modul. Tandai "Sudah hafal" atau "Belum", lalu ulangi kartu yang belum hafal sampai semuanya hafal. Progres tersimpan di perangkat ini.' })}
  ${fcDecks().map(([name, ms]) => `<section class="sec"><h2 class="h20">${esc(name)}</h2><div class="fcdecks">${ms.map(m => { const n = m.locked ? m.counts.items : m.items.length, k = m.locked ? 0 : m.items.filter((_, i) => fcKnown(m.id, i)).length;
    return `<a class="card fcdeck ${m.locked ? 'lockd' : ''}" href="#fc-${m.id}"><b>${esc(m.title.split(': ')[1] || m.title)}</b><span class="jp tiny">${esc(m.jp)}</span><span class="row" style="gap:6px;margin-top:6px">${m.locked ? `<span class="chip prem">${ic('lock', 12)}Premium</span><span class="chip">${n} kartu</span>` : `<span class="chip ${k === n ? 'done' : k ? 'prog' : ''}">${k}/${n} hafal</span>`}</span>${m.locked ? '' : bar(Math.round(k / n * 100))}</a>`; }).join('')}</div></section>`).join('')}${foot()}`;
function fcStart(id, only) {
  const m = D.mods[id]; FC.id = id; FC.only = !!only; FC.flip = false; FC.i = 0;
  const idx = m.items.map((_, i) => i).filter(i => !only || !fcKnown(id, i));
  FC.order = shuffle(idx.length ? idx : m.items.map((_, i) => i));
}
function fcCard() {
  const m = D.mods[FC.id], n = m.items.length, known = m.items.filter((_, i) => fcKnown(FC.id, i)).length;
  if (FC.i >= FC.order.length) return `<div class="card fcdone"><div class="score">${known}/${n}</div><p>${known === n ? 'Semua kartu sudah hafal. お疲れ様でした！' : `Putaran selesai. Masih ${n - known} kartu belum hafal.`}</p><div class="row" style="justify-content:center">${known < n ? '<button class="btn pri" data-act="fcagain" data-v="1">Ulangi yang belum hafal</button>' : ''}<button class="btn" data-act="fcagain" data-v="0">Ulangi semua (acak)</button><a class="btn ghost" href="#mod-${FC.id}">Kembali ke modul</a></div></div>`;
  const it = m.items[FC.order[FC.i]], k = fcKnown(FC.id, FC.order[FC.i]);
  const jpFace = `<div class="fcjp jp">${esc(it.jp)}</div>`;
  const idFace = `<div class="fcid">${esc(it.arti)}</div>`;
  const back = `<div class="fcjp jp sm">${it.furi ? furi(it.furi) : esc(it.jp)}</div>${it.kana !== it.jp ? `<div class="jp mute">${esc(it.kana)}</div>` : ''}<div class="mute rmj">${esc(it.romaji)} · ${esc(it.baca)}</div><div class="fcid" style="margin-top:8px">${esc(it.arti)}</div>`;
  return `<div class="fcmeta tiny"><span>Kartu ${FC.i + 1} dari ${FC.order.length}${FC.only ? ' (yang belum hafal)' : ''}</span><span>${known}/${n} hafal</span></div>${bar(Math.round(FC.i / FC.order.length * 100))}
    <button type="button" class="fc ${FC.flip ? 'flipped' : ''}" data-act="fcflip" aria-label="Balik kartu">${FC.flip ? back : (FC.rev ? idFace : jpFace)}<span class="fchint tiny">${FC.flip ? (k ? 'Sudah ditandai hafal' : '') : 'Ketuk untuk melihat jawaban'}</span></button>
    <div class="row fcbtns"><button class="btn" data-act="fcmark" data-v="0">✗ Belum hafal</button><button class="btn" data-act="say" data-t="${esc(String(it.kana).split(' / ')[0])}" aria-label="Dengarkan">${ic('sound', 16)}</button><button class="btn pri" data-act="fcmark" data-v="1">✓ Sudah hafal</button></div>`;
}
V.fc = id => {
  const m = D.mods[id]; if (!m) return V.notfound();
  if (m.locked) return paywall(m);
  if (!m.items || !m.items.length) return V.notfound();
  if (FC.id !== id) fcStart(id, false);
  Store.markStudy();
  return `${head({ crumb: `<a href="#flashcard">Flashcard</a> / <a href="#mod-${id}">${esc(m.title)}</a>`, jp: m.jp, kana: m.kana, romaji: m.romaji, title: 'Flashcard · ' + (m.title.split(': ')[1] || m.title) })}
  <div class="row" style="margin:12px 0 4px"><button class="btn ghost sm" data-act="fcrev">${FC.rev ? 'Depan: Bahasa Jepang' : 'Depan: Bahasa Indonesia'}</button><button class="btn ghost sm" data-act="fcagain" data-v="0">Acak ulang</button><button class="btn ghost sm" data-act="fcreset">Reset hafalan</button></div>
  <p class="tiny" style="margin-bottom:10px">Spasi = balik kartu · → sudah hafal · ← belum hafal</p>
  <div id="fcbox">${fcCard()}</div>${foot()}`;
};
function fcRedraw() { const b = $('#fcbox'); if (b) { b.innerHTML = fcCard(); applySettings(); } }

/* ---------- halaman ---------- */
V.home = () => {
  const pct = overallPct(), nx = nextAction(), st = S();
  const learning = Object.entries(st.lessons).filter(([id, v]) => v.status === 'prog' && D.mods[id]).sort((a, b) => b[1].at - a[1].at).slice(0, 4).map(([id]) => id);
  const days7 = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; return { k, on: !!st.days[k], l: ['M', 'S', 'S', 'R', 'K', 'J', 'S'][d.getDay()] }; });
  const lv5 = level('lv5'), lv6 = level('lv6');
  return `<section class="hero">
    <div class="lead">
      <div class="row" style="gap:14px"><svg width="52" height="52" viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="10" fill="#0B1727" stroke="#E5394F" stroke-width="2.4"/><path d="M14 11h12v18H14zM14 20h12" fill="none" stroke="#fff" stroke-width="2.3"/></svg><span class="tag">${esc(D.config.tagline)}</span></div>
      <h1>Selamat datang di Nichiyoubi</h1>
      <p class="mute" style="max-width:60ch">Platform persiapan karier ke Jepang: 8 level dari mengenal Jepang, bahasa N5–N4, memilih jalur Ikusei Shuro atau Tokutei Ginou, spesialisasi konstruksi/manufaktur, sampai siap seleksi dan berangkat.</p>
      <a class="btn pri big" href="${nx.href}">${ic('play', 18)}<span>Lanjutkan: ${esc(nx.label)}<small>${esc(nx.sub)}</small></span></a>
    </div>
    <div class="ringbox">${ring(pct)}<div style="flex:1"><div class="tiny">Progres keseluruhan</div><h3 style="margin:4px 0 10px">${D.levels.levels.filter(L => levelPct(L) >= 100).length} dari 8 level selesai</h3>
      <div class="tiny" style="margin-bottom:6px">Hari belajar 7 hari terakhir</div><div class="days">${days7.map(d => `<span class="${d.on ? 'on' : ''}" title="${d.k}">${d.l}</span>`).join('')}</div>
      ${st.target ? (() => { const left = Math.ceil((new Date(st.target.date + 'T00:00') - new Date(Store.today() + 'T00:00')) / 864e5); return `<a class="tcard" href="#catatan">${ic('target', 18)}<span><b>${esc(st.target.label)}</b><br><span class="tiny">${left >= 0 ? left + ' hari lagi' : 'Tanggal target lewat'} · ${fmtDate(st.target.date)}</span></span></a>`; })() : `<a class="tcard" href="#catatan">${ic('target', 18)}<span>Pasang target belajar<br><span class="tiny">mis. JLPT N4 Juli 2027</span></span></a>`}
    </div></div>
  </section>
  <a class="card imbanner sec" href="#im"><span class="imbadge">${ic('flag', 22)}</span><span><b>Jalur IM Japan — Panduan dari Nol Sampai ke Jepang</b><br><span class="small mute">Info resmi program Kemnaker–IM Japan, roadmap seleksi interaktif, latihan matematika, fisik, bahasa, wawancara, dan cerita alumni.</span></span>${ic('arrow', 20)}</a>
  <section class="sec"><div class="row between"><h2>Roadmap utama</h2><a href="#roadmap" class="small">Lihat semua level →</a></div>
    <div class="strip">${D.levels.levels.map(L => { const s = levelStatus(L), p = levelPct(L); return `<a href="#level-${L.id}" class="${s}"><span class="st ${s} ${nx.level && nx.level.id === L.id ? 'next' : ''}" style="--p:${p}%">${s === 'done' ? ic('check', 18) : L.no}</span><span>${esc(L.title)}</span><span class="tiny">${p}%</span></a>`; }).join('')}</div>
  </section>
  <section class="sec grid g2">
    ${Object.entries(lv5.branches).map(([k, b]) => { const on = S().path === k; const c = b.checklist.filter((_, i) => Store.check('b-' + k, i)).length; return `<a class="card pcard ${on ? 'on' : ''}" href="#${b.page}"><div class="row between"><span class="jp" style="font-size:26px">${esc(b.jp)}</span>${on ? '<span class="chip prog">Jalur pilihanmu</span>' : ''}</div><h3>${esc(b.title)}</h3><p class="small mute">${esc(b.topics.slice(0, 3).join(' · '))}</p>${bar(Math.round(c / b.checklist.length * 100))}<span class="tiny">Checklist jalur ${c}/${b.checklist.length}</span></a>`; }).join('')}
  </section>
  <section class="sec"><div class="row between"><h2>Spesialisasi pekerjaan</h2><a href="#bidang" class="small">Bidang resmi →</a></div><div class="grid g2">
    ${Object.entries(lv6.tracks).map(([k, t]) => { const d = t.modules.filter(id => modState(id) === 'done').length; return `<a class="card pcard ${trackOf() === k ? 'on' : ''}" href="#level-lv6" data-act="track" data-v="${k}" data-nav="1"><div class="row between"><span class="jp" style="font-size:26px">${esc(t.jp)}</span>${ic(k === 'konstruksi' ? 'helmet' : k === 'makanan' ? 'food' : 'gear', 26)}</div><h3>${esc(t.title)}</h3><p class="small mute">${t.modules.slice(0, 4).map(id => (D.mods[id].title.split(': ')[1] || D.mods[id].title).split(' & ')[0].split(' (')[0]).join(' · ')}${t.modules.length > 4 ? ' …' : ''}</p>${bar(Math.round(d / t.modules.length * 100))}<span class="tiny">${d}/${t.modules.length} modul</span></a>`; }).join('')}
  </div></section>
  <section class="sec grid g2" style="align-items:start">
    <div class="card"><h2 class="h20">Sedang dipelajari</h2>${learning.length ? modList(learning) : '<p class="mute small">Belum ada modul yang sedang dibuka. Mulai dari tombol Lanjutkan di atas.</p>'}</div>
    <div class="card"><h2 class="h20">Informasi regulasi terbaru</h2><ul class="news">${D.news.items.slice(0, 5).map(n => { const s = srcMap()[n.source]; return `<li><time>${fmtDate(n.date)}</time><span>${esc(n.title)}${s ? ` · <a href="${escUrl(s.url)}" target="_blank" rel="noopener">${esc(s.org.split(' (')[0].split(' —')[0])}</a>` : ''}</span></li>`; }).join('')}</ul></div>
  </section>
  <section class="sec card"><div class="row between"><h2 class="h20">Sumber informasi resmi</h2><a href="#sumber" class="small">Semua sumber →</a></div><div class="srcgrid">${['isa-ikusei', 'isa-policy', 'jft', 'mhlw-law', 'kp2mi', 'jlpt'].map(id => srcMap()[id]).filter(Boolean).map(s => `<a href="${escUrl(s.url)}" target="_blank" rel="noopener"><b>${esc(s.org.split(' (')[0].split(' —')[0])}</b><span class="tiny">${esc(s.title)}</span></a>`).join('')}</div></section>
  <div id="installBox"></div>${foot()}`;
};

V.roadmap = () => {
  const nx = nextAction();
  return `${head({ jp: '道のり', kana: 'みちのり', romaji: 'michinori', title: 'Roadmap 8 Level', sub: 'Dari nol sampai bekerja di Jepang. Setiap level punya tujuan, modul, checklist, evaluasi, dan syarat lanjut. Level terkunci tetap bisa dibuka untuk dibaca.' })}
  <div class="legend"><span><i style="background:var(--blue);border-color:var(--blue)"></i>Selesai</span><span><i style="border-color:var(--blue)"></i>Sedang dipelajari</span><span><i style="border-color:var(--mute)"></i>Belum dimulai</span><span><i></i>Terkunci</span><span><i style="border-color:var(--red)"></i>Berikutnya</span></div>
  <ol class="lvlist">${D.levels.levels.map(L => {
    const s = levelStatus(L), p = levelPct(L), isN = nx.level && nx.level.id === L.id;
    let extra = '';
    if (L.branches) extra = `<div class="forks">${Object.entries(L.branches).map(([k, b]) => `<span class="fk ${S().path === k ? 'on' : ''}"><span class="jp">${esc(b.jp)}</span> ${esc(b.title.split(' · ')[0])}</span>`).join('')}</div>`;
    if (L.tracks) extra = `<div class="forks">${Object.entries(L.tracks).map(([k, t]) => `<span class="fk ${trackOf() === k ? 'on' : ''}"><span class="jp">${esc(t.jp)}</span> ${esc(t.title)}</span>`).join('')}</div>`;
    return `<li><a class="node ${s === 'lock' ? 'locked' : ''} ${isN ? 'isnext' : ''}" href="#level-${L.id}"><span class="st ${s} ${isN ? 'next' : ''}" style="--p:${p}%">${s === 'done' ? ic('check', 18) : s === 'lock' ? ic('lock', 16) : L.no}</span><span class="nb"><span class="tiny">Level ${L.no}</span><br><span class="nt">${esc(L.title)}</span> <span class="nj jp">${esc(L.jp)}</span><span class="small mute" style="display:block;margin-top:4px">${esc(L.goal)}</span>${extra}<span class="nm">${chipSt(s, p)}<span class="chip">${esc(L.estimate)}</span>${L.starter ? '<span class="chip impl">Paket awal</span>' : ''}${L.premium ? `<span class="chip prem">${Auth.state.entitled ? 'Premium aktif' : ic('lock', 12) + 'Premium'}</span>` : '<span class="chip set">Gratis</span>'}</span>${bar(p)}</span></a></li>`;
  }).join('')}</ol>${foot()}`;
};

V.level = id => {
  const L = level(id); if (!L) return V.notfound();
  const P2 = levelParts(L), s = levelStatus(L), i = D.levels.levels.indexOf(L), prev = D.levels.levels[i - 1], next = D.levels.levels[i + 1];
  const best = Store.evalScore(L.id);
  let choose = '';
  if (L.branches) choose = `<section class="sec"><h2 class="h20">Pilih jalur</h2>${pathPicker()}${S().path ? (() => { const b = L.branches[S().path]; return `<div class="card" style="margin-top:14px"><h3>Materi ${esc(b.title)}</h3><ul class="planned" style="margin-top:10px">${b.topics.map(t => `<li>${esc(t)}</li>`).join('')}</ul><a class="btn pri" style="margin-top:12px" href="#${b.page}">Pelajari: ${esc(b.title)} ${ic('arrow', 16)}</a><p class="tiny" style="margin-top:8px">Halaman jalur berisi aturan resmi beserta sumber dan tanggal pemeriksaan.</p></div>`; })() : ''}</section>`;
  if (L.tracks) choose = `<section class="sec"><h2 class="h20">Pilih spesialisasi</h2>${trackPicker()}<p class="tiny" style="margin-top:8px">Bidang lain (perawatan, pertanian, dll.) belum punya modul spesialisasi.</p></section>`;
  return `${head({ crumb: `<a href="#roadmap">Roadmap</a> / Level ${L.no}`, jp: L.jp, romaji: L.romaji, title: `Level ${L.no} · ${L.title}` })}
  <div class="row" style="margin:12px 0 10px">${chipSt(s, P2.pct)}<span class="chip">Estimasi ${esc(L.estimate)}</span>${L.starter ? '<span class="chip impl">Paket awal — materi terus ditambah</span>' : ''}</div>${bar(P2.pct, 460)}
  ${levelMods(L).some(locked) ? `<div class="card premcard" style="margin-top:14px"><div class="row between"><b>${ic('lock', 16)} Level ini termasuk ${esc(Auth.productName())}</b><a class="btn pri sm" href="#akun">${Auth.state.user ? 'Aktivasi kode' : 'Masuk / Daftar'}</a></div><p class="small mute">Tujuan, checklist, dan daftar modul tetap bisa kamu lihat. Isi modul dan evaluasi terbuka setelah aktivasi.</p></div>` : ''}
  ${s === 'lock' && prev ? `<div class="note" style="margin-top:14px">Selesaikan dulu <a href="#level-${prev.id}">Level ${prev.no} · ${esc(prev.title)}</a>. Kamu tetap boleh membaca level ini.</div>` : ''}
  <div class="grid g2" style="margin-top:18px;align-items:start"><div class="card"><div class="tiny">Tujuan pembelajaran</div><p>${esc(L.goal)}</p></div><div class="card"><div class="tiny">Syarat lanjut ke level berikutnya</div><p>${esc(L.unlock)}</p></div></div>
  ${choose}
  ${P2.mods.length ? `<section class="sec"><h2 class="h20">Modul (${P2.mods.filter(m => modState(m) === 'done').length}/${P2.mods.length})</h2><div class="card">${modList(P2.mods)}</div></section>` : ''}
  ${P2.checks.length ? `<section class="sec"><h2 class="h20">Checklist</h2><div class="card">${checkList(P2.checks)}</div></section>` : ''}
  <section class="sec"><h2 class="h20">Evaluasi level</h2><div class="card row between"><div><p class="small mute">${L.branches ? '6 soal tentang jalur pilihanmu' : '10 soal acak dari semua modul level ini'} · lulus ≥${D.levels.passScore}%</p><p>${best != null ? `Skor terbaik: <b>${esc(best)}%</b> ${best >= D.levels.passScore ? '<span class="chip done">Lulus</span>' : ''}` : 'Belum pernah dicoba.'}</p></div><a class="btn pri" href="#eval-${L.id}" ${P2.need ? 'aria-disabled="true" data-act="needchoice"' : ''}>${ic('pen', 18)}Mulai evaluasi</a></div></section>
  <div class="row" style="margin-top:22px">${prev ? `<a class="btn" href="#level-${prev.id}">← Level ${prev.no}</a>` : ''}${next ? `<a class="btn" href="#level-${next.id}">Level ${next.no} →</a>` : ''}</div>${foot()}`;
};

V.eval = id => {
  const L = level(id); if (!L) return V.notfound();
  if (levelMods(L).some(locked)) return paywall(null, L);
  if ((L.branches && !S().path) || (L.tracks && !trackOf())) return `${head({ crumb: `<a href="#level-${id}">Level ${L.no}</a> / Evaluasi`, jp: '評価', romaji: 'hyōka', title: 'Evaluasi Level ' + L.no })}<div class="note">Pilih ${L.branches ? 'jalur' : 'spesialisasi'} dulu di <a href="#level-${id}">halaman level</a>.</div>`;
  const gen = () => { const p = shuffle(levelPool(L)); return L.branches ? p : p.slice(0, 10); };
  setTimeout(() => Engine.start($('#evq'), gen(), { mode: 'exam', regen: gen, next: '#level-' + id, onDone: sc => { Store.setEval(id, sc); return sc >= D.levels.passScore ? 'Evaluasi level tercatat lulus.' : ''; } }));
  return `${head({ crumb: `<a href="#roadmap">Roadmap</a> / <a href="#level-${id}">Level ${L.no}</a> / Evaluasi`, jp: '評価', kana: 'ひょうか', romaji: 'hyōka', title: `Evaluasi · ${L.title}`, sub: 'Jawab semua soal lalu kumpulkan. Pembahasan muncul setelah dinilai. Soal orisinal NICHIYOUBI, bukan soal resmi.' })}<div id="evq" class="sec"></div>${foot()}`;
};

V.mod = id => {
  const m = D.mods[id]; if (!m) return V.notfound();
  if (m.locked) return paywall(m);
  Store.touchLesson(id);
  const L = level(D.modLevel[id]); const ids = L ? (L.tracks ? L.tracks[m.track || trackOf() || 'konstruksi'].modules : L.modules) : [id];
  const i = ids.indexOf(id), prev = ids[i - 1], next = ids[i + 1], s = Store.lesson(id);
  const kgrid = (rows, cls = '') => `<div class="kgrid ${cls}">${rows.map(c => c ? `<button type="button" data-act="say" data-t="${esc(c[0])}"><b class="jp">${esc(c[0])}</b><small>${esc(c[1])}</small></button>` : '<span></span>').join('')}</div>`;
  const qs = () => modQs(m);
  setTimeout(() => { const b = $('#quiz'); if (b) Engine.start(b, qs(), { regen: qs, next: next ? '#mod-' + next : (L ? '#level-' + L.id : '#belajar'), onDone: sc => { if (sc >= 70) { Store.finishLesson(id, sc); return 'Modul ditandai selesai.'; } return ''; } }); });
  return `${head({ crumb: L ? `<a href="#roadmap">Roadmap</a> / <a href="#level-${L.id}">Level ${L.no} · ${esc(L.title)}</a>` : '', jp: m.jp, kana: m.kana, romaji: m.romaji, title: m.title })}
  <div class="row" style="margin:12px 0 8px"><span class="chip">${esc(m.estimate)}</span><span class="chip ${s && s.status === 'done' ? 'done' : 'prog'}">${s && s.status === 'done' ? 'Selesai' : 'Sedang dipelajari'}</span></div>
  ${m.goal ? `<p class="lead2"><b>Tujuan:</b> ${esc(m.goal)}</p>` : ''}${m.credit ? `<p class="tiny">${esc(m.credit)}</p>` : ''}
  <div class="secs" style="margin-top:14px">${(m.sections || []).map(x => { const t = TAG[x.tag || 'tip']; return `<div class="card"><div class="row between"><h3>${esc(x.h)}</h3><span class="chip ${t[1]}">${t[0]}</span></div><p class="mute jp-mix">${esc(x.p)}</p>${srcLinks(x.src)}</div>`; }).join('')}</div>
  ${m.kanaRows ? `<section class="sec"><h2>Tabel ${esc(m.script)}</h2><p class="tiny" style="margin-bottom:10px">Ketuk huruf untuk mendengarkan (suara sintetis perangkat, bukan rekaman resmi).</p>${kgrid(m.kanaRows.flat())}<h3 style="margin:22px 0 10px">Tenten ゛ & maru ゜</h3>${kgrid(m.kanaExtra.flat())}<h3 style="margin:22px 0 10px">Gabungan (yōon)</h3>${kgrid(m.kanaYoon, 'yo')}</section>` : ''}
  ${m.kanaRows && D.strokes ? strokeSection(m, id) : ''}
  ${m.writing ? `<section class="sec"><h2>Latihan menulis</h2><p class="tiny" style="margin-bottom:8px">Tulis setiap huruf di kertas minimal 5 kali sambil mengucapkannya. Centang baris yang sudah dilatih.</p><div class="card"><div class="tiny" id="wcount">${m.writing.filter((_, k) => Store.check('w-' + id, k)).length} dari ${m.writing.length} baris dilatih</div><ul class="check">${m.writing.map((w, k) => `<li><label><input type="checkbox" data-act="wcheck" data-k="w-${id}" data-i="${k}" data-len="${m.writing.length}" ${Store.check('w-' + id, k) ? 'checked' : ''}><span class="jp" style="font-size:20px;letter-spacing:.12em">${esc(w)}</span></label></li>`).join('')}</ul></div></section>` : ''}
  ${m.items ? `<section class="sec"><div class="row between"><h2>${m.kind === 'kana' ? 'Contoh kata' : 'Kosakata & contoh kalimat'}</h2><span class="row small"><a class="btn sm" href="#fc-${id}">${ic('cards', 16)}Flashcard</a><button class="btn ghost sm" data-act="togfuri">${S().settings.furi ? 'Sembunyikan' : 'Tampilkan'} furigana</button><button class="btn ghost sm" data-act="togromaji">${S().settings.romaji ? 'Sembunyikan' : 'Tampilkan'} romaji</button></span></div><div class="vocab">${m.items.map(it => `<div class="vc"><div><div class="w jp">${it.furi ? furi(it.furi) : esc(it.jp)}</div>${!it.furi && it.kana !== it.jp ? `<div class="jp mute small">${esc(it.kana)}</div>` : ''}</div><button type="button" class="say" data-act="say" data-t="${esc(String(it.kana).split(' / ')[0])}" aria-label="Dengarkan">${ic('sound', 18)}</button><div class="meta"><span class="rmj">Romaji: <b>${esc(it.romaji)}</b> · Cara baca: <b>${esc(it.baca)}</b><br></span>Arti: <b>${esc(it.arti)}</b></div></div>`).join('')}</div></section>` : ''}
  <section class="sec"><h2>Latihan</h2><p class="tiny" style="margin-bottom:12px">Skor ≥70% menandai modul selesai. Soal orisinal NICHIYOUBI.</p><div id="quiz"></div></section>
  <section class="sec"><h2 class="h20">Catatan pribadi</h2><textarea class="inp note-in" data-note="${id}" placeholder="Tulis istilah dari tempat kerjamu, hal yang sulit, atau pertanyaan untuk senpai…">${esc(Store.note(id))}</textarea><p class="tiny">Tersimpan otomatis di perangkat ini.</p></section>
  <div class="row" style="margin-top:24px">${prev ? `<a class="btn" href="#mod-${prev}">← ${esc(D.mods[prev].title)}</a>` : ''}${next ? `<a class="btn" href="#mod-${next}">${esc(D.mods[next].title)} →</a>` : ''}
  ${s && s.status === 'done' ? `<button class="btn ghost" data-act="lessonreset" data-l="${id}">Tandai belum selesai</button>` : `<button class="btn ghost" data-act="lessondone" data-l="${id}">${ic('check', 18)}Tandai selesai tanpa latihan</button>`}</div>${foot()}`;
};

V.belajar = () => {
  const p = S().path;
  return `${head({ jp: '日本語', kana: 'にほんご', romaji: 'nihongo', title: 'Bahasa Jepang', sub: 'Level 2–4 roadmap. Setiap sertifikat punya fungsi berbeda — tidak semuanya wajib untuk setiap jalur.' })}
  <section class="sec"><h2 class="h20">Fungsi sertifikat untuk jalurmu</h2><div class="card"><table class="stack"><thead><tr><th>Sertifikat</th><th>Ikusei Shuro</th><th>Tokutei Ginou</th></tr></thead><tbody>${D.curriculum.levels.filter(c => c.id !== 'L0').map(c => `<tr><td><b>${esc(c.title)}</b></td><td>${esc(c.requiredFor.ikusei)}</td><td>${esc(c.requiredFor.ssw)}</td></tr>`).join('')}</tbody></table>${srcLinks(['kagawa', 'mhlw-shimane', 'jft'])}<p class="tiny" style="margin-top:6px">Ini ringkasan aturan resmi. Isi materi bahasa di bawah adalah rekomendasi belajar NICHIYOUBI.${p ? '' : ' Pilih jalur di Level 5 untuk melihat jalurmu disorot.'}</p></div></section>
  ${['lv2', 'lv3', 'lv4'].map(lid => { const L = level(lid), pc = levelPct(L); return `<section class="sec"><div class="row between"><h2>Level ${L.no} · ${esc(L.title)}</h2><a class="small" href="#level-${lid}">Checklist & evaluasi →</a></div><div class="card"><div class="row" style="margin-bottom:8px">${chipSt(levelStatus(L), pc)}${L.starter ? '<span class="chip impl">Paket awal</span>' : ''}</div>${bar(pc)}${modList(L.modules)}</div></section>`; }).join('')}
  ${foot()}`;
};

function regPage(key) {
  const R = D.regs[key], L = D.regs.statusLabels;
  const [jp, ...rest] = R.title.split(' · ');
  return `${head({ jp, kana: R.reading.split(' · ')[0], romaji: R.reading.split(' · ')[1], title: rest.join(' · '), sub: esc(R.intro) })}
  <div class="note red" style="margin:16px 0">Informasi regulasi — diperiksa ${fmtDate(D.config.lastChecked)}. Bukan nasihat hukum; prioritaskan ketentuan terbaru dari otoritas resmi.</div>
  <div class="row small" style="margin-bottom:18px">${Object.entries(L).map(([k, v]) => `<span class="chip ${k}">${v}</span>`).join('')}</div>
  <div class="grid g2" style="align-items:start">
    <section class="card"><h2 class="h20">Timeline: Indonesia → Jepang</h2><ol class="tl">${R.timeline.map(t => `<li><div class="wh">${esc(t.where)}</div><b>${esc(t.step)}</b><div class="small mute">${esc(t.note)}</div></li>`).join('')}</ol></section>
    <section class="reg">${R.items.map((it, n) => `<details class="card acc" ${n < 2 ? 'open' : ''}><summary><span>${esc(it.title)}</span><span class="chip ${it.status}">${L[it.status]}</span></summary>
      ${it.body ? `<p class="small mute" style="margin-top:8px">${esc(it.body)}</p>` : ''}
      ${it.table ? `<div style="margin-top:10px"><table class="stack"><thead><tr>${it.table[0].map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${it.table.slice(1).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
      ${srcLinks(it.sources)}</details>`).join('')}</section>
  </div>
  <div class="row" style="margin-top:22px"><a class="btn pri" href="#level-lv5">Checklist & evaluasi Level 5</a><a class="btn" href="#${key === 'ikusei' ? 'ssw' : 'ikusei'}">Bandingkan: ${key === 'ikusei' ? 'Tokutei Ginou' : 'Ikusei Shuro'}</a><a class="btn" href="#sumber">Sumber resmi</a></div>${foot()}`;
}
V.ikusei = () => regPage('ikusei');
V.ssw = () => regPage('ssw');

V.bidang = () => {
  const F = D.fields, cur = S().field, L = level('lv6');
  return `${head({ jp: '分野', kana: 'ぶんや', romaji: "bun'ya", title: 'Bidang & Spesialisasi', sub: esc(F.note) })}
  <section class="sec"><h2>Spesialisasi (Level 6)</h2>${trackPicker()}<div class="grid g2" style="margin-top:14px;align-items:start">${Object.entries(L.tracks).map(([k, t]) => `<div class="card"><h3 class="jp">${esc(t.jp)} · ${esc(t.title)}</h3>${modList(t.modules)}</div>`).join('')}</div></section>
  <section class="sec grid g2" style="align-items:start">${['konstruksi', 'manufaktur', 'makanan'].filter(k => F.priority[k]).map(k => { const x = F.priority[k]; return `<div class="card"><div class="row between"><h3 class="jp">${esc(x.title)}</h3><span class="chip ${x.status}">${D.regs.statusLabels[x.status]}</span></div><p class="small mute" style="margin-top:8px">${esc(x.summary)}</p>${srcLinks(x.sources)}</div>`; }).join('')}</section>
  <section class="sec"><h2>19 bidang resmi</h2><p class="tiny" style="margin-bottom:12px">Ketuk untuk memilih bidangmu. Diperiksa ${fmtDate(F.checked)}.</p>
  <div class="fields">${F.fields.map(f => `<button type="button" class="fld ${cur === f.id ? 'on' : ''}" data-act="field" data-v="${f.id}"><span class="jp">${esc(f.jp)}</span><span class="tiny rmj">${esc(f.romaji)}</span><b style="font-weight:500">${esc(f.id_name)}</b><span class="row" style="gap:6px;margin-top:6px">${f.ikusei ? '<span class="chip set">Ikusei + SSW</span>' : '<span class="chip pending">Hanya SSW</span>'}${f.isNew ? '<span class="chip impl">Bidang baru</span>' : ''}${f.priority ? '<span class="chip prog">Ada modul</span>' : ''}</span></button>`).join('')}</div>${srcLinks(F.source)}</section>${foot()}`;
};

let simFilter = 'semua';
V.simulasi = () => {
  const pool = bankPool().filter(q => q.t === 'dialog');
  const groups = { semua: 'Semua', kerja: 'Konstruksi & pabrik', umum: 'Sehari-hari & wawancara' };
  const pick = () => shuffle(pool.filter(q => simFilter === 'semua' || (simFilter === 'kerja' ? D.modLevel[q.mod] === 'lv6' || q.mod === 'n4-instruksi' : D.modLevel[q.mod] !== 'lv6' && q.mod !== 'n4-instruksi'))).slice(0, 8);
  setTimeout(() => Engine.start($('#simq'), pick(), { regen: pick }));
  return `${head({ jp: '職場シミュレーション', kana: 'しょくば シミュレーション', romaji: 'shokuba shimyurēshon', title: 'Simulasi Tempat Kerja', sub: `Latihan memahami percakapan nyata: menerima instruksi, bertanya, melapor kerusakan, kondisi tidak aman, dan wawancara. ${pool.length} percakapan tersedia.` })}
  <div class="row" style="margin:16px 0">${Object.entries(groups).map(([k, v]) => `<button class="btn ${simFilter === k ? 'pri' : ''} sm" data-act="simf" data-v="${k}">${v}</button>`).join('')}</div>
  ${D.catalog.some(c => locked(c.id)) ? `<p class="note" style="margin-bottom:12px">Sebagian besar percakapan kerja ada di materi premium. <a href="#akun">Aktivasi</a> untuk membuka semuanya.</p>` : ''}<p class="tiny">Ketuk "Putar percakapan" untuk mendengar (suara sintetis). Coba jawab sebelum membuka teks.</p><div id="simq" class="sec"></div>${foot()}`;
};

let bankF = { lv: 'all', t: 'all', trk: 'all' };
V.ujian = () => {
  const hist = S().exams, pool = bankPool();
  const cnt = () => pool.filter(bankMatch).length;
  return `${head({ jp: '試験センター', kana: 'しけん センター', romaji: 'shiken sentā', title: 'Exam Center', sub: `Bank latihan berisi ${pool.length} soal orisinal NICHIYOUBI dalam 5 tipe. Bukan soal resmi JLPT/JFT-Basic/ujian keterampilan.` })}
  <section class="sec card"><h2 class="h20">Bank latihan</h2>
    <div class="grid g2" style="gap:10px"><label class="tiny">Level<select class="inp" data-act="bankf" data-k="lv"><option value="all">Semua level</option>${D.levels.levels.filter(L => !L.branches).map(L => `<option value="${L.id}" ${bankF.lv === L.id ? 'selected' : ''}>Level ${L.no} · ${esc(L.title)}</option>`).join('')}</select></label>
    <label class="tiny">Bidang (Level 6)<select class="inp" data-act="bankf" data-k="trk"><option value="all">Semua</option>${Object.entries(level('lv6').tracks).map(([k, t]) => `<option value="${k}" ${bankF.trk === k ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}</select></label>
    <label class="tiny">Tipe soal<select class="inp" data-act="bankf" data-k="t"><option value="all">Semua tipe</option>${Object.entries(Engine.TYPE).map(([k, v]) => `<option value="${k}" ${bankF.t === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
    ${D.catalog.some(c => locked(c.id)) ? `<p class="tiny" style="margin-top:8px">${ic('lock', 12)} Soal dari modul premium belum termasuk. <a href="#akun">Aktivasi</a> untuk menambah ${D.catalog.reduce((a, c) => a + ((c.counts && c.counts.ex) || 0), 0)} soal.</p>` : ''}
    <p class="small mute" style="margin:10px 0">${cnt()} soal cocok dengan filter. Latihan berisi maksimal 10 soal acak dengan pembahasan langsung.</p>
    <div class="row"><button class="btn pri" data-act="bank">${ic('play', 18)}Mulai latihan</button><button class="btn" data-act="sim">${ic('pen', 18)}Simulasi ujian 15 soal · 10 menit</button></div>
    <div id="timerBox"></div><div id="bankq" style="margin-top:16px"></div></section>
  <section class="sec"><h2 class="h20">Riwayat simulasi</h2>${hist.length ? `<table class="stack"><thead><tr><th>Tanggal</th><th>Tes</th><th>Skor</th><th>Durasi</th></tr></thead><tbody>${hist.map(h => `<tr><td>${fmtDate(h.at)}</td><td>${esc(h.name)}</td><td>${esc(h.score)}% (${esc(h.total)} soal)</td><td>${esc(Math.floor(h.secs / 60))}m ${esc(h.secs % 60)}d</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Belum ada riwayat. Mulai simulasi pertamamu.</div>'}</section>${foot()}`;
};
const bankMatch = q => (bankF.lv === 'all' || q.lv === bankF.lv) && (bankF.t === 'all' || q.t === bankF.t) && (bankF.trk === 'all' || q.trk === bankF.trk);
function bankSet(n) { return shuffle(bankPool().filter(bankMatch)).slice(0, n); }

V.kesiapan = () => {
  const R = D.readiness; let tot = 0, done = 0; const gaps = [];
  const auto = a => { if (!a) return null; if (a === 'choice') return !!(S().path && (S().field || trackOf())); if (a === 'exam70') return S().exams.some(e => e.score >= 70); if (a.startsWith('level:')) return levelPct(level(a.slice(6))) >= 100; if (a.startsWith('mod:')) return modState(a.slice(4)) === 'done'; return false; };
  const cats = R.categories.map(c => { let d = 0; const rows = c.items.map((it, i) => { const au = auto(it.auto); const v = au != null ? au : Store.check('r-' + c.id, i); if (v) d++; else gaps.push({ t: it.t, go: it.go, c: c.title }); return `<li><label class="${au != null ? 'auto' : ''}"><input type="checkbox" ${au != null ? 'disabled' : `data-act="check" data-k="r-${c.id}" data-i="${i}"`} ${v ? 'checked' : ''}><span>${esc(it.t)}${au != null ? ' <span class="tiny">· otomatis dari progres</span>' : ''}</span></label></li>`; }); tot += c.items.length; done += d; return { c, d, rows }; });
  const pct = Math.round(done / tot * 100), th = R.thresholds;
  const st = pct >= th.ready ? ['Siap mengikuti proses seleksi', 'done'] : pct >= th.prep ? ['Dalam persiapan', 'prog'] : ['Belum siap', 'pending'];
  const nx = nextAction();
  return `${head({ jp: '就職準備度', kana: 'しゅうしょく じゅんびど', romaji: 'shūshoku junbido', title: 'Career Readiness', sub: 'Ukur kesiapanmu di 7 area. Sebagian item terisi otomatis dari progres belajar, sisanya kamu centang sendiri dengan jujur.' })}
  <section class="hero" style="margin-top:18px"><div class="ringbox">${ring(pct)}<div><div class="tiny">Status kesiapan</div><h2 style="margin:4px 0 8px">${st[0]}</h2><span class="chip ${st[1]}">${done} dari ${tot} item</span><p class="tiny" style="margin-top:10px">${esc(R.note)}</p></div></div>
  <div class="card"><h3>Perbaiki berikutnya</h3>${gaps.length ? `<ul class="gaps">${gaps.slice(0, 5).map(g => `<li><a href="${g.go}">${esc(g.t)}</a><span class="tiny">${esc(g.c)}</span></li>`).join('')}</ul>` : '<p class="mute">Semua item terpenuhi.</p>'}<div class="tiny" style="margin-top:10px">Rekomendasi materi</div><a class="btn pri" style="margin-top:6px" href="${nx.href}">${esc(nx.label)}</a></div></section>
  <div class="grid g2 sec" style="align-items:start">${cats.map(({ c, d, rows }) => `<div class="card"><div class="row between"><h3>${esc(c.title)}</h3><span class="tiny">${d}/${c.items.length}</span></div>${bar(Math.round(d / c.items.length * 100))}<ul class="check">${rows.join('')}</ul></div>`).join('')}</div>${foot()}`;
};

V.catatan = () => {
  const t = S().target || {}; const notes = Object.entries(S().notes).filter(([k]) => k !== '_umum').sort((a, b) => b[1].at.localeCompare(a[1].at));
  const remain = ['lv1', 'lv2', 'lv3', 'lv4'].flatMap(id => levelMods(level(id))).filter(id => modState(id) !== 'done').length;
  let pace = '';
  if (t.date) { const days = Math.ceil((new Date(t.date + 'T00:00') - new Date(Store.today() + 'T00:00')) / 864e5); pace = days > 0 ? `${days} hari lagi menuju target. Masih ${remain} modul bahasa & dasar (Level 1–4) → sekitar ${Math.max(1, Math.ceil(remain / Math.max(1, days / 7)))} modul per minggu.` : 'Tanggal target sudah lewat — perbarui targetmu.'; }
  return `${head({ jp: '目標とメモ', kana: 'もくひょうと メモ', romaji: 'mokuhyō to memo', title: 'Target & Catatan', sub: 'Pasang target belajar dan simpan catatan pribadimu. Semua tersimpan di perangkat ini.' })}
  <section class="sec card"><h2 class="h20">Target belajar</h2><form id="tform" class="grid g3" style="gap:10px;align-items:end">
    <label class="tiny">Target<input class="inp" name="label" maxlength="60" placeholder="mis. Lulus JFT-Basic A2" value="${esc(t.label || '')}" required></label>
    <label class="tiny">Tanggal target<input class="inp" type="date" name="date" value="${esc(t.date || '')}" required></label>
    <label class="tiny">Menit belajar per hari<input class="inp" type="number" name="minutes" min="5" max="600" step="5" value="${esc(t.minutes || 30)}"></label>
    <div class="row"><button class="btn pri" type="submit">Simpan target</button>${t.label ? '<button class="btn ghost" type="button" data-act="cleartarget">Hapus</button>' : ''}</div></form>
    ${t.label ? `<p class="note" style="margin-top:14px"><b>${esc(t.label)}</b> · ${fmtDate(t.date)} · ${esc(t.minutes || 30)} menit/hari. ${esc(pace)}</p>` : ''}</section>
  <section class="sec"><h2 class="h20">Catatan umum</h2><textarea class="inp note-in" data-note="_umum" placeholder="Rencana, jadwal ujian, kontak lembaga resmi yang sudah dicek…">${esc(Store.note('_umum'))}</textarea></section>
  <section class="sec"><h2 class="h20">Catatan per modul</h2>${notes.length ? `<div class="grid g2">${notes.map(([k, v]) => `<a class="card notecard" href="#mod-${esc(k)}"><div class="tiny">${D.mods[k] ? esc(D.mods[k].title) : esc(k)} · ${fmtDate(v.at)}</div><p class="small">${esc(v.text.slice(0, 220))}${v.text.length > 220 ? '…' : ''}</p></a>`).join('')}</div>` : '<div class="empty">Belum ada catatan. Setiap modul punya kolom Catatan pribadi di bagian bawah.</div>'}</section>${foot()}`;
};

V.sumber = () => `${head({ jp: '公式情報源', kana: 'こうしき じょうほうげん', romaji: 'kōshiki jōhōgen', title: 'Sumber Resmi', sub: esc(D.sources.note) })}
  <div class="note" style="margin:18px 0">Label di NICHIYOUBI: <span class="chip set">Aturan resmi</span> ketentuan hukum/kebijakan · <span class="chip guide">Pedoman resmi</span> pedoman/penjelasan instansi · <span class="chip">Rekomendasi belajar</span> saran NICHIYOUBI · <span class="chip pending">BELUM TERVERIFIKASI</span> belum dikonfirmasi ke sumber resmi.</div>
  <div class="grid g2">${D.sources.sources.map(s => `<div class="card"><div class="tiny">${esc(s.org)}</div><h3 style="margin:4px 0 6px">${esc(s.title)}</h3><p class="small mute">${esc(s.use)}</p>${s.url ? `<a href="${escUrl(s.url)}" target="_blank" rel="noopener" class="url">${esc(s.url)}</a>` : '<span class="tiny">Buku resmi — unduh dari situs resmi penerbit.</span>'}<div class="tiny" style="margin-top:8px">${s.checked ? `Halaman diperiksa ${fmtDate(s.checked)}` : 'Beranda resmi — halaman spesifik belum diperiksa'}</div></div>`).join('')}</div>${foot()}`;

V.progres = () => {
  const st = S(), Ld = Object.keys(st.lessons).filter(k => st.lessons[k].status === 'done' && D.mods[k]).length;
  return `${head({ jp: '進捗', kana: 'しんちょく', romaji: 'shinchoku', title: 'Progres & Data', sub: 'Tanpa akun. Progres disimpan di browser perangkat ini; gunakan ekspor/impor untuk pindah perangkat.' })}
  ${Store.available() ? '' : '<div class="note red" style="margin-top:16px">Penyimpanan browser tidak tersedia (mode privat?). Progres hanya bertahan selama halaman terbuka.</div>'}
  <div class="stats" style="margin-top:22px"><div class="stat"><b>${overallPct()}%</b><span class="tiny">Progres keseluruhan</span></div><div class="stat"><b>${Ld}/${Object.keys(D.mods).length}</b><span class="tiny">Modul selesai</span></div><div class="stat"><b>${Object.keys(st.days).length}</b><span class="tiny">Hari belajar</span></div><div class="stat"><b>${st.exams.length}</b><span class="tiny">Simulasi ujian</span></div></div>
  <section class="sec card"><h2 class="h20">Progres per level</h2>${D.levels.levels.map(L => { const p = levelPct(L); return `<a class="lvrow" href="#level-${L.id}"><span>Level ${L.no} · ${esc(L.title)}</span>${bar(p)}<b>${p}%</b></a>`; }).join('')}</section>
  <section class="sec grid g2" style="align-items:start">
    <div class="card"><h2 class="h20">Ekspor progres</h2><p class="small mute">Salin kode dan simpan, atau unduh sebagai file.</p><textarea class="inp" id="expTxt" readonly>${esc(Store.exportText())}</textarea><div class="row" style="margin-top:10px"><button class="btn pri" data-act="copy">Salin kode</button><button class="btn" data-act="download">${ic('download', 16)}Unduh .json</button></div></div>
    <div class="card"><h2 class="h20">Impor progres</h2><p class="small mute">Tempel kode ekspor atau pilih file .json. Progres di perangkat ini akan diganti.</p><textarea class="inp" id="impTxt" placeholder="Tempel kode di sini"></textarea><div class="row" style="margin-top:10px"><button class="btn pri" data-act="import">Impor kode</button><label class="btn">Pilih file<input type="file" accept=".json,application/json" id="impFile" hidden></label></div></div>
  </section>
  <section class="sec card"><h2 class="h20">Pasang di layar utama HP</h2><div id="installBox2"></div><p class="small mute">NICHIYOUBI adalah web app (PWA) — bukan aplikasi Play Store/App Store. Saat dibuka dari hosting sendiri (GitHub/Cloudflare Pages): <b>Android Chrome</b> → menu ⋮ → <i>Instal aplikasi / Tambahkan ke layar utama</i>. <b>iPhone Safari</b> → tombol Bagikan → <i>Tambah ke Layar Utama</i>. Di penampil Claude, fitur ini tidak tersedia.</p></section>
  <section class="sec card"><h2 class="h20">Hapus semua progres</h2><p class="small mute">Tidak bisa dibatalkan. Ekspor dulu jika perlu.</p><button class="btn red" data-act="askreset">Reset progres</button></section>
  <section class="sec card"><h2 class="h20">Kelola materi</h2><p class="small mute">Materi ada di folder <code>data/</code>: <code>levels.json</code> (struktur 8 level), <code>modules/*.json</code> & <code>lessons/level0.json</code> (modul & soal), <code>regulations.json</code>, <code>readiness.json</code>, <code>fields.json</code>, <code>sources.json</code>, <code>news.json</code>. Edit lalu unggah ulang — panduan di README. Admin ber-PIN belum dibuat; jika nanti dibuat, itu bukan sistem keamanan server.</p></section>${foot()}`;
};

/* ---------- premium & akun ---------- */
function paywall(m, Lv) {
  const L = Lv || level(D.modLevel[m.id]); const A = Auth.state;
  const prem = D.levels.levels.filter(x => x.premium);
  const nMods = D.catalog.length, nEx = D.catalog.reduce((a, c) => a + ((c.counts && c.counts.ex) || 0), 0);
  const cta = !A.configured ? `<p class="small mute">Login belum aktif di versi ini. ${A.msg ? esc(A.msg) : ''}</p>`
    : !A.user ? `<a class="btn pri" href="#akun">${ic('user', 18)}Masuk / Daftar</a>`
    : `<a class="btn pri" href="#akun">${ic('lock', 18)}Masukkan kode aktivasi</a>`;
  return `${m ? head({ crumb: L ? `<a href="#roadmap">Roadmap</a> / <a href="#level-${L.id}">Level ${L.no} · ${esc(L.title)}</a>` : '', jp: m.jp, kana: m.kana, romaji: m.romaji, title: m.title }) : head({ crumb: `<a href="#level-${L.id}">Level ${L.no}</a> / Evaluasi`, jp: '評価', romaji: 'hyōka', title: 'Evaluasi · ' + L.title })}
  <div class="card premcard sec"><div class="row" style="gap:12px">${ic('lock', 28)}<div><h2 class="h20" style="margin:0">Materi ${esc(Auth.productName())}</h2><p class="small mute">${m ? `${esc(m.estimate)} · ${(m.counts && m.counts.items) || 0} kosakata/kalimat · ${(m.counts && m.counts.ex) || 0} soal latihan` : 'Evaluasi level ini memakai soal dari modul premium.'}</p></div></div>
  ${m && m.goal ? `<p style="margin-top:12px"><b>Yang kamu pelajari:</b> ${esc(m.goal)}</p>` : ''}
  <div class="tiny" style="margin-top:14px">Premium membuka</div><ul class="planned" style="margin:8px 0 14px">${prem.map(x => `<li>Level ${x.no} · ${esc(x.title)}</li>`).join('')}<li>${nMods} modul · ${nEx} soal tambahan</li><li>Sinkron progres antar perangkat</li></ul>
  <div class="row">${cta}${Auth.buyUrl() ? `<a class="btn" href="${escUrl(Auth.buyUrl())}" target="_blank" rel="noopener">Beli Premium</a>` : ''}</div>
  <p class="tiny" style="margin-top:12px">Level 1, 2, 5, dan modul anti-penipuan tetap gratis tanpa akun.</p></div>${foot()}`;
}
let authTab = 'masuk';
const fmtTime = t => { if (!t) return '—'; const d = new Date(t), p2 = n => String(n).padStart(2, '0'); return `${fmtDate(`${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`)} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
V.akun = () => {
  const A = Auth.state;
  const intro = head({ jp: 'アカウント', kana: 'アカウント', romaji: 'akaunto', title: 'Akun & Premium', sub: 'Akun hanya dibutuhkan untuk materi premium dan sinkron progres antar perangkat. Materi gratis tetap bisa dipakai tanpa akun.' });
  const msg = '<p id="authMsg" class="authmsg" role="status" aria-live="polite"></p>';
  if (!A.configured) return `${intro}<div class="card sec"><h2 class="h20">Login belum aktif di versi ini</h2><p class="small mute">${A.msg ? esc(A.msg) + ' ' : ''}Fitur akun berjalan di website NICHIYOUBI yang di-hosting pemiliknya (mis. GitHub Pages) setelah Supabase dikonfigurasi. Di penampil Claude, login tidak tersedia.</p>${Auth.buyUrl() ? `<a class="btn" href="${escUrl(Auth.buyUrl())}" target="_blank" rel="noopener">Info pembelian</a>` : ''}</div>${foot()}`;
  if (!A.ready) return `${intro}<p class="loading">Memeriksa sesi…</p>`;
  if (A.recovery) return `${intro}<div class="card sec auth"><h2 class="h20">Buat kata sandi baru</h2><form id="fNewpw" class="stackf"><label class="tiny">Kata sandi baru<input class="inp" type="password" name="pw" minlength="8" autocomplete="new-password" required></label><button class="btn pri" type="submit">Simpan kata sandi</button></form>${msg}</div>${foot()}`;
  if (!A.user) {
    const tabs = { masuk: 'Masuk', daftar: 'Daftar', lupa: 'Lupa kata sandi' };
    const form = authTab === 'lupa' ? `<form id="fReset" class="stackf"><label class="tiny">Email<input class="inp" type="email" name="email" autocomplete="email" required></label><button class="btn pri" type="submit">Kirim tautan atur ulang</button></form>`
      : `<form id="${authTab === 'daftar' ? 'fSignup' : 'fLogin'}" class="stackf"><label class="tiny">Email<input class="inp" type="email" name="email" autocomplete="email" required></label><label class="tiny">Kata sandi${authTab === 'daftar' ? ' (min. 8 karakter, huruf + angka)' : ''}<input class="inp" type="password" name="pw" minlength="${authTab === 'daftar' ? 8 : 6}" autocomplete="${authTab === 'daftar' ? 'new-password' : 'current-password'}" required></label><button class="btn pri" type="submit" ${A.busy ? 'disabled' : ''}>${authTab === 'daftar' ? 'Buat akun' : 'Masuk'}</button></form>`;
    return `${intro}<div class="grid g2 sec" style="align-items:start"><div class="card auth"><div class="tabs">${Object.entries(tabs).map(([k, v]) => `<button type="button" class="${authTab === k ? 'on' : ''}" data-act="authtab" data-v="${k}">${v}</button>`).join('')}</div>${form}${msg}${authTab === 'daftar' ? '<p class="tiny">Daftar dengan <b>email yang sama</b> seperti saat membeli di Lynk.id: Premium aktif otomatis. Punya kode aktivasi? Masuk, lalu masukkan kodenya.</p>' : ''}</div>
      <div class="card"><h2 class="h20">Cara mendapatkan Premium</h2><ol class="steps"><li>Beli ${esc(Auth.productName())} di Lynk.id. Ingat <b>email</b> yang kamu isi saat membayar.</li><li>Daftar di halaman ini dengan <b>email yang sama</b>. Premium aktif otomatis, tanpa menunggu kode.</li><li>Punya kode aktivasi (NCY-XXXX-XXXX-XXXX)? Masuk, lalu masukkan kodenya di halaman ini.</li></ol>${Auth.buyUrl() ? `<a class="btn" href="${escUrl(Auth.buyUrl())}" target="_blank" rel="noopener">Beli Premium</a>` : ''}${ADMIN_WA() ? `<a class="btn ghost" href="${escUrl(waAdmin('Halo admin NICHIYOUBI, saya mau bertanya tentang Premium.'))}" target="_blank" rel="noopener">Tanya Admin (WhatsApp)</a>` : ''}<p class="tiny" style="margin-top:10px">Progres yang sudah ada di perangkat ini akan ditawarkan untuk disimpan ke akunmu.</p></div></div>${foot()}`;
  }
  const conflict = A.conflict ? `<div class="card note" style="margin-top:16px"><b>Ada dua versi progres.</b><p class="small">Di akun (cloud): diperbarui ${fmtTime(A.conflict.remoteAt)}. Di perangkat ini: diperbarui ${fmtTime(A.conflict.localAt)}. Pilih yang dipakai — versi lain akan ditimpa.</p><div class="row"><button class="btn pri sm" data-act="resolve" data-v="cloud">Pakai progres di akun</button><button class="btn sm" data-act="resolve" data-v="local">Pakai progres perangkat ini</button></div></div>` : '';
  return `${intro}${conflict}<div class="grid g2 sec" style="align-items:start">
    <div class="card"><div class="tiny">Masuk sebagai</div><h2 class="h20" style="word-break:break-all">${esc(A.user.email)}</h2>
      <p>${A.entitled ? `<span class="chip done">${ic('check', 12)} ${esc(Auth.productName())} aktif</span>` : '<span class="chip">Akun gratis</span>'}</p>
      <p class="small mute" id="syncStatus">${A.conflict ? 'Sinkron dijeda sampai kamu memilih versi progres.' : A.syncErr ? 'Gagal sinkron: ' + esc(A.syncErr) : 'Progres tersinkron: ' + fmtTime(A.syncAt)}</p>
      <div class="row"><button class="btn sm" data-act="syncnow" ${A.conflict ? 'disabled' : ''}>${ic('cloud', 16)}Sinkron sekarang</button><button class="btn ghost sm" data-act="logout">Keluar</button></div></div>
    ${A.entitled ? `<div class="card"><h2 class="h20">Materi premium terbuka</h2><p class="small mute">${D.catalog.length} modul di Level 3, 4, 6, 7, dan 8 sekarang bisa dipelajari.</p><a class="btn pri" href="${nextAction().href}">Lanjutkan belajar</a></div>`
      : `<div class="card auth"><h2 class="h20">Aktivasi Premium</h2><form id="fRedeem" class="stackf"><label class="tiny">Kode aktivasi<input class="inp code" name="code" placeholder="NCY-XXXX-XXXX-XXXX" autocapitalize="characters" autocomplete="off" required></label><button class="btn pri" type="submit">Aktifkan</button></form>${msg}${Auth.buyUrl() ? `<p class="tiny">Belum membeli? <a href="${escUrl(Auth.buyUrl())}" target="_blank" rel="noopener">Beli di sini</a>. Setelah membayar dengan email ini, muat ulang halaman: Premium aktif otomatis.</p>` : ''}${ADMIN_WA() ? `<p class="tiny">Sudah membeli tapi belum aktif (misalnya memakai email lain saat membayar)? <a href="${escUrl(waAdmin('Halo admin NICHIYOUBI, saya sudah membeli Premium tapi belum aktif. Email akun saya: ' + A.user.email))}" target="_blank" rel="noopener">Hubungi admin lewat WhatsApp</a>.</p>` : ''}</div>`}
  </div>${A.entitled ? msg : ''}${foot()}`;
};

/* ---------- donasi ---------- */
const DON = () => (window.NCY_CONFIG && window.NCY_CONFIG.donate) || {};
const donateOn = () => { const d = DON(); return !!((d.links || []).some(l => l && l.url) || d.qris); };
function donateStrip() {
  if (!donateOn() || (location.hash || '').slice(1) === 'donasi') return '';
  return `<aside class="donstrip"><span>${ic('heart', 18)}</span><div><b>Dukung NICHIYOUBI</b><span class="tiny">Donasi seikhlasnya membantu pengembangan materi baru.</span></div><a class="btn sm" href="#donasi">Donasi</a></aside>`;
}
V.donasi = () => {
  const d = DON(), links = (d.links || []).filter(l => l && l.url);
  const intro = head({ jp: '応援', kana: 'おうえん', romaji: 'ōen', title: 'Donasi Seikhlasnya', sub: esc(d.message || '') });
  if (!donateOn()) return `${intro}<div class="empty sec">Donasi belum dibuka saat ini.</div>${foot()}`;
  return `${intro}<div class="grid g2 sec" style="align-items:start">
    <div class="card doncard"><div class="row" style="gap:10px">${ic('heart', 26)}<h2 class="h20" style="margin:0">Pilih cara mendukung</h2></div>
      <div class="donbtns">${links.map(l => `<a class="btn pri" href="${escUrl(l.url)}" target="_blank" rel="noopener">${esc(l.label || 'Donasi')} ${ic('arrow', 16)}</a>`).join('')}</div>
      ${d.qris ? `<figure class="qris"><img src="${esc(d.qris)}" alt="Kode QRIS donasi NICHIYOUBI" loading="lazy"><figcaption class="tiny">Pindai dengan aplikasi bank atau e-wallet. Periksa nama penerima sebelum membayar.</figcaption></figure>` : ''}
    </div>
    <div class="card"><h2 class="h20">Perlu diketahui</h2><ul class="plain">
      <li>Donasi bersifat sukarela, berapa pun nominalnya.</li>
      <li>Donasi <b>tidak</b> membuka materi premium dan tidak memengaruhi lowongan, seleksi, atau keberangkatan apa pun.</li>
      <li>Untuk materi premium, gunakan kode aktivasi di menu <a href="#akun">Akun & Premium</a>.</li>
      <li>Kirim hanya lewat tautan resmi di halaman ini. NICHIYOUBI tidak pernah meminta donasi lewat pesan pribadi.</li></ul>
      <p class="small" style="margin-top:10px">Terima kasih — どうもありがとうございます。</p></div>
  </div>${foot()}`;
};

/* ---------- Japan Career: lowongan Tokutei Ginou (diisi pemilik di data/jobs.json) ---------- */
const VISA = { SSW1: 'Tokutei Ginou 1', SSW2: 'Tokutei Ginou 2', Ikusei: 'Ikusei Shuro' };
const jobOpen = j => j.status !== 'closed' && !(j.deadline && j.deadline < Store.today());
const fieldName = id => { const f = D.fields.fields.find(x => x.id === id); return f ? `${f.id_name} · ${f.jp}` : (id || '—'); };
let jobF = { q: '', field: 'all', visa: 'all', open: true };
function jobCard(j) {
  const op = jobOpen(j);
  return `<a class="card jobcard ${op ? '' : 'closed'}" href="#job-${esc(j.id)}"><div class="row between"><span class="chip ${op ? 'done' : ''}">${op ? 'Dibuka' : 'Ditutup'}</span>${j.verified ? `<span class="chip set">${ic('shield', 12)} Lembaga dicek ${fmtDate(j.verified)}</span>` : '<span class="chip pending">BELUM TERVERIFIKASI</span>'}</div>
    <h3 style="margin-top:8px">${esc(j.title)}${j.titleJp ? ` <span class="jp mute" style="font-weight:400">${esc(j.titleJp)}</span>` : ''}</h3>
    <div class="jobmeta small"><span>${ic('brief', 14)}${esc(fieldName(j.field))}</span><span>${ic('badge', 14)}${esc(VISA[j.visa] || j.visa || '—')}</span><span>${ic('pin', 14)}${esc(j.location || '—')}</span></div>
    ${j.salary ? `<p class="small" style="margin-top:6px"><b>Gaji:</b> ${esc(j.salary)}</p>` : ''}<p class="tiny">${j.deadline ? 'Batas ' + fmtDate(j.deadline) : 'Tanpa batas tanggal'}${j.agency && j.agency.name ? ' · ' + esc(j.agency.name) : ''}</p></a>`;
}
V.karier = () => {
  const all = (D.jobs.jobs || []).slice().sort((a, b) => String(b.posted || '').localeCompare(String(a.posted || '')));
  const q = jobF.q.trim().toLowerCase();
  const list = all.filter(j => (!jobF.open || jobOpen(j)) && (jobF.field === 'all' || j.field === jobF.field) && (jobF.visa === 'all' || j.visa === jobF.visa) && (!q || [j.title, j.titleJp, j.location, j.category, j.agency && j.agency.name].join(' ').toLowerCase().includes(q)));
  const fieldsUsed = [...new Set(all.map(j => j.field).filter(Boolean))];
  return `${head({ jp: '日本で働く仕事', kana: 'にほんで はたらく しごと', romaji: 'nihon de hataraku shigoto', title: 'Japan Career · Lowongan Tokutei Ginou', sub: `Informasi lowongan dari lembaga penempatan. Diperbarui ${fmtDate(D.jobs.updated)}.` })}
  <div class="note red" style="margin:16px 0"><b>NICHIYOUBI bukan agen penyalur kerja</b> dan tidak memungut biaya apa pun untuk lowongan. Lamaran diproses langsung oleh lembaga yang tercantum. Sebelum mendaftar atau membayar, cek izin lembaganya di <a href="https://siskop2mi.bp2mi.go.id/" target="_blank" rel="noopener">SISKOP2MI</a>/<a href="https://www.kp2mi.go.id/" target="_blank" rel="noopener">KP2MI</a>, dan jangan pernah transfer ke rekening pribadi.</div>
  ${all.length ? `<div class="card jobfilter"><label class="tiny">Cari<input class="inp" type="search" data-act="jobq" value="${esc(jobF.q)}" placeholder="Judul, lokasi, lembaga…"></label>
    <label class="tiny">Bidang<select class="inp" data-act="jobf" data-k="field"><option value="all">Semua bidang</option>${fieldsUsed.map(f => `<option value="${esc(f)}" ${jobF.field === f ? 'selected' : ''}>${esc(fieldName(f))}</option>`).join('')}</select></label>
    <label class="tiny">Jalur<select class="inp" data-act="jobf" data-k="visa"><option value="all">Semua jalur</option>${Object.entries(VISA).map(([k, v]) => `<option value="${k}" ${jobF.visa === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <label class="chk"><input type="checkbox" data-act="jobopen" ${jobF.open ? 'checked' : ''}> Hanya yang masih dibuka</label></div>
    <p class="tiny" style="margin:12px 0">${list.length} dari ${all.length} lowongan</p>
    ${list.length ? `<div class="grid g2">${list.map(jobCard).join('')}</div>` : '<div class="empty">Tidak ada lowongan yang cocok dengan filter.</div>'}`
  : `<div class="empty sec">${ic('brief', 28)}<h3 style="margin:8px 0 4px">Belum ada lowongan saat ini</h3><p class="small">Sambil menunggu, siapkan dirimu: cek <a href="#kesiapan">Career Readiness</a> dan lanjutkan <a href="#roadmap">roadmap belajar</a>.</p></div>`}
  <section class="sec card"><h2 class="h20">Siapkan sebelum melamar</h2><ul class="plain"><li>Sertifikat bahasa setara A2 (JLPT N4 atau JFT-Basic) untuk SSW 1</li><li>Ujian keterampilan bidang yang sesuai</li><li>Paspor, ijazah, rirekisho — lihat <a href="#level-lv7">Level 7</a></li><li>Cara mengenali penipuan — modul <a href="#mod-s-legal">Cek Legalitas Lembaga</a></li></ul>${srcLinks(['mhlw-shimane', 'kp2mi', 'siskop2mi'])}</section>${foot()}`;
};
V.job = id => {
  const j = (D.jobs.jobs || []).find(x => String(x.id) === id); if (!j) return V.notfound();
  const op = jobOpen(j), r = j.requirements || {}, ag = j.agency || {}, ap = j.apply || {};
  const req = [['Bahasa', r.language], ['Ujian keterampilan', r.skillTest], ['Pengalaman', r.experience], ['Lainnya', r.other]].filter(x => x[1]);
  return `${head({ crumb: '<a href="#karier">Japan Career</a> / Lowongan', jp: j.titleJp || '求人', romaji: '', title: j.title })}
  <div class="row" style="margin:12px 0 16px"><span class="chip ${op ? 'done' : ''}">${op ? 'Dibuka' : 'Ditutup'}</span>${j.verified ? `<span class="chip set">${ic('shield', 12)} Izin lembaga dicek ${fmtDate(j.verified)}</span>` : '<span class="chip pending">BELUM TERVERIFIKASI</span>'}<span class="chip">${esc(VISA[j.visa] || j.visa || '—')}</span></div>
  <div class="grid g2" style="align-items:start">
    <div class="card"><h2 class="h20">Ringkasan</h2><table class="stack"><tbody>
      ${[['Bidang', fieldName(j.field)], ['Kategori kerja', j.category], ['Lokasi', j.location], ['Gaji', j.salary], ['Kuota', j.quota], ['Diumumkan', j.posted && fmtDate(j.posted)], ['Batas lamaran', j.deadline && fmtDate(j.deadline)], ['Perusahaan', j.employer]].filter(x => x[1]).map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join('')}
    </tbody></table>${j.benefits && j.benefits.length ? `<h3 style="margin:14px 0 6px">Fasilitas</h3><ul class="plain">${j.benefits.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}</div>
    <div class="card"><h2 class="h20">Persyaratan</h2>${req.length ? `<ul class="plain">${req.map(([k, v]) => `<li><b>${k}:</b> ${esc(v)}</li>`).join('')}</ul>` : '<p class="mute small">Lihat pengumuman asli.</p>'}
      <p class="small" style="margin-top:10px">Cek kesiapanmu di <a href="#kesiapan">Career Readiness</a>. Skor di sana bukan jaminan lolos seleksi.</p></div>
  </div>
  <section class="sec card"><h2 class="h20">Lembaga & cara melamar</h2>
    <p><b>${esc(ag.name || 'Lembaga belum dicantumkan')}</b>${ag.type ? ` · ${esc(ag.type)}` : ''}${ag.license ? `<br><span class="small">Izin: ${esc(ag.license)}</span>` : ''}</p>
    ${!j.verified ? '<p class="note red small">Izin lembaga untuk lowongan ini belum dicek oleh NICHIYOUBI. Cek sendiri di SISKOP2MI/KP2MI sebelum mendaftar.</p>' : ''}
    ${ap.note ? `<p class="small">${esc(ap.note)}</p>` : ''}
    <div class="row" style="margin-top:10px">${op && ap.url ? `<a class="btn pri" href="${escUrl(ap.url)}" target="_blank" rel="noopener">Lamar di situs lembaga ${ic('arrow', 16)}</a>` : ''}${op && ap.wa ? `<a class="btn" href="${escUrl(ap.wa)}" target="_blank" rel="noopener">Hubungi via WhatsApp</a>` : ''}${ag.verifyUrl ? `<a class="btn ghost" href="${escUrl(ag.verifyUrl)}" target="_blank" rel="noopener">${ic('shield', 16)}Cek izin lembaga</a>` : ''}${j.source ? `<a class="btn ghost" href="${escUrl(j.source)}" target="_blank" rel="noopener">Pengumuman asli</a>` : ''}<button class="btn ghost" data-act="copyjob">Salin tautan lowongan</button></div>
    ${!op ? '<p class="tiny" style="margin-top:8px">Lowongan ini sudah ditutup.</p>' : ''}</section>
  <div class="note" style="margin-top:16px">Jangan membayar apa pun sebelum ada kontrak tertulis dan kuitansi resmi dari lembaga berizin. NICHIYOUBI tidak memungut biaya dan tidak menerima lamaran.</div>${foot()}`;
};

V.notfound = () => `<div class="empty"><h2>Halaman tidak ditemukan</h2><p><a href="#home">Kembali ke beranda</a></p></div>`;

/* ---------- router ---------- */
let deferredPrompt = null;
function installUI() {
  ['#installBox', '#installBox2'].forEach(sel => { const b = $(sel); if (b) b.innerHTML = deferredPrompt ? `<div class="card row between" style="margin-top:${sel === '#installBox' ? 36 : 0}px"><span>Pasang NICHIYOUBI di layar utama untuk akses cepat dan mode offline.</span><button class="btn pri" data-act="install">${ic('download', 16)}Pasang aplikasi</button></div>` : ''; });
}
function applySettings() { document.body.classList.toggle('nofuri', !S().settings.furi); document.body.classList.toggle('noromaji', !S().settings.romaji); }
function render() {
  let h = location.hash.slice(1) || 'home';
  if (h.startsWith('lesson-')) { location.replace('#mod-' + h.slice(7)); return; }
  if (h.startsWith('node-')) { location.replace('#roadmap'); return; }
  if (h === 'persiapan') { location.replace('#level-lv7'); return; }
  Engine.stop(); svClear(); $('#sv')?.remove();
  let html;
  if ((h === 'im' || h.startsWith('im-')) && window.IM) html = IM.route(h) || V.notfound();
  else if (h.startsWith('mod-')) html = V.mod(h.slice(4));
  else if (h.startsWith('level-')) html = V.level(h.slice(6));
  else if (h.startsWith('eval-')) html = V.eval(h.slice(5));
  else if (h.startsWith('job-')) html = V.job(decodeURIComponent(h.slice(4)));
  else if (h.startsWith('fc-')) html = V.fc(h.slice(3));
  else html = (Object.prototype.hasOwnProperty.call(V, h) ? V[h] : V.notfound)();
  $('#view').innerHTML = html;
  drawNav(h); applySettings(); installUI();
  $('#side').classList.remove('open');
}
function rerender() { const y = scrollY; render(); scrollTo(0, y); }
/* dipakai imjapan.js */
window.UI = { head, foot, bar, chipSt, ring, rerender };
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });

/* ---------- aksi ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-imact]');
  if (!b) { if ($('#side').classList.contains('open') && !e.target.closest('#side')) $('#side').classList.remove('open'); return; }
  if (Engine.handle(b)) return;
  if (window.IM && b.dataset.imact) { IM.click(b); return; }
  const a = b.dataset.act;
  if (a === 'menu') { $('#side').classList.toggle('open'); }
  else if (a === 'path') { Store.set('path', b.dataset.v); toast(b.dataset.v === 'ssw' ? 'Jalur Tokutei Ginou dipilih' : 'Jalur Ikusei Shuro dipilih'); rerender(); }
  else if (a === 'track') { Store.set('track', b.dataset.v); if (b.dataset.nav) return; toast('Spesialisasi disimpan'); rerender(); }
  else if (a === 'field') { Store.set('field', b.dataset.v); if (['konstruksi', 'manufaktur'].includes(b.dataset.v) && !S().track) Store.set('track', b.dataset.v); toast('Bidang disimpan'); rerender(); }
  else if (a === 'needchoice') { e.preventDefault(); toast('Pilih dulu jalur/spesialisasi di halaman ini'); }
  else if (a === 'say') say(b.dataset.t);
  else if (a === 'togfuri') { Store.setting('furi', !S().settings.furi); rerender(); }
  else if (a === 'togromaji') { Store.setting('romaji', !S().settings.romaji); rerender(); }
  else if (a === 'lessondone') { Store.finishLesson(b.dataset.l, null); toast('Modul ditandai selesai'); rerender(); }
  else if (a === 'lessonreset') { Store.resetLesson(b.dataset.l); toast('Status modul direset'); rerender(); }
  else if (a === 'simf') { simFilter = b.dataset.v; rerender(); }
  else if (a === 'bank') { Engine.start($('#bankq'), bankSet(10), { regen: () => bankSet(10) }); $('#timerBox').innerHTML = ''; }
  else if (a === 'sim') {
    const name = 'Simulasi ' + (bankF.trk !== 'all' ? level('lv6').tracks[bankF.trk].title : bankF.lv === 'all' ? 'semua level' : 'Level ' + level(bankF.lv).no);
    $('#timerBox').innerHTML = `<div class="row between" style="margin-top:14px"><b>${esc(name)}</b><span class="timer" id="timer">10:00</span></div>`;
    Engine.start($('#bankq'), bankSet(15), { mode: 'exam', limit: 600, regen: () => bankSet(15), onDone: (sc, pass, secs) => { Store.addExam({ at: new Date().toISOString(), name, score: sc, total: 15, secs }); return 'Tersimpan di riwayat.'; } });
    $('#bankq').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  else if (a === 'stroke') svOpen(b.dataset.ch, b.dataset.s, b.dataset.m);
  else if (a === 'svclose') { svClear(); $('#sv')?.remove(); }
  else if (a === 'svplay') svPlay();
  else if (a === 'svstep') { const n = document.querySelectorAll('#sv .spaths path').length; svShow(Math.min(n, Math.max(0, SV.k + +b.dataset.v))); }
  else if (a === 'svch') { SV.i = (SV.i + +b.dataset.v + SV.list.length) % SV.list.length; svDraw(); svPlay(); }
  else if (a === 'svtrace') { SV.trace = !SV.trace; svDraw(); svShow(SV.trace ? 0 : D.strokes[SV.script][SV.list[SV.i][0]].p.length); }
  else if (a === 'svwipe') { const cv = $('#svcv'); if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); }
  else if (a === 'fcflip') { FC.flip = !FC.flip; fcRedraw(); }
  else if (a === 'fcmark') { Store.toggleCheck('fc-' + FC.id, FC.order[FC.i], b.dataset.v === '1'); FC.i++; FC.flip = false; fcRedraw(); }
  else if (a === 'fcagain') { fcStart(FC.id, b.dataset.v === '1'); fcRedraw(); }
  else if (a === 'fcrev') { FC.rev = !FC.rev; FC.flip = false; rerender(); }
  else if (a === 'fcreset') { const m = D.mods[FC.id]; m.items.forEach((_, i) => Store.toggleCheck('fc-' + FC.id, i, false)); fcStart(FC.id, false); toast('Hafalan direset'); fcRedraw(); }
  else if (a === 'copyjob') { const u = location.href; try { navigator.clipboard.writeText(u).then(() => toast('Tautan disalin'), () => toast(u)); } catch (_) { toast(u); } }
  else if (a === 'authtab') { authTab = b.dataset.v; rerender(); }
  else if (a === 'logout') authDo(Auth.signOut());
  else if (a === 'syncnow') authDo(Auth.syncNow());
  else if (a === 'resolve') { Auth.resolve(b.dataset.v === 'cloud'); toast('Progres dipilih'); rerender(); }
  else if (a === 'cleartarget') { Store.set('target', null); toast('Target dihapus'); rerender(); }
  else if (a === 'install' && deferredPrompt) { deferredPrompt.prompt(); deferredPrompt.userChoice.finally(() => { deferredPrompt = null; installUI(); }); }
  else if (a === 'copy') { const t = $('#expTxt'); try { navigator.clipboard.writeText(t.value).then(() => toast('Kode disalin'), () => { t.select(); toast('Pilih semua lalu salin manual'); }); } catch (_) { t.select(); toast('Pilih semua lalu salin manual'); } }
  else if (a === 'download') { try { const u = URL.createObjectURL(new Blob([Store.exportText()], { type: 'application/json' })); const l = document.createElement('a'); l.href = u; l.download = 'nichiyoubi-progres.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); toast('Jika unduhan tidak muncul, gunakan Salin kode'); } catch (_) { toast('Unduhan tidak didukung di sini — gunakan Salin kode'); } }
  else if (a === 'import') { try { Store.importText($('#impTxt').value); toast('Progres berhasil diimpor'); rerender(); } catch (err) { toast('Kode tidak valid: ' + err.message); } }
  else if (a === 'askreset') { const o = document.createElement('div'); o.className = 'overlay'; o.innerHTML = `<div class="card"><h3>Hapus semua progres?</h3><p class="small mute">Modul, checklist, evaluasi, catatan, target, dan riwayat di perangkat ini akan hilang.</p><div class="row" style="margin-top:12px"><button class="btn red" data-act="doreset">Ya, hapus</button><button class="btn" data-act="closeov">Batal</button></div></div>`; document.body.appendChild(o); }
  else if (a === 'doreset') { Store.reset(); document.querySelector('.overlay')?.remove(); toast('Progres direset'); rerender(); }
  else if (a === 'closeov') document.querySelector('.overlay')?.remove();
});
document.addEventListener('change', e => {
  const t = e.target, a = t.dataset.act;
  if (window.IM && t.dataset.imact && IM.change(t)) return;
  if (a === 'check') { Store.toggleCheck(t.dataset.k, +t.dataset.i, t.checked); rerender(); }
  else if (a === 'wcheck') { Store.toggleCheck(t.dataset.k, +t.dataset.i, t.checked); const c = $('#wcount'), n = +t.dataset.len; if (c) { let k = 0; for (let i = 0; i < n; i++) if (Store.check(t.dataset.k, i)) k++; c.textContent = `${k} dari ${n} baris dilatih`; } }
  else if (a === 'fieldsel') { Store.set('field', t.value || null); toast(t.value ? 'Bidang disimpan' : 'Bidang dikosongkan'); }
  else if (a === 'bankf') { bankF[t.dataset.k] = t.value; rerender(); }
  else if (a === 'jobf') { jobF[t.dataset.k] = t.value; rerender(); }
  else if (a === 'jobopen') { jobF.open = t.checked; rerender(); }
  else if (t.id === 'impFile' && t.files[0]) { t.files[0].text().then(txt => { try { Store.importText(txt); toast('Progres berhasil diimpor'); rerender(); } catch (err) { toast('File tidak valid'); } }); }
});
let noteT;
document.addEventListener('input', e => { const t = e.target; if (window.IM && IM.input(t)) return; if (t.dataset.act === 'jobq') { jobF.q = t.value; clearTimeout(noteT); noteT = setTimeout(() => { rerender(); const i = document.querySelector('[data-act=jobq]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 350); return; } if (t.dataset.note != null) { clearTimeout(noteT); noteT = setTimeout(() => { Store.setNote(t.dataset.note, t.value); toast('Catatan tersimpan'); }, 700); } });
async function authDo(p) { const r = await p; const el = $('#authMsg'); const t = r.error || r.data || ''; if (el) { el.textContent = t; el.className = 'authmsg ' + (r.error ? 'err' : 'ok'); } toast(t); return r; }
document.addEventListener('submit', e => {
  if (window.IM && IM.submit(e)) return;
  const id = e.target.id; const f = new FormData(e.target);
  if (['fLogin', 'fSignup', 'fReset', 'fNewpw', 'fRedeem'].includes(id)) {
    e.preventDefault();
    const em = String(f.get('email') || '').trim(), pw = String(f.get('pw') || '');
    if (id === 'fLogin') authDo(Auth.signIn(em, pw));
    if (id === 'fSignup') authDo(Auth.signUp(em, pw));
    if (id === 'fReset') authDo(Auth.resetPassword(em));
    if (id === 'fNewpw') authDo(Auth.updatePassword(pw)).then(r => { if (!r.error) rerender(); });
    if (id === 'fRedeem') authDo(Auth.redeem(String(f.get('code') || '')));
    return;
  }
  if (id !== 'tform') return; e.preventDefault();
  Store.set('target', { label: String(f.get('label')).trim(), date: f.get('date'), minutes: +f.get('minutes') || 30 }); toast('Target disimpan'); rerender();
});
addEventListener('keydown', e => { if ($('#fcbox') && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { if (e.key === ' ') { e.preventDefault(); FC.flip = !FC.flip; fcRedraw(); return; } if (FC.i < FC.order.length && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { Store.toggleCheck('fc-' + FC.id, FC.order[FC.i], e.key === 'ArrowRight'); FC.i++; FC.flip = false; fcRedraw(); return; } } if (e.key === 'Escape') { svClear(); $('#side').classList.remove('open'); document.querySelector('.overlay')?.remove(); } if ($('#sv') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { const n = document.querySelectorAll('#sv .spaths path').length; svShow(Math.min(n, Math.max(0, SV.k + (e.key === 'ArrowRight' ? 1 : -1)))); } });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; installUI(); });

/* ---------- boot ---------- */
(async () => {
  try {
    await N.load();
    D.curriculum = await (await fetch('data/curriculum.json', { cache: 'no-cache' })).json();
    let sig = '';
    Auth.onChange(A => {
      const k = [A.ready, A.user && A.user.id, A.entitled, A.premiumLoaded, !!A.conflict, A.recovery, A.msg].join('|');
      if (k !== sig) { sig = k; const typing = document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName) && !document.activeElement.closest('.auth'); if (!typing) rerender(); }
      else { const el = $('#syncStatus'); if (el && !A.conflict) el.textContent = A.syncErr ? 'Gagal sinkron: ' + A.syncErr : 'Progres tersinkron: ' + fmtTime(A.syncAt); }
    });
    if (window.IM) IM.init();
    Auth.init();
    render();
  } catch (err) {
    $('#view').innerHTML = `<div class="card"><h2>Materi gagal dimuat</h2><p class="mute">${esc(err.message)}</p><p class="small">Jika kamu membuka <code>index.html</code> langsung dari komputer, browser memblokir pembacaan file JSON. Jalankan <code>python -m http.server</code> di folder proyek lalu buka <code>http://localhost:8000</code>. Di GitHub Pages / Cloudflare Pages ini berjalan otomatis.</p></div>`;
  }
  try { if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window.self) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (_) { }
})();
}
