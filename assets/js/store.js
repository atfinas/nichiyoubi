/* NICHIYOUBI — penyimpanan progres lokal (LocalStorage) + ekspor/impor.
   Data hanya tersimpan di browser perangkat ini. Tidak ada akun, tidak ada server. */
window.Store = (function () {
  const KEY = 'nichiyoubi.progress.v1';
  const blank = () => ({
    v: 2, path: null, field: null, track: null,
    lessons: {},          // status modul: { id: { status: 'prog'|'done', score, at } }
    checks: {},           // checklist: { key: { index: true } }
    evals: {},            // skor evaluasi terbaik per level: { lv1: 80 }
    exams: [],            // riwayat simulasi
    notes: {},            // catatan pribadi: { moduleId|'_umum': { text, at } }
    target: null,         // { label, date: 'YYYY-MM-DD', minutes }
    days: {},             // hari belajar: { 'YYYY-MM-DD': true }
    settings: { furi: true, romaji: true },
    last: null,           // modul terakhir dibuka
    createdAt: new Date().toISOString(), updatedAt: null
  });
  let mem = blank(), ok = true, hook = null;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const o = JSON.parse(raw); mem = Object.assign(blank(), o); mem.settings = Object.assign(blank().settings, o.settings || {}); mem.v = 2; }
  } catch (e) { ok = false; }
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  function save() { mem.updatedAt = new Date().toISOString(); try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { ok = false; } if (hook) try { hook(); } catch (e) { } }
  function studied() { if (!mem.days[today()]) { mem.days[today()] = true; } }
  return {
    get: () => mem, available: () => ok, today,
    set(k, v) { mem[k] = v; save(); },
    setting(k, v) { mem.settings[k] = v; save(); },
    lesson(id) { return mem.lessons[id] || null; },
    touchLesson(id) { mem.last = id; studied(); if (!mem.lessons[id]) mem.lessons[id] = { status: 'prog', at: Date.now() }; save(); },
    finishLesson(id, score) { const p = mem.lessons[id]; const best = p && p.score != null && score != null ? Math.max(p.score, score) : (score ?? (p && p.score) ?? null); mem.lessons[id] = { status: 'done', score: best, at: Date.now() }; studied(); save(); },
    resetLesson(id) { delete mem.lessons[id]; save(); },
    check(key, i) { return !!(mem.checks[key] && mem.checks[key][i]); },
    toggleCheck(key, i, val) { (mem.checks[key] = mem.checks[key] || {})[i] = val; save(); },
    evalScore(id) { return mem.evals[id] ?? null; },
    setEval(id, s) { mem.evals[id] = Math.max(mem.evals[id] ?? 0, s); studied(); save(); },
    addExam(r) { mem.exams.unshift(r); mem.exams = mem.exams.slice(0, 50); studied(); save(); },
    note(id) { return (mem.notes[id] && mem.notes[id].text) || ''; },
    setNote(id, text) { if (text.trim()) mem.notes[id] = { text, at: new Date().toISOString() }; else delete mem.notes[id]; save(); },
    markStudy() { studied(); save(); },
    exportText() { return JSON.stringify({ app: 'NICHIYOUBI', exportedAt: new Date().toISOString(), data: mem }, null, 1); },
    importText(txt) {
      const o = JSON.parse(txt);
      const d = o && o.app === 'NICHIYOUBI' ? o.data : o;
      if (!d || typeof d !== 'object' || typeof d.lessons !== 'object') throw new Error('Format tidak dikenal');
      mem = Object.assign(blank(), d); mem.settings = Object.assign(blank().settings, d.settings || {}); save();
    },
    replace(d) { if (!d || typeof d !== 'object') return; mem = Object.assign(blank(), d); mem.settings = Object.assign(blank().settings, d.settings || {}); save(); },
    onSave(fn) { hook = fn; },
    reset() { mem = blank(); save(); }
  };
})();
