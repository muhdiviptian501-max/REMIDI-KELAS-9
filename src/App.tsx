import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Check,
  ChevronLeft,
  Download,
  Flag,
  LayoutGrid,
  Moon,
  Printer,
  RotateCcw,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PassageView } from './components/PassageView';
import {
  MISSIONS,
  MissionMeta,
  MOTIVATION_MESSAGES,
  OptionKey,
  PASSAGES,
  Question,
  QUESTIONS,
} from './data/questions';
import { downloadStandaloneHtmlFile } from './utils/exportSingleHtml';

type Screen = 'home' | 'quiz' | 'result';
type QuizMode = 'practice' | 'exam';
type ReviewFilter = 'all' | 'wrong';

interface SavedSession {
  screen: Screen;
  studentName: string;
  studentClass: string;
  missionFilter: MissionMeta['id'];
  mode: QuizMode;
  questionIds: number[];
  currentIndex: number;
  answers: Record<number, OptionKey>;
  flagged: Record<number, boolean>;
  streak: number;
  bestStreak: number;
  remainingSeconds: number;
  startedAt: number | null;
  finishedAt: number | null;
  reviewFilter: ReviewFilter;
}

interface Prefs {
  dark: boolean;
  muted: boolean;
  fontSize: number;
}

interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'warning' | 'success';
}

const STORAGE_KEY = 'asas_inggris9_state_v2';
const PREF_KEY = 'asas_inggris9_prefs_v2';
const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    if (!raw) return { dark: false, muted: false, fontSize: 16 };
    return { dark: false, muted: false, fontSize: 16, ...JSON.parse(raw) };
  } catch {
    return { dark: false, muted: false, fontSize: 16 };
  }
}

function loadSavedSession(): SavedSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedSession;
    if (!parsed || !Array.isArray(parsed.questionIds) || parsed.questionIds.length === 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function formatTimer(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function App() {
  const [prefs, setPrefs] = useState<Prefs>(() => loadPrefs());
  const [savedSnapshot, setSavedSnapshot] = useState<SavedSession | null>(() => loadSavedSession());

  const initialRestored = useMemo(() => {
    const s = loadSavedSession();
    if (s && (s.screen === 'quiz' || s.screen === 'result')) return s;
    return null;
  }, []);

  const [screen, setScreen] = useState<Screen>(() => initialRestored?.screen ?? 'home');
  const [studentName, setStudentName] = useState<string>(() => initialRestored?.studentName ?? '');
  const [studentClass, setStudentClass] = useState<string>(() => initialRestored?.studentClass ?? '');
  const [missionFilter, setMissionFilter] = useState<MissionMeta['id']>(
    () => initialRestored?.missionFilter ?? 'all'
  );
  const [mode, setMode] = useState<QuizMode>(() => initialRestored?.mode ?? 'practice');
  const [questionIds, setQuestionIds] = useState<number[]>(
    () => initialRestored?.questionIds ?? QUESTIONS.map((q) => q.id)
  );
  const [currentIndex, setCurrentIndex] = useState<number>(() => initialRestored?.currentIndex ?? 0);
  const [answers, setAnswers] = useState<Record<number, OptionKey>>(
    () => initialRestored?.answers ?? {}
  );
  const [flagged, setFlagged] = useState<Record<number, boolean>>(
    () => initialRestored?.flagged ?? {}
  );
  const [streak, setStreak] = useState<number>(() => initialRestored?.streak ?? 0);
  const [bestStreak, setBestStreak] = useState<number>(() => initialRestored?.bestStreak ?? 0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    () => initialRestored?.remainingSeconds ?? 90 * 60
  );
  const [startedAt, setStartedAt] = useState<number | null>(
    () => initialRestored?.startedAt ?? null
  );
  const [finishedAt, setFinishedAt] = useState<number | null>(
    () => initialRestored?.finishedAt ?? null
  );
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>(
    () => initialRestored?.reviewFilter ?? 'all'
  );

  const [mobileReadingOpen, setMobileReadingOpen] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<{
    qId: number;
    msgEn: string;
    msgId: string;
  } | null>(null);
  const [modalType, setModalType] = useState<'none' | 'grid' | 'finish' | 'exit'>('none');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const classInputRef = useRef<HTMLInputElement | null>(null);

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2800);
  }, []);

  const playTone = useCallback(
    (type: 'correct' | 'wrong' | 'finish') => {
      if (prefs.muted) return;
      try {
        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioContextClass) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioContextClass();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }
        const now = ctx.currentTime;
        const freqs =
          type === 'correct'
            ? [523.25, 659.25]
            : type === 'finish'
            ? [523.25, 659.25, 783.99]
            : [260];

        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type === 'wrong' ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          if (type === 'wrong') {
            osc.frequency.exponentialRampToValueAtTime(205, now + 0.18);
          }
          gain.gain.setValueAtTime(0.001, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.075, now + idx * 0.08 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.24);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.26);
        });
      } catch {
        // Audio context unavailable
      }
    },
    [prefs.muted]
  );

  // Sync dark mode class and persist prefs
  useEffect(() => {
    if (prefs.dark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota issues
    }
  }, [prefs]);

  // Persist active quiz or result session
  useEffect(() => {
    if (screen === 'home') return;
    const payload: SavedSession = {
      screen,
      studentName,
      studentClass,
      missionFilter,
      mode,
      questionIds,
      currentIndex,
      answers,
      flagged,
      streak,
      bestStreak,
      remainingSeconds,
      startedAt,
      finishedAt,
      reviewFilter,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setSavedSnapshot(payload);
    } catch {
      // Ignore storage quota issues
    }
  }, [
    screen,
    studentName,
    studentClass,
    missionFilter,
    mode,
    questionIds,
    currentIndex,
    answers,
    flagged,
    streak,
    bestStreak,
    remainingSeconds,
    startedAt,
    finishedAt,
    reviewFilter,
  ]);

  const finishQuiz = useCallback(
    (isTimeout: boolean) => {
      setModalType('none');
      setScreen('result');
      setFinishedAt(Date.now());
      setReviewFilter('all');
      playTone('finish');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (isTimeout) {
        pushToast('Waktu ujian habis! Jawaban otomatis dikumpulkan.', 'warning');
      }
    },
    [playTone, pushToast]
  );

  // Countdown timer for Exam mode
  useEffect(() => {
    if (screen !== 'quiz' || mode !== 'exam') return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          finishQuiz(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, mode, finishQuiz]);

  const selectedMission = useMemo(
    () => MISSIONS.find((m) => m.id === missionFilter) ?? MISSIONS[0],
    [missionFilter]
  );

  const currentQuestion: Question = useMemo(() => {
    const qId = questionIds[currentIndex] ?? 1;
    return QUESTIONS.find((q) => q.id === qId) ?? QUESTIONS[0];
  }, [questionIds, currentIndex]);

  const currentPassage = PASSAGES[currentQuestion.passageId];

  const answeredCount = useMemo(
    () => questionIds.filter((id) => Boolean(answers[id])).length,
    [questionIds, answers]
  );

  const analytics = useMemo(() => {
    const activeQuestions = questionIds
      .map((id) => QUESTIONS.find((q) => q.id === id))
      .filter((q): q is Question => Boolean(q));

    let correct = 0;
    let wrong = 0;
    let unanswered = 0;

    const buckets: Record<
      1 | 2 | 3,
      { id: number; name: string; range: string; total: number; correct: number }
    > = {
      1: { id: 1, name: 'Report Text & Animals', range: 'No. 1–16', total: 0, correct: 0 },
      2: { id: 2, name: 'Recount Text & Holiday', range: 'No. 17–34', total: 0, correct: 0 },
      3: { id: 3, name: 'Narrative Text & Local Legends', range: 'No. 35–50', total: 0, correct: 0 },
    };

    activeQuestions.forEach((q) => {
      const ans = answers[q.id];
      buckets[q.mission].total += 1;
      if (!ans) {
        unanswered += 1;
      } else if (ans === q.answer) {
        correct += 1;
        buckets[q.mission].correct += 1;
      } else {
        wrong += 1;
      }
    });

    const total = activeQuestions.length;
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;

    let badge = {
      title: 'Rising Learner',
      desc: 'Terus berlatih membaca teks bahasa Inggris agar makin percaya diri.',
      colorClass: 'text-slate-700 dark:text-slate-200',
      accentHex: '#475569',
    };
    if (score >= 90) {
      badge = {
        title: 'Legend Master',
        desc: 'Luar biasa! Penguasaan teks Report, Recount, dan Narrative kamu sangat kuat.',
        colorClass: 'text-emerald-700 dark:text-emerald-300',
        accentHex: '#059669',
      };
    } else if (score >= 75) {
      badge = {
        title: 'Grammar Explorer',
        desc: 'Bagus! Pemahaman bacaan dan tata bahasamu sudah melampaui target KKM.',
        colorClass: 'text-teal-700 dark:text-teal-300',
        accentHex: '#0d9488',
      };
    } else if (score >= 60) {
      badge = {
        title: 'Story Seeker',
        desc: 'Cukup baik! Tingkatkan ketelitian pada kosa kata dan detail bacaan.',
        colorClass: 'text-indigo-700 dark:text-indigo-300',
        accentHex: '#4f46e5',
      };
    }

    const topicStats = Object.values(buckets)
      .filter((t) => t.total > 0)
      .map((t) => ({
        ...t,
        percent: Math.round((t.correct / t.total) * 100),
      }));

    return { activeQuestions, total, correct, wrong, unanswered, score, badge, topicStats };
  }, [questionIds, answers]);

  function startQuiz(chosenMode: QuizMode) {
    const cleanName = studentName.trim();
    const cleanClass = studentClass.trim();
    if (!cleanName || !cleanClass) {
      pushToast('Isi Nama Lengkap dan Kelas terlebih dahulu ya!', 'warning');
      if (!cleanName) nameInputRef.current?.focus();
      else classInputRef.current?.focus();
      return;
    }

    const [minId, maxId] = selectedMission.range;
    const ids = QUESTIONS.filter((q) => q.id >= minId && q.id <= maxId).map((q) => q.id);
    setQuestionIds(ids);
    setMode(chosenMode);
    setCurrentIndex(0);
    setAnswers({});
    setFlagged({});
    setStreak(0);
    setBestStreak(0);
    setLastFeedback(null);
    setMobileReadingOpen(false);
    setStartedAt(Date.now());
    setFinishedAt(null);
    setRemainingSeconds((missionFilter === 'all' ? 90 : selectedMission.examMinutes) * 60);
    setScreen('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resumeSaved() {
    if (!savedSnapshot) return;
    setStudentName(savedSnapshot.studentName);
    setStudentClass(savedSnapshot.studentClass);
    setMissionFilter(savedSnapshot.missionFilter);
    setMode(savedSnapshot.mode);
    setQuestionIds(savedSnapshot.questionIds);
    setCurrentIndex(savedSnapshot.currentIndex);
    setAnswers(savedSnapshot.answers);
    setFlagged(savedSnapshot.flagged);
    setStreak(savedSnapshot.streak);
    setBestStreak(savedSnapshot.bestStreak);
    setRemainingSeconds(savedSnapshot.remainingSeconds);
    setStartedAt(savedSnapshot.startedAt);
    setFinishedAt(savedSnapshot.finishedAt);
    setReviewFilter(savedSnapshot.reviewFilter);
    setLastFeedback(null);
    setScreen('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function discardSaved() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setSavedSnapshot(null);
    pushToast('Sesi lama dihapus. Silakan mulai sesi baru.');
  }

  function handleSelectAnswer(q: Question, letter: OptionKey) {
    const alreadyAnswered = Boolean(answers[q.id]);
    setAnswers((prev) => ({ ...prev, [q.id]: letter }));

    if (mode === 'practice') {
      const isCorrect = letter === q.answer;
      let nextStreak = streak;
      if (!alreadyAnswered) {
        nextStreak = isCorrect ? streak + 1 : 0;
        setStreak(nextStreak);
        if (nextStreak > bestStreak) setBestStreak(nextStreak);
      }
      playTone(isCorrect ? 'correct' : 'wrong');

      let mot = MOTIVATION_MESSAGES.wrong[q.id % MOTIVATION_MESSAGES.wrong.length];
      if (isCorrect) {
        if (nextStreak === 10) mot = MOTIVATION_MESSAGES.streak10;
        else if (nextStreak === 5) mot = MOTIVATION_MESSAGES.streak5;
        else if (nextStreak === 3) mot = MOTIVATION_MESSAGES.streak3;
        else mot = MOTIVATION_MESSAGES.correct[q.id % MOTIVATION_MESSAGES.correct.length];
      }
      setLastFeedback({ qId: q.id, msgEn: mot.en, msgId: mot.id });
    }
  }

  function toggleFlag(qId: number) {
    setFlagged((prev) => {
      const copy = { ...prev };
      if (copy[qId]) delete copy[qId];
      else copy[qId] = true;
      return copy;
    });
  }

  function jumpToQuestionNumber(qNum: number) {
    const idx = questionIds.indexOf(qNum);
    if (idx !== -1) {
      setCurrentIndex(idx);
      setLastFeedback(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function retryQuiz() {
    setAnswers({});
    setFlagged({});
    setCurrentIndex(0);
    setStreak(0);
    setBestStreak(0);
    setLastFeedback(null);
    setFinishedAt(null);
    setStartedAt(Date.now());
    setRemainingSeconds((missionFilter === 'all' ? 90 : selectedMission.examMinutes) * 60);
    setScreen('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function downloadScoreCardPng() {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 760;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(48, 48, 1104, 664, 24);
    ctx.fill();

    const grad = ctx.createLinearGradient(48, 48, 1152, 48);
    grad.addColorStop(0, '#4F46E5');
    grad.addColorStop(0.5, '#0D9488');
    grad.addColorStop(1, '#10B981');
    ctx.fillStyle = grad;
    ctx.fillRect(48, 48, 1104, 12);

    ctx.fillStyle = '#0D9488';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('BUKTI HASIL BELAJAR · BAHASA INGGRIS KELAS IX (KURIKULUM MERDEKA)', 96, 118);

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 40px "Outfit", sans-serif';
    ctx.fillText(`${studentName} — Kelas ${studentClass}`, 96, 174);

    const dateStr = new Date(finishedAt ?? Date.now()).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    ctx.fillStyle = '#475569';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `${mode === 'exam' ? 'Mode Ujian (ASAS Simulation)' : 'Mode Latihan'}  ·  ${selectedMission.label}  ·  ${dateStr}`,
      96,
      214
    );

    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(96, 250, 1008, 150, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SKOR AKHIR', 136, 296);

    ctx.fillStyle = '#4F46E5';
    ctx.font = '800 68px "Outfit", sans-serif';
    ctx.fillText(String(analytics.score), 136, 368);

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 28px "Outfit", sans-serif';
    ctx.fillText(analytics.badge.title, 360, 316);

    ctx.fillStyle = '#475569';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `Benar: ${analytics.correct}   |   Salah: ${analytics.wrong}   |   Kosong: ${analytics.unanswered}   |   Total: ${analytics.total} Soal`,
      360,
      360
    );

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 22px "Outfit", sans-serif';
    ctx.fillText('Analisis Kekuatan per Topik', 96, 452);

    let y = 492;
    analytics.topicStats.forEach((t) => {
      ctx.fillStyle = '#1E293B';
      ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${t.name} (${t.range})`, 96, y);

      ctx.fillStyle = '#475569';
      ctx.font = '700 19px "JetBrains Mono", monospace';
      ctx.fillText(`${t.correct}/${t.total} (${t.percent}%)`, 930, y);

      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.roundRect(96, y + 12, 1008, 14, 7);
      ctx.fill();

      ctx.fillStyle = t.percent >= 75 ? '#10B981' : t.percent >= 50 ? '#F59E0B' : '#EF4444';
      ctx.beginPath();
      ctx.roundRect(96, y + 12, Math.max(14, (1008 * t.percent) / 100), 14, 7);
      ctx.fill();

      y += 66;
    });

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const safeName = studentName.replace(/[^a-z0-9]+/gi, '_') || 'Siswa';
      a.href = url;
      a.download = `Bukti_Nilai_Inggris9_${safeName}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      pushToast('Gambar bukti nilai berhasil disimpan!', 'success');
    });
  }

  const progressPct = Math.round((answeredCount / questionIds.length) * 100);
  const chosenOption = answers[currentQuestion.id];
  const showPracticeFeedback = mode === 'practice' && Boolean(chosenOption);
  const isPracticeCorrect = chosenOption === currentQuestion.answer;

  const reviewQuestions = useMemo(() => {
    if (reviewFilter === 'wrong') {
      return analytics.activeQuestions.filter((q) => answers[q.id] !== q.answer);
    }
    return analytics.activeQuestions;
  }, [reviewFilter, analytics.activeQuestions, answers]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation */}
      {screen === 'home' && (
        <header className="no-print sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
            <span className="font-display font-bold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
              English IX Mastery
            </span>
            <button
              type="button"
              onClick={() => setPrefs((p) => ({ ...p, dark: !p.dark }))}
              aria-label="Ganti tema terang atau gelap"
              className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center gap-2 text-xs font-medium whitespace-nowrap shrink-0"
            >
              {prefs.dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span className="hidden sm:inline">{prefs.dark ? 'Mode Terang' : 'Mode Gelap'}</span>
            </button>
          </div>
        </header>
      )}

      {screen === 'quiz' && (
        <header className="no-print sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setModalType('exit')}
              className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Beranda</span>
            </button>

            <div className="hidden md:flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
              <span>
                {studentName} · {studentClass}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                {answeredCount}/{questionIds.length} Terjawab
              </span>
              {mode === 'practice' && streak >= 2 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                    🔥 {streak} Benar Beruntun!
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {mode === 'exam' ? (
                <div
                  className={`font-mono-num text-xs sm:text-sm font-bold px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 whitespace-nowrap ${
                    remainingSeconds <= 300
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {formatTimer(remainingSeconds)}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, muted: !p.muted }))}
                  aria-label="Aktifkan atau matikan suara"
                  className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center justify-center"
                >
                  {prefs.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              )}

              <button
                type="button"
                onClick={() => setPrefs((p) => ({ ...p, dark: !p.dark }))}
                aria-label="Ganti tema"
                className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center justify-center"
              >
                {prefs.dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setModalType('grid')}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <LayoutGrid className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Peta Soal</span>
              </button>

              <button
                type="button"
                onClick={() => setModalType('finish')}
                className="h-9 px-3.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                Selesai
              </button>
            </div>
          </div>
          <div className="w-full h-1 bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-indigo-600 via-teal-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </header>
      )}

      {screen === 'result' && (
        <header className="no-print sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
            <span className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white whitespace-nowrap">
              Laporan Hasil Belajar
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPrefs((p) => ({ ...p, dark: !p.dark }))}
                aria-label="Ganti tema"
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center gap-2 text-xs font-medium whitespace-nowrap"
              >
                {prefs.dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span className="hidden sm:inline">{prefs.dark ? 'Terang' : 'Gelap'}</span>
              </button>
              <button
                type="button"
                onClick={() => setScreen('home')}
                className="h-9 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                Kembali ke Awal
              </button>
            </div>
          </div>
        </header>
      )}

      {/* HOME SCREEN */}
      {screen === 'home' && (
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div className="mb-8 sm:mb-10">
            <p className="text-xs font-medium text-teal-700 dark:text-teal-400 mb-2">
              Kurikulum Merdeka · Bahasa Inggris SMP Kelas IX · Asesmen Sumatif Akhir Semester
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance max-w-2xl">
              Media Latihan & Simulasi ASAS Bahasa Inggris Kelas 9
            </h1>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Pelajari seluruh 50 soal pilihan ganda lengkap dengan teks bacaan nyaman, dialog
              interaktif, puisi, kunci jawaban terverifikasi, dan pembahasan ramah siswa.
            </p>
          </div>

          {savedSnapshot && savedSnapshot.screen === 'quiz' && (
            <div className="mb-8 p-4 sm:p-5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Sesi Tersimpan Ditemukan ({savedSnapshot.studentName} · {savedSnapshot.studentClass})
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {savedSnapshot.mode === 'exam' ? 'Mode Ujian' : 'Mode Latihan'} ·{' '}
                  {Object.keys(savedSnapshot.answers).length} dari {savedSnapshot.questionIds.length}{' '}
                  soal sudah dijawab.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={discardSaved}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  Mulai Baru
                </button>
                <button
                  type="button"
                  onClick={resumeSaved}
                  className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Lanjutkan Sesi
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">
                  1. Identitas Siswa
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="input-name"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Nama Lengkap
                    </label>
                    <input
                      ref={nameInputRef}
                      id="input-name"
                      type="text"
                      maxLength={60}
                      placeholder="Contoh: Nadia Putri"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="input-class"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Kelas
                    </label>
                    <input
                      ref={classInputRef}
                      id="input-class"
                      type="text"
                      maxLength={16}
                      placeholder="Contoh: 9A"
                      value={studentClass}
                      onChange={(e) => setStudentClass(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              </section>

              <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    2. Pilih Misi / Cakupan Soal
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                    {selectedMission.count} Soal
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {MISSIONS.map((m) => {
                    const active = missionFilter === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMissionFilter(m.id)}
                        className={`text-left p-4 rounded-xl border transition-all ${
                          active
                            ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 dark:border-indigo-400 ring-1 ring-indigo-600/20'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                            {m.label}
                          </span>
                          <span
                            className={`font-mono-num text-xs ${
                              active
                                ? 'text-indigo-700 dark:text-indigo-300 font-semibold'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {m.count} Soal
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                          {m.subtitle}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {m.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  3. Pilih Mode Belajar
                </h2>

                <div className="p-4 rounded-xl border border-teal-200 dark:border-teal-800/80 bg-teal-50/50 dark:bg-teal-950/30 space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                        Mode Latihan (Practice)
                      </h3>
                      <span className="text-xs font-medium text-teal-700 dark:text-teal-300">
                        Tanpa Batas Waktu
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      Cocok untuk belajar mandiri. Setelah memilih jawaban, langsung muncul cek
                      benar/salah, pembahasan singkat, streak counter, dan efek suara lembut.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startQuiz('practice')}
                    className="w-full h-11 px-4 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
                  >
                    Mulai Mode Latihan
                  </button>
                </div>

                <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/50 dark:bg-indigo-950/30 space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                        Mode Ujian (ASAS Simulation)
                      </h3>
                      <span className="font-mono-num text-xs font-medium text-indigo-700 dark:text-indigo-300">
                        {missionFilter === 'all' ? '90 Menit' : `${selectedMission.examMinutes} Menit`}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      Simulasi ujian sesungguhnya dengan timer mundur{' '}
                      {missionFilter === 'all' ? '90 menit' : `${selectedMission.examMinutes} menit`}
                      . Pembahasan baru terbuka setelah kamu menekan tombol Selesai.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startQuiz('exam')}
                    className="w-full h-11 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
                  >
                    Mulai Simulasi Ujian
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span>Progres otomatis tersimpan di browser</span>
                  <button
                    type="button"
                    onClick={() => {
                      downloadStandaloneHtmlFile();
                      pushToast('File HTML mandiri berhasil diunduh!', 'success');
                    }}
                    className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold flex items-center gap-1 whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Simpan File HTML</span>
                  </button>
                </div>
              </section>
            </div>
          </div>
        </main>
      )}

      {/* QUIZ SCREEN */}
      {screen === 'quiz' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6">
          {mode === 'practice' && missionFilter === 'all' && (
            <div className="mb-4 flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-500 dark:text-slate-400 mr-1">Lompat ke Misi:</span>
              <button
                type="button"
                onClick={() => jumpToQuestionNumber(1)}
                className={`px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap ${
                  currentQuestion.mission === 1
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                Misi 1 (1–16)
              </button>
              <button
                type="button"
                onClick={() => jumpToQuestionNumber(17)}
                className={`px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap ${
                  currentQuestion.mission === 2
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                Misi 2 (17–34)
              </button>
              <button
                type="button"
                onClick={() => jumpToQuestionNumber(35)}
                className={`px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap ${
                  currentQuestion.mission === 3
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                Misi 3 (35–50)
              </button>
            </div>
          )}

          {/* Mobile Collapsible Reading Card */}
          <div className="lg:hidden mb-4">
            <button
              type="button"
              onClick={() => setMobileReadingOpen((o) => !o)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3 text-left"
            >
              <div>
                <span className="text-xs font-semibold text-teal-700 dark:text-teal-400 block">
                  {currentPassage.type === 'jumbled'
                    ? 'Daftar Kalimat Acak'
                    : currentPassage.type === 'poem'
                    ? 'Puisi Bacaan'
                    : currentPassage.type.includes('dialogue')
                    ? 'Dialog Percakapan'
                    : 'Teks Bacaan'}
                </span>
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  {currentPassage.title}
                </span>
              </div>
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 whitespace-nowrap shrink-0">
                {mobileReadingOpen ? 'Tutup Teks ▲' : 'Buka Teks ▼'}
              </span>
            </button>
            {mobileReadingOpen && (
              <div className="mt-2 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-end gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Ukuran Teks:</span>
                  <button
                    type="button"
                    onClick={() =>
                      setPrefs((p) => ({ ...p, fontSize: Math.max(14, p.fontSize - 1) }))
                    }
                    className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    A-
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPrefs((p) => ({ ...p, fontSize: Math.min(21, p.fontSize + 1) }))
                    }
                    className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    A+
                  </button>
                </div>
                <PassageView
                  passage={currentPassage}
                  activeQuestion={currentQuestion}
                  answers={answers}
                  mode={mode}
                  fontSize={prefs.fontSize}
                />
              </div>
            )}
          </div>

          {/* Desktop Split-Screen Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside className="hidden lg:block lg:col-span-6 lg:sticky lg:top-20 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-900">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Misi {currentQuestion.mission} · {currentQuestion.topic}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Teks:</span>
                  <button
                    type="button"
                    onClick={() =>
                      setPrefs((p) => ({ ...p, fontSize: Math.max(14, p.fontSize - 1) }))
                    }
                    aria-label="Perkecil huruf bacaan"
                    className="w-7 h-7 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    A-
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPrefs((p) => ({ ...p, fontSize: Math.min(21, p.fontSize + 1) }))
                    }
                    aria-label="Perbesar huruf bacaan"
                    className="w-7 h-7 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    A+
                  </button>
                </div>
              </div>
              <div className="p-6 max-h-[calc(100vh-9.5rem)] overflow-y-auto reading-scroll">
                <PassageView
                  passage={currentPassage}
                  activeQuestion={currentQuestion}
                  answers={answers}
                  mode={mode}
                  fontSize={prefs.fontSize}
                />
              </div>
            </aside>

            <section className="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono-num font-bold text-sm text-indigo-700 dark:text-indigo-300">
                    Soal No. {currentQuestion.id}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {currentIndex + 1} dari {questionIds.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFlag(currentQuestion.id)}
                  className={`h-8 px-3 rounded-lg border text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                    flagged[currentQuestion.id]
                      ? 'bg-amber-50 border-amber-400 text-amber-800 dark:bg-amber-950/50 dark:border-amber-600 dark:text-amber-300'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <Flag
                    className={`w-3.5 h-3.5 ${
                      flagged[currentQuestion.id] ? 'fill-current' : ''
                    }`}
                  />
                  <span>{flagged[currentQuestion.id] ? 'Ragu-ragu' : 'Tandai Ragu'}</span>
                </button>
              </div>

              {currentQuestion.quote && (
                <blockquote className="mt-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm sm:text-[15px] italic text-slate-700 dark:text-slate-200 leading-relaxed">
                  {currentQuestion.quote}
                </blockquote>
              )}

              <h2 className="mt-4 font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-relaxed">
                {currentQuestion.question}
              </h2>

              <div className="mt-5 space-y-2.5">
                {OPTION_KEYS.map((letter) => {
                  const optText = currentQuestion.options[letter];
                  const isSelected = chosenOption === letter;
                  const isKey = currentQuestion.answer === letter;

                  let btnStyle =
                    'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 dark:hover:border-indigo-500 text-slate-800 dark:text-slate-100';
                  let badgeStyle =
                    'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';

                  if (showPracticeFeedback) {
                    if (isKey) {
                      btnStyle =
                        'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40 dark:border-emerald-500 text-slate-900 dark:text-emerald-50';
                      badgeStyle = 'bg-emerald-600 text-white border-emerald-600';
                    } else if (isSelected && !isKey) {
                      btnStyle =
                        'border-rose-500 bg-rose-50/80 dark:bg-rose-950/40 dark:border-rose-500 text-slate-900 dark:text-rose-50';
                      badgeStyle = 'bg-rose-600 text-white border-rose-600';
                    } else {
                      btnStyle =
                        'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400';
                    }
                  } else if (isSelected) {
                    btnStyle =
                      'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 dark:border-indigo-400 text-slate-900 dark:text-white ring-1 ring-indigo-600/20';
                    badgeStyle = 'bg-indigo-600 text-white border-indigo-600';
                  }

                  return (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => handleSelectAnswer(currentQuestion, letter)}
                      className={`w-full text-left p-3.5 sm:p-4 rounded-xl border transition-all flex items-start gap-3.5 min-h-[52px] ${btnStyle}`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg border font-mono-num text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 transition-colors ${badgeStyle}`}
                      >
                        {letter}
                      </span>
                      <span className="text-sm sm:text-[15px] leading-relaxed flex-1">
                        {optText}
                      </span>
                    </button>
                  );
                })}
              </div>

              {showPracticeFeedback && (
                <div
                  className={`mt-4 p-4 rounded-xl border animate-pop-in ${
                    isPracticeCorrect
                      ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800'
                      : 'bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      {isPracticeCorrect ? (
                        <>
                          <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span className="font-display font-bold text-sm text-emerald-800 dark:text-emerald-200">
                            Benar ·{' '}
                            {lastFeedback?.qId === currentQuestion.id
                              ? lastFeedback.msgEn
                              : 'Spot on!'}
                          </span>
                        </>
                      ) : (
                        <>
                          <X className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                          <span className="font-display font-bold text-sm text-rose-800 dark:text-rose-200">
                            Kurang Tepat · Kunci: {currentQuestion.answer}
                          </span>
                        </>
                      )}
                    </div>
                    {streak >= 2 && isPracticeCorrect && (
                      <span className="text-xs font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
                        🔥 {streak} Beruntun
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xs font-medium mb-2 ${
                      isPracticeCorrect
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {lastFeedback?.qId === currentQuestion.id
                      ? lastFeedback.msgId
                      : isPracticeCorrect
                      ? 'Jawabanmu tepat sesuai isi teks dan kaidah grammar.'
                      : 'Belum tepat. Yuk simak pembahasan singkatnya di bawah.'}
                  </p>
                  <div
                    className={`pt-2.5 border-t space-y-1.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed ${
                      isPracticeCorrect
                        ? 'border-emerald-200/80 dark:border-emerald-800/80'
                        : 'border-rose-200/80 dark:border-rose-800/80'
                    }`}
                  >
                    <p>
                      <strong className="font-semibold">Pembahasan:</strong>{' '}
                      {currentQuestion.explanation}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      <strong className="font-semibold">Kosa Kata Penting:</strong>{' '}
                      {currentQuestion.vocab}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => {
                    setCurrentIndex((i) => Math.max(0, i - 1));
                    setLastFeedback(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="h-10 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
                >
                  ← Sebelumnya
                </button>

                {currentIndex < questionIds.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentIndex((i) => Math.min(questionIds.length - 1, i + 1));
                      setLastFeedback(null);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="h-10 px-5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    Berikutnya →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setModalType('finish')}
                    className="h-10 px-5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    Selesai & Lihat Nilai
                  </button>
                )}
              </div>
            </section>
          </div>
        </main>
      )}

      {/* RESULT SCREEN */}
      {screen === 'result' && (
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
          <section
            id="print-area"
            className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
                  Bukti Hasil Belajar · Bahasa Inggris Kelas IX ·{' '}
                  {new Date(finishedAt ?? Date.now()).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {studentName}{' '}
                  <span className="text-slate-400 dark:text-slate-500 font-normal">·</span> Kelas{' '}
                  {studentClass}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {mode === 'exam'
                    ? 'Mode Ujian (ASAS Simulation)'
                    : 'Mode Latihan (Practice Mode)'}{' '}
                  · {selectedMission.label}
                </p>
              </div>

              <div className="flex items-center gap-5 shrink-0">
                <div className="text-right">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Skor Akhir</p>
                  <p className="font-display font-extrabold text-4xl sm:text-5xl text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {analytics.score}
                  </p>
                </div>
                <div className="h-14 w-px bg-slate-200 dark:bg-slate-800" />
                <div>
                  <div className="flex items-center gap-1.5">
                    <Award className="w-5 h-5" style={{ color: analytics.badge.accentHex }} />
                    <span className={`font-display font-bold text-base ${analytics.badge.colorClass}`}>
                      {analytics.badge.title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-[210px] mt-0.5">
                    {analytics.badge.desc}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-b border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Jawaban Benar</p>
                <p className="font-mono-num font-bold text-2xl text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {analytics.correct}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Jawaban Salah</p>
                <p className="font-mono-num font-bold text-2xl text-rose-600 dark:text-rose-400 mt-0.5">
                  {analytics.wrong}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Tidak Dijawab</p>
                <p className="font-mono-num font-bold text-2xl text-slate-600 dark:text-slate-300 mt-0.5">
                  {analytics.unanswered}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {mode === 'practice' ? 'Streak Terbaik' : 'Total Soal'}
                </p>
                <p className="font-mono-num font-bold text-2xl text-indigo-600 dark:text-indigo-400 mt-0.5">
                  {mode === 'practice'
                    ? analytics.correct > 0
                      ? Math.max(bestStreak, 1)
                      : 0
                    : analytics.total}
                </p>
              </div>
            </div>

            <div className="pt-6 space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Analisis Kekuatan per Topik
              </h2>
              <div className="space-y-3.5">
                {analytics.topicStats.map((t) => {
                  const barColor =
                    t.percent >= 75
                      ? 'bg-emerald-500'
                      : t.percent >= 50
                      ? 'bg-amber-500'
                      : 'bg-rose-500';
                  return (
                    <div key={t.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {t.name}{' '}
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            ({t.range})
                          </span>
                        </span>
                        <span className="font-mono-num text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {t.correct}/{t.total} benar ({t.percent}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${t.percent}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <div className="no-print flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setReviewFilter('wrong')}
                className={`h-10 px-4 rounded-lg border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                  reviewFilter === 'wrong'
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                Review Jawaban Salah ({analytics.wrong + analytics.unanswered})
              </button>
              <button
                type="button"
                onClick={() => setReviewFilter('all')}
                className={`h-10 px-4 rounded-lg border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                  reviewFilter === 'all'
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                Semua Pembahasan ({analytics.total})
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={retryQuiz}
                className="h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Ulangi Kuis</span>
              </button>
              <button
                type="button"
                onClick={downloadScoreCardPng}
                className="h-10 px-4 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Simpan Gambar Bukti Nilai</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="h-10 px-4 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 text-xs sm:text-sm font-semibold transition-opacity flex items-center gap-1.5 whitespace-nowrap"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak / PDF</span>
              </button>
            </div>
          </div>

          <section className="no-print space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {reviewFilter === 'wrong'
                ? 'Pembahasan Soal yang Belum Tepat'
                : 'Pembahasan Lengkap'}
            </h2>
            {reviewQuestions.length === 0 ? (
              <div className="p-8 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-center">
                <p className="font-display font-bold text-lg text-emerald-800 dark:text-emerald-200">
                  Sempurna! Tidak Ada Jawaban Salah
                </p>
                <p className="text-sm text-emerald-700 dark:text-emerald-300 mt-1">
                  Semua soal pada cakupan ini berhasil kamu jawab dengan benar.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviewQuestions.map((q) => {
                  const userAns = answers[q.id];
                  const isCorrect = userAns === q.answer;
                  const passage = PASSAGES[q.passageId];
                  return (
                    <article
                      key={q.id}
                      className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono-num font-bold text-sm text-slate-900 dark:text-white">
                            No. {q.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{q.topic}</span>
                          <span aria-hidden="true">·</span>
                          <span>{passage.title}</span>
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            isCorrect
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          {isCorrect
                            ? '✓ Benar'
                            : userAns
                            ? `✕ Salah (Kamu: ${userAns})`
                            : '○ Tidak Dijawab'}{' '}
                          · Kunci: {q.answer}
                        </span>
                      </div>

                      {q.quote && (
                        <p className="text-sm italic text-slate-600 dark:text-slate-300">
                          {q.quote}
                        </p>
                      )}
                      <p className="font-semibold text-slate-900 dark:text-white">{q.question}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {OPTION_KEYS.map((letter) => {
                          const isKey = q.answer === letter;
                          const isUser = userAns === letter;
                          let cls =
                            'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400';
                          if (isKey) {
                            cls =
                              'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 font-medium';
                          } else if (isUser) {
                            cls =
                              'border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100';
                          }
                          return (
                            <div
                              key={letter}
                              className={`p-2.5 rounded-lg border text-xs sm:text-sm ${cls}`}
                            >
                              <span className="font-mono-num font-bold mr-1.5">{letter}.</span>
                              {q.options[letter]}
                            </div>
                          );
                        })}
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs sm:text-sm text-slate-700 dark:text-slate-200 space-y-1 leading-relaxed">
                        <p>
                          <strong>Pembahasan:</strong> {q.explanation}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          <strong>Kosa Kata:</strong> {q.vocab}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      )}

      {/* MODALS */}
      {modalType !== 'none' && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalType('none');
          }}
        >
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-pop-in">
            {modalType === 'grid' && (
              <>
                <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                      Peta Nomor Soal
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Klik nomor untuk langsung berpindah soal.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalType('none')}
                    aria-label="Tutup peta soal"
                    className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    ✕
                  </button>
                </div>
                <div className="p-5 max-h-[60vh] overflow-y-auto">
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                    {questionIds.map((qId, idx) => {
                      const isCurrent = qId === currentQuestion.id;
                      const isFlagged = Boolean(flagged[qId]);
                      const ans = answers[qId];
                      const qObj = QUESTIONS.find((item) => item.id === qId);

                      let cls =
                        'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
                      if (isFlagged) {
                        cls =
                          'bg-amber-100 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200 border-amber-400 dark:border-amber-600';
                      } else if (ans) {
                        if (mode === 'practice' && qObj) {
                          cls =
                            ans === qObj.answer
                              ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-900 dark:text-emerald-200 border-emerald-400 dark:border-emerald-600'
                              : 'bg-rose-100 dark:bg-rose-900/50 text-rose-900 dark:text-rose-200 border-rose-400 dark:border-rose-600';
                        } else {
                          cls =
                            'bg-teal-100 dark:bg-teal-900/50 text-teal-900 dark:text-teal-200 border-teal-400 dark:border-teal-600';
                        }
                      }

                      if (isCurrent) {
                        cls += ' ring-2 ring-indigo-600 dark:ring-indigo-400';
                      }

                      return (
                        <button
                          key={qId}
                          type="button"
                          onClick={() => {
                            setCurrentIndex(idx);
                            setLastFeedback(null);
                            setModalType('none');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className={`h-10 rounded-lg border font-mono-num text-xs font-bold transition-transform hover:scale-105 ${cls}`}
                        >
                          {qId}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-teal-400 inline-block" /> Sudah dijawab
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-amber-400 inline-block" /> Ragu-ragu
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-slate-300 dark:bg-slate-600 inline-block" />{' '}
                    Belum dijawab
                  </span>
                </div>
              </>
            )}

            {modalType === 'finish' && (
              <div className="p-6 space-y-4">
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                  Selesaikan Sesi Ini?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Kamu telah menjawab{' '}
                  <strong className="font-mono-num">{answeredCount}</strong> dari{' '}
                  <strong className="font-mono-num">{questionIds.length}</strong> soal.
                  {questionIds.length - answeredCount > 0 && (
                    <>
                      {' '}
                      Masih ada <strong>{questionIds.length - answeredCount} soal</strong> yang
                      belum dijawab.
                    </>
                  )}
                  {questionIds.filter((id) => Boolean(flagged[id])).length > 0 && (
                    <>
                      {' '}
                      Terdapat{' '}
                      <strong>
                        {questionIds.filter((id) => Boolean(flagged[id])).length} soal
                      </strong>{' '}
                      bertanda ragu-ragu.
                    </>
                  )}
                </p>
                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalType('none')}
                    className="h-10 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Kembali Cek Soal
                  </button>
                  <button
                    type="button"
                    onClick={() => finishQuiz(false)}
                    className="h-10 px-5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
                  >
                    Ya, Kumpulkan
                  </button>
                </div>
              </div>
            )}

            {modalType === 'exit' && (
              <div className="p-6 space-y-4">
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                  Kembali ke Beranda?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Progres jawabanmu tetap tersimpan otomatis dan bisa dilanjutkan kapan saja dari
                  halaman awal.
                </p>
                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalType('none')}
                    className="h-10 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Lanjut Mengerjakan
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setModalType('none');
                      setScreen('home');
                    }}
                    className="h-10 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                  >
                    Ke Beranda
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TOASTS */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-4 py-2.5 rounded-lg shadow-lg text-sm font-medium animate-pop-in ${
              t.tone === 'warning'
                ? 'bg-amber-600 text-white'
                : t.tone === 'success'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
