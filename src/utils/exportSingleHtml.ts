import { MISSIONS, MOTIVATION_MESSAGES, PASSAGES, QUESTIONS } from '../data/questions';

function safeJsonEmbed(data: unknown): string {
  return JSON.stringify(data).replace(/<\//g, '<\\/');
}

export function buildStandaloneHtmlString(): string {
  const passagesJson = safeJsonEmbed(PASSAGES);
  const questionsJson = safeJsonEmbed(QUESTIONS);
  const missionsJson = safeJsonEmbed(MISSIONS);
  const motivationJson = safeJsonEmbed(MOTIVATION_MESSAGES);

  return `<!DOCTYPE html>
<html lang="id" class="scroll-smooth">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ASAS Bahasa Inggris Kelas 9 — Media Pembelajaran Interaktif</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600;700&family=Outfit:wght@500;600;700;800&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            display: ['Outfit', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
            sans: ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
            mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
          },
        },
      },
    };
  </script>
  <style>
    :root { color-scheme: light; }
    html.dark { color-scheme: dark; }
    body { font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; -webkit-font-smoothing: antialiased; }
    .tabular-nums { font-variant-numeric: tabular-nums; }
    .text-balance { text-wrap: balance; }
    .reading-scroll::-webkit-scrollbar { width: 6px; }
    .reading-scroll::-webkit-scrollbar-track { background: transparent; }
    .reading-scroll::-webkit-scrollbar-thumb { background-color: rgba(148, 163, 184, 0.35); border-radius: 9999px; }
    @media print {
      body { background: #ffffff !important; color: #0f172a !important; }
      .no-print { display: none !important; }
      #print-area { display: block !important; box-shadow: none !important; border: 1px solid #cbd5e1 !important; }
    }
  </style>
</head>
<body class="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 min-h-screen transition-colors duration-200">
  <div id="app" class="min-h-screen flex flex-col"></div>
  <div id="modal-root" class="fixed inset-0 z-50 hidden" aria-hidden="true"></div>
  <div id="toast-root" class="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none"></div>

  <script>
    (function () {
      'use strict';
      const PASSAGES = ${passagesJson};
      const QUESTIONS = ${questionsJson};
      const MISSIONS = ${missionsJson};
      const MOTIVATION_MESSAGES = ${motivationJson};
      const STORAGE_KEY = 'asas_inggris9_standalone_v1';
      const PREF_KEY = 'asas_inggris9_standalone_prefs_v1';

      let prefs = (() => {
        try { return { dark: false, muted: false, fontSize: 16, ...JSON.parse(localStorage.getItem(PREF_KEY) || '{}') }; }
        catch { return { dark: false, muted: false, fontSize: 16 }; }
      })();

      const state = {
        screen: 'home',
        studentName: '',
        studentClass: '',
        missionFilter: 'all',
        mode: 'practice',
        questionIds: QUESTIONS.map(q => q.id),
        currentIndex: 0,
        answers: {},
        flagged: {},
        streak: 0,
        bestStreak: 0,
        lastFeedback: null,
        mobileReadingOpen: false,
        remainingSeconds: 90 * 60,
        startedAt: null,
        finishedAt: null,
        reviewFilter: 'all'
      };

      let timerInterval = null;
      let audioCtx = null;

      function savePrefs() { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch {} }
      function saveSession() {
        if (state.screen === 'home') return;
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
      }
      function loadSavedSession() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (!raw) return null;
          const p = JSON.parse(raw);
          return p && Array.isArray(p.questionIds) ? p : null;
        } catch { return null; }
      }
      function escapeHtml(s) {
        return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      }
      function formatTimer(sec) {
        const s = Math.max(0, Math.floor(sec));
        return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
      }
      function getQ(id) { return QUESTIONS.find(q => q.id === id); }
      function getMission(id) { return MISSIONS.find(m => m.id === id) || MISSIONS[0]; }

      function playTone(type) {
        if (prefs.muted) return;
        try {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (!Ctx) return;
          if (!audioCtx) audioCtx = new Ctx();
          if (audioCtx.state === 'suspended') audioCtx.resume();
          const now = audioCtx.currentTime;
          const freqs = type === 'correct' ? [523.25, 659.25] : type === 'finish' ? [523.25, 659.25, 783.99] : [260];
          freqs.forEach((f, i) => {
            const osc = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            osc.type = type === 'wrong' ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(f, now + i * 0.08);
            g.gain.setValueAtTime(0.001, now + i * 0.08);
            g.gain.exponentialRampToValueAtTime(0.07, now + i * 0.08 + 0.02);
            g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.22);
            osc.connect(g); g.connect(audioCtx.destination);
            osc.start(now + i * 0.08); osc.stop(now + i * 0.08 + 0.24);
          });
        } catch {}
      }

      function showToast(msg, tone) {
        const root = document.getElementById('toast-root');
        const el = document.createElement('div');
        el.className = 'pointer-events-auto px-4 py-2.5 rounded-lg shadow-lg text-sm font-medium ' +
          (tone === 'warning' ? 'bg-amber-600 text-white' : tone === 'success' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900');
        el.textContent = msg;
        root.appendChild(el);
        setTimeout(() => el.remove(), 2800);
      }

      function stopTimer() { if (timerInterval) { clearInterval(timerInterval); timerInterval = null; } }
      function startTimer() {
        stopTimer();
        if (state.mode !== 'exam' || state.screen !== 'quiz') return;
        timerInterval = setInterval(() => {
          if (state.remainingSeconds <= 1) {
            state.remainingSeconds = 0;
            stopTimer();
            finishQuiz(true);
            return;
          }
          state.remainingSeconds -= 1;
          saveSession();
          const el = document.getElementById('exam-timer-display');
          if (el) el.textContent = formatTimer(state.remainingSeconds);
        }, 1000);
      }

      function formatCloze(raw, activeQ) {
        return escapeHtml(raw).replace(/\\{\\{(\\d+)\\}\\}/g, (_, n) => {
          const num = Number(n);
          const q = getQ(num);
          const ch = state.answers[num];
          const txt = ch && q ? q.options[ch] : null;
          const act = activeQ && activeQ.id === num;
          const cls = act
            ? 'bg-indigo-100 text-indigo-900 border-indigo-500 dark:bg-indigo-900/60 dark:text-indigo-100 dark:border-indigo-400'
            : 'bg-amber-50 text-amber-900 border-amber-400 dark:bg-amber-900/35 dark:text-amber-200 dark:border-amber-600';
          return '<span class="inline-flex items-center px-2 py-0.5 mx-0.5 rounded-md border font-semibold text-[0.92em] ' + cls + '">[ ' +
            (txt ? '(' + num + ') ' + escapeHtml(txt.replace(/^"|"$/g, '')) : '(' + num + ') ____') + ' ]</span>';
        });
      }

      function renderPassage(p, q) {
        const fs = prefs.fontSize;
        if (p.type === 'article') {
          return '<div class="space-y-4" style="font-size:' + fs + 'px">' +
            '<p class="text-xs font-semibold text-teal-700 dark:text-teal-400">' + escapeHtml(p.instruction) + '</p>' +
            '<h2 class="font-display text-xl font-bold text-slate-900 dark:text-white">' + escapeHtml(p.title) + '</h2>' +
            '<div class="space-y-4">' + p.paragraphs.map(par => {
              let h = escapeHtml(par);
              if (q && q.highlightSentence && par.includes(q.highlightSentence)) {
                const t = escapeHtml(q.highlightSentence);
                h = h.replace(t, '<mark class="bg-amber-100 text-slate-900 dark:bg-amber-900/50 dark:text-amber-100 px-1 rounded">' + t + '</mark>');
              }
              return '<p class="leading-relaxed text-slate-700 dark:text-slate-300">' + h + '</p>';
            }).join('') + '</div>' +
            (p.source ? '<p class="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 break-all">Sumber: ' + escapeHtml(p.source) + '</p>' : '') +
            '</div>';
        }
        if (p.type === 'cloze') {
          return '<div class="space-y-4" style="font-size:' + fs + 'px">' +
            '<p class="text-xs font-semibold text-teal-700 dark:text-teal-400">' + escapeHtml(p.instruction) + '</p>' +
            '<h2 class="font-display text-xl font-bold text-slate-900 dark:text-white">' + escapeHtml(p.title) + '</h2>' +
            '<div class="space-y-4">' + p.paragraphs.map(par => '<p class="leading-relaxed text-slate-700 dark:text-slate-300">' + formatCloze(par, q) + '</p>').join('') + '</div></div>';
        }
        if (p.type === 'dialogue' || p.type === 'dialogue_cloze') {
          return '<div class="space-y-4"><p class="text-xs font-semibold text-teal-700 dark:text-teal-400">' + escapeHtml(p.instruction) + '</p>' +
            '<h2 class="font-display text-xl font-bold text-slate-900 dark:text-white">' + escapeHtml(p.title) + '</h2>' +
            '<div class="space-y-3">' + p.lines.map(l => {
              const left = l.side === 'left';
              const body = p.type === 'dialogue_cloze' ? formatCloze(l.text, q) : escapeHtml(l.text);
              return '<div class="flex flex-col ' + (left ? 'items-start' : 'items-end') + '">' +
                '<span class="text-xs font-semibold mb-1 px-1 ' + (left ? 'text-indigo-700 dark:text-indigo-300' : 'text-teal-700 dark:text-teal-300') + '">' + escapeHtml(l.speaker) + '</span>' +
                '<div class="max-w-[90%] px-4 py-2.5 border leading-relaxed ' + (left ? 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 rounded-2xl rounded-tl-sm' : 'bg-teal-50 text-slate-900 border-teal-200 dark:bg-teal-950/60 dark:text-teal-50 dark:border-teal-800 rounded-2xl rounded-tr-sm') + '" style="font-size:' + fs + 'px">' + body + '</div></div>';
            }).join('') + '</div></div>';
        }
        if (p.type === 'poem') {
          return '<div class="space-y-4" style="font-size:' + fs + 'px"><p class="text-xs font-semibold text-teal-700 dark:text-teal-400">' + escapeHtml(p.instruction) + '</p>' +
            '<div class="py-6 px-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center">' +
            '<h2 class="font-display text-xl font-bold text-slate-900 dark:text-white mb-4">' + escapeHtml(p.title) + '</h2>' +
            p.poemLines.map(l => '<p class="italic leading-loose text-slate-700 dark:text-slate-200">' + escapeHtml(l) + '</p>').join('') + '</div></div>';
        }
        if (p.type === 'jumbled') {
          return '<div class="space-y-4" style="font-size:' + fs + 'px"><p class="text-xs font-semibold text-teal-700 dark:text-teal-400">' + escapeHtml(p.instruction) + '</p>' +
            '<h2 class="font-display text-xl font-bold text-slate-900 dark:text-white">' + escapeHtml(p.title) + '</h2>' +
            '<div class="space-y-2.5">' + p.sentences.map(s =>
              '<div class="flex items-start gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">' +
              '<span class="font-mono font-semibold text-indigo-700 dark:text-indigo-300 tabular-nums">' + escapeHtml(s.label) + '</span>' +
              '<span class="text-slate-800 dark:text-slate-200 leading-relaxed">' + escapeHtml(s.text) + '</span></div>'
            ).join('') + '</div></div>';
        }
        return '';
      }

      function computeStats() {
        const list = state.questionIds.map(getQ);
        let correct = 0, wrong = 0, unanswered = 0;
        const buckets = {
          1: { name: 'Report Text & Animals', range: 'No. 1–16', total: 0, correct: 0 },
          2: { name: 'Recount Text & Holiday', range: 'No. 17–34', total: 0, correct: 0 },
          3: { name: 'Narrative Text & Local Legends', range: 'No. 35–50', total: 0, correct: 0 }
        };
        list.forEach(q => {
          const a = state.answers[q.id];
          buckets[q.mission].total++;
          if (!a) unanswered++;
          else if (a === q.answer) { correct++; buckets[q.mission].correct++; }
          else wrong++;
        });
        const score = list.length ? Math.round((correct / list.length) * 100) : 0;
        const badge = score >= 90 ? 'Legend Master' : score >= 75 ? 'Grammar Explorer' : score >= 60 ? 'Story Seeker' : 'Rising Learner';
        const topics = Object.values(buckets).filter(b => b.total > 0).map(b => ({ ...b, percent: Math.round((b.correct / b.total) * 100) }));
        return { total: list.length, correct, wrong, unanswered, score, badge, topics };
      }

      function closeModal() {
        const m = document.getElementById('modal-root');
        m.classList.add('hidden');
        m.innerHTML = '';
      }

      function finishQuiz(isTimeout) {
        closeModal(); stopTimer();
        state.screen = 'result'; state.finishedAt = Date.now(); state.reviewFilter = 'all';
        playTone('finish'); saveSession(); render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (isTimeout) showToast('Waktu ujian habis! Jawaban otomatis dikumpulkan.', 'warning');
      }

      function render() {
        document.documentElement.classList.toggle('dark', Boolean(prefs.dark));
        const app = document.getElementById('app');
        if (state.screen === 'home') {
          const saved = loadSavedSession();
          const m = getMission(state.missionFilter);
          app.innerHTML =
            '<header class="no-print sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">' +
              '<div class="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">' +
                '<span class="font-display font-bold text-base sm:text-lg">English IX Mastery</span>' +
                '<button onclick="window.__app.toggleTheme()" class="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium">' + (prefs.dark ? 'Mode Terang' : 'Mode Gelap') + '</button>' +
              '</div></header>' +
            '<main class="flex-1 max-w-5xl w-full mx-auto px-4 py-8 space-y-6">' +
              '<div><p class="text-xs font-medium text-teal-700 dark:text-teal-400 mb-2">Kurikulum Merdeka · Bahasa Inggris SMP Kelas IX</p>' +
              '<h1 class="font-display text-3xl font-bold text-balance">Media Latihan & Simulasi ASAS Bahasa Inggris Kelas 9</h1></div>' +
              (saved && saved.screen === 'quiz' ? '<div class="p-4 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 flex items-center justify-between gap-4"><div><p class="text-sm font-semibold">Sesi Tersimpan (' + escapeHtml(saved.studentName) + ' · ' + escapeHtml(saved.studentClass) + ')</p></div><div class="flex gap-2"><button onclick="window.__app.discardSaved()" class="px-3 py-1.5 rounded-lg border text-xs font-semibold">Mulai Baru</button><button onclick="window.__app.resumeSaved()" class="px-4 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-semibold">Lanjutkan</button></div></div>' : '') +
              '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6">' +
                '<div class="lg:col-span-7 space-y-6">' +
                  '<section class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">' +
                    '<h2 class="font-display text-lg font-semibold">1. Identitas Siswa</h2>' +
                    '<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' +
                      '<input id="input-name" placeholder="Nama Lengkap" value="' + escapeHtml(state.studentName) + '" oninput="window.__app.setId(\\'name\\', this.value)" class="sm:col-span-2 h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />' +
                      '<input id="input-class" placeholder="Kelas (9A)" value="' + escapeHtml(state.studentClass) + '" oninput="window.__app.setId(\\'class\\', this.value)" class="h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />' +
                    '</div></section>' +
                  '<section class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">' +
                    '<h2 class="font-display text-lg font-semibold">2. Pilih Misi / Cakupan Soal</h2>' +
                    '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' + MISSIONS.map(item =>
                      '<button onclick="window.__app.setMission(\\'' + item.id + '\\')" class="text-left p-4 rounded-xl border ' + (state.missionFilter === item.id ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50' : 'border-slate-200 dark:border-slate-800') + '">' +
                      '<div class="flex justify-between font-semibold text-sm"><span>' + escapeHtml(item.label) + '</span><span class="font-mono text-xs">' + item.count + ' Soal</span></div>' +
                      '<p class="text-xs text-slate-500 mt-1">' + escapeHtml(item.subtitle) + '</p></button>'
                    ).join('') + '</div></section>' +
                '</div>' +
                '<div class="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 h-fit">' +
                  '<h2 class="font-display text-lg font-semibold">3. Pilih Mode Belajar</h2>' +
                  '<button onclick="window.__app.start(\\'practice\\')" class="w-full h-11 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold">Mulai Mode Latihan (Practice)</button>' +
                  '<button onclick="window.__app.start(\\'exam\\')" class="w-full h-11 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold">Mulai Mode Ujian (' + (state.missionFilter === 'all' ? 90 : m.examMinutes) + ' Menit)</button>' +
                '</div>' +
              '</div></main>';
          return;
        }

        if (state.screen === 'quiz') {
          const q = getQ(state.questionIds[state.currentIndex]);
          const p = PASSAGES[q.passageId];
          const ch = state.answers[q.id];
          const showFb = state.mode === 'practice' && Boolean(ch);
          const ok = ch === q.answer;
          const answeredCount = state.questionIds.filter(id => Boolean(state.answers[id])).length;
          app.innerHTML =
            '<header class="no-print sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">' +
              '<div class="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-2">' +
                '<button onclick="window.__app.goHome()" class="text-sm font-bold">← Beranda</button>' +
                '<span class="text-xs font-mono tabular-nums">' + answeredCount + '/' + state.questionIds.length + (state.mode === 'practice' && state.streak >= 2 ? ' · 🔥 ' + state.streak : '') + '</span>' +
                '<div class="flex items-center gap-2">' +
                  (state.mode === 'exam' ? '<span id="exam-timer-display" class="font-mono text-xs font-bold px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800">' + formatTimer(state.remainingSeconds) + '</span>' :
                    '<button onclick="window.__app.toggleMute()" class="h-9 px-2.5 rounded-lg border text-xs">' + (prefs.muted ? 'Mute' : 'Suara') + '</button>') +
                  '<button onclick="window.__app.toggleTheme()" class="h-9 px-2.5 rounded-lg border text-xs">' + (prefs.dark ? 'Terang' : 'Gelap') + '</button>' +
                  '<button onclick="window.__app.openGrid()" class="h-9 px-3 rounded-lg border text-xs font-semibold">Peta Soal</button>' +
                  '<button onclick="window.__app.finishConfirm()" class="h-9 px-3 rounded-lg bg-teal-600 text-white text-xs font-semibold">Selesai</button>' +
                '</div></div></header>' +
            '<main class="flex-1 max-w-7xl w-full mx-auto px-4 py-6">' +
              '<div class="lg:hidden mb-4"><button onclick="window.__app.toggleMobile()" class="w-full p-3 rounded-xl border bg-white dark:bg-slate-900 flex justify-between text-sm font-semibold"><span>' + escapeHtml(p.title) + '</span><span>' + (state.mobileReadingOpen ? 'Tutup ▲' : 'Buka Teks ▼') + '</span></button>' +
              (state.mobileReadingOpen ? '<div class="mt-2 p-4 rounded-xl border bg-white dark:bg-slate-900">' + renderPassage(p, q) + '</div>' : '') + '</div>' +
              '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">' +
                '<aside class="hidden lg:block lg:col-span-6 lg:sticky lg:top-20 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 max-h-[calc(100vh-7rem)] overflow-y-auto reading-scroll">' +
                  '<div class="flex justify-end gap-1 mb-3"><button onclick="window.__app.font(-1)" class="px-2 py-1 border rounded text-xs font-bold">A-</button><button onclick="window.__app.font(1)" class="px-2 py-1 border rounded text-xs font-bold">A+</button></div>' +
                  renderPassage(p, q) +
                '</aside>' +
                '<section class="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">' +
                  '<div class="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-800">' +
                    '<span class="font-mono font-bold text-indigo-600 dark:text-indigo-400">Soal No. ' + q.id + '</span>' +
                    '<button onclick="window.__app.flag(' + q.id + ')" class="px-3 py-1 rounded-lg border text-xs font-semibold ' + (state.flagged[q.id] ? 'bg-amber-50 border-amber-400 text-amber-800' : '') + '">' + (state.flagged[q.id] ? 'Ragu-ragu' : 'Tandai Ragu') + '</button>' +
                  '</div>' +
                  (q.quote ? '<blockquote class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 italic text-sm">' + escapeHtml(q.quote) + '</blockquote>' : '') +
                  '<h2 class="font-display text-lg font-semibold">' + escapeHtml(q.question) + '</h2>' +
                  '<div class="space-y-2">' + ['A', 'B', 'C', 'D'].map(l => {
                    let cls = 'border-slate-200 dark:border-slate-800';
                    if (showFb) {
                      if (q.answer === l) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40';
                      else if (ch === l) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40';
                    } else if (ch === l) cls = 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40';
                    return '<button onclick="window.__app.answer(' + q.id + ',\\'' + l + '\\')" class="w-full text-left p-3.5 rounded-xl border flex gap-3 ' + cls + '"><span class="font-mono font-bold">' + l + '.</span><span>' + escapeHtml(q.options[l]) + '</span></button>';
                  }).join('') + '</div>' +
                  (showFb ? '<div class="p-4 rounded-xl border ' + (ok ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40' : 'bg-rose-50 border-rose-200 dark:bg-rose-950/40') + ' space-y-1 text-sm"><p class="font-bold">' + (ok ? 'Benar!' : 'Kurang tepat · Kunci: ' + q.answer) + '</p><p>' + escapeHtml(q.explanation) + '</p><p class="text-xs opacity-80"><strong>Kosa Kata:</strong> ' + escapeHtml(q.vocab) + '</p></div>' : '') +
                  '<div class="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-between">' +
                    '<button onclick="window.__app.prev()" ' + (state.currentIndex === 0 ? 'disabled' : '') + ' class="px-4 py-2 rounded-lg border text-sm font-semibold disabled:opacity-40">← Sebelumnya</button>' +
                    (state.currentIndex < state.questionIds.length - 1
                      ? '<button onclick="window.__app.next()" class="px-5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold">Berikutnya →</button>'
                      : '<button onclick="window.__app.finishConfirm()" class="px-5 py-2 rounded-lg bg-teal-600 text-white text-sm font-semibold">Selesai</button>') +
                  '</div>' +
                '</section>' +
              '</div></main>';
          return;
        }

        const st = computeStats();
        const rev = state.reviewFilter === 'wrong'
          ? state.questionIds.map(getQ).filter(q => state.answers[q.id] !== q.answer)
          : state.questionIds.map(getQ);
        app.innerHTML =
          '<header class="no-print sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200 dark:border-slate-800"><div class="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between"><span class="font-display font-bold">Hasil Evaluasi</span><button onclick="window.__app.goHome()" class="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold">Beranda</button></div></header>' +
          '<main class="flex-1 max-w-5xl w-full mx-auto px-4 py-8 space-y-6">' +
            '<section id="print-area" class="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6">' +
              '<div class="flex flex-wrap justify-between items-center gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">' +
                '<div><h1 class="font-display text-2xl font-bold">' + escapeHtml(state.studentName) + ' · Kelas ' + escapeHtml(state.studentClass) + '</h1><p class="text-sm text-slate-500">' + st.badge + '</p></div>' +
                '<div class="text-4xl font-display font-extrabold text-indigo-600 tabular-nums">' + st.score + '</div>' +
              '</div>' +
              '<div class="space-y-3">' + st.topics.map(t =>
                '<div><div class="flex justify-between text-sm"><span>' + escapeHtml(t.name) + '</span><span class="font-mono">' + t.correct + '/' + t.total + ' (' + t.percent + '%)</span></div>' +
                '<div class="h-2 rounded-full bg-slate-200 dark:bg-slate-800 mt-1"><div class="h-full rounded-full bg-teal-500" style="width:' + t.percent + '%"></div></div></div>'
              ).join('') + '</div>' +
            '</section>' +
            '<div class="no-print flex flex-wrap gap-2">' +
              '<button onclick="window.__app.revFilter(\\'wrong\\')" class="px-4 py-2 rounded-lg border text-sm font-semibold">Review Salah</button>' +
              '<button onclick="window.__app.revFilter(\\'all\\')" class="px-4 py-2 rounded-lg border text-sm font-semibold">Semua Pembahasan</button>' +
              '<button onclick="window.print()" class="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold">Cetak / PDF</button>' +
            '</div>' +
            '<div class="no-print space-y-4">' + rev.map(q =>
              '<article class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">' +
                '<p class="font-bold text-sm">No. ' + q.id + ' · ' + (state.answers[q.id] === q.answer ? '✓ Benar' : '✕ Salah · Kunci: ' + q.answer) + '</p>' +
                '<p class="font-semibold">' + escapeHtml(q.question) + '</p>' +
                '<p class="text-sm text-slate-600 dark:text-slate-300">' + escapeHtml(q.explanation) + '</p>' +
              '</article>'
            ).join('') + '</div></main>';
      }

      window.__app = {
        toggleTheme() { prefs.dark = !prefs.dark; savePrefs(); render(); },
        toggleMute() { prefs.muted = !prefs.muted; savePrefs(); render(); },
        font(d) { prefs.fontSize = Math.min(21, Math.max(14, prefs.fontSize + d)); savePrefs(); render(); },
        setId(f, v) { if (f === 'name') state.studentName = v; else state.studentClass = v; },
        setMission(id) { state.missionFilter = id; render(); },
        start(mode) {
          if (!state.studentName.trim() || !state.studentClass.trim()) { showToast('Isi Nama dan Kelas dahulu!', 'warning'); return; }
          const m = getMission(state.missionFilter);
          state.questionIds = QUESTIONS.filter(q => q.id >= m.range[0] && q.id <= m.range[1]).map(q => q.id);
          state.mode = mode; state.screen = 'quiz'; state.currentIndex = 0; state.answers = {}; state.flagged = {};
          state.streak = 0; state.bestStreak = 0; state.remainingSeconds = (state.missionFilter === 'all' ? 90 : m.examMinutes) * 60;
          saveSession(); render(); startTimer();
        },
        resumeSaved() { const s = loadSavedSession(); if (s) { Object.assign(state, s); render(); startTimer(); } },
        discardSaved() { localStorage.removeItem(STORAGE_KEY); render(); },
        answer(qId, l) {
          const q = getQ(qId); const prev = Boolean(state.answers[qId]); state.answers[qId] = l;
          if (state.mode === 'practice') {
            const ok = l === q.answer;
            if (!prev) state.streak = ok ? state.streak + 1 : 0;
            playTone(ok ? 'correct' : 'wrong');
          }
          saveSession(); render();
        },
        flag(qId) { if (state.flagged[qId]) delete state.flagged[qId]; else state.flagged[qId] = true; saveSession(); render(); },
        toggleMobile() { state.mobileReadingOpen = !state.mobileReadingOpen; render(); },
        prev() { if (state.currentIndex > 0) { state.currentIndex--; saveSession(); render(); } },
        next() { if (state.currentIndex < state.questionIds.length - 1) { state.currentIndex++; saveSession(); render(); } },
        goHome() { stopTimer(); saveSession(); state.screen = 'home'; render(); },
        revFilter(f) { state.reviewFilter = f; render(); },
        openGrid() {
          const m = document.getElementById('modal-root');
          m.innerHTML = '<div class="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4" onclick="if(event.target===this) window.__app.closeM()"><div class="w-full max-w-xl p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"><div class="flex justify-between items-center"><h3 class="font-display font-bold">Peta Soal</h3><button onclick="window.__app.closeM()">✕</button></div><div class="grid grid-cols-5 sm:grid-cols-10 gap-2">' +
            state.questionIds.map((id, idx) => '<button onclick="window.__app.goIdx(' + idx + ')" class="h-9 rounded border font-mono text-xs font-bold ' + (state.flagged[id] ? 'bg-amber-100 border-amber-400' : state.answers[id] ? 'bg-teal-100 border-teal-400' : '') + '">' + id + '</button>').join('') +
            '</div></div></div>';
          m.classList.remove('hidden');
        },
        closeM() { closeModal(); },
        goIdx(idx) { closeModal(); state.currentIndex = idx; saveSession(); render(); },
        finishConfirm() { finishQuiz(false); }
      };

      const saved = loadSavedSession();
      if (saved && (saved.screen === 'quiz' || saved.screen === 'result')) { Object.assign(state, saved); render(); startTimer(); }
      else render();
    })();
  </script>
</body>
</html>`;
}

export function downloadStandaloneHtmlFile(): void {
  const html = buildStandaloneHtmlString();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ASAS_Bahasa_Inggris_Kelas_9.html';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
