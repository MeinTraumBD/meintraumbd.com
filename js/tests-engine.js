/* ==========================================================================
   MEIN TRAUM German Language Centre — Exam & Practice Hub Engine
   Supports Placement (A1–C1), Full A1–A2 Free Mock Tests, Gated B1–C1 Previews,
   Practice vs. Timed Exam Modes, de-DE Hören Audio, Schreiben Studio, & History.
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_HISTORY_KEY = 'mt_test_history_v1';
  const STORAGE_LANG_KEY = 'mt_lang';
  const WHATSAPP_NUMBER = '8801990949332';

  const UI_COPY = {
    bn: {
      navBackHome: '← হোম',
      navCourses: 'কোর্সসমূহ',
      navApply: 'ভর্তি হোন →',
      hubKicker: 'MEIN TRAUM এক্সাম প্রিপারেশন',
      hubTitle: 'জার্মান ল্যাঙ্গুয়েজ মক টেস্ট ও প্র্যাকটিস হাব',
      hubSubtitle: 'A1 থেকে C1 পর্যন্ত আপনার জার্মান লেভেল যাচাই করুন, ইংরেজি ও বাংলা ব্যাখ্যাসহ অনুশীলন করুন, অথবা Goethe / telc স্টাইলে টাইমড মক এক্সাম দিন।',
      hubCompliance: 'স্বতন্ত্র Goethe ও telc-স্টাইল প্র্যাকটিস • ফ্রি প্লেসমেন্ট ও A1–A2 • B1–C1 প্রিভিউ',
      plBadge: '১০০% ফ্রি • প্রথম ধাপ হিসেবে সুপারিশকৃত',
      plTitle: 'কুইক জার্মান লেভেল প্লেসমেন্ট টেস্ট (A1 → C1)',
      plDesc: 'কোন ব্যাচে ভর্তি হবেন বুঝতে পারছেন না? A1 থেকে C1 পর্যন্ত ২০টি ধাপে সাজানো প্রশ্নের উত্তর দিন এবং তাৎক্ষণিক লেভেল রিপোর্ট ও সঠিক কোর্স সাজেশন পান।',
      plMeta1: '২০টি ক্রমান্বয়ী প্রশ্ন',
      plMeta2: 'প্রায় ১০–১২ মিনিট',
      plMeta3: 'তাৎক্ষণিক লেভেল রিপোর্ট + EN/বাংলা ব্যাখ্যা',
      plStartExam: 'টাইমড প্লেসমেন্ট টেস্ট শুরু করুন →',
      plStartPractice: 'প্র্যাকটিস মোড (তাৎক্ষণিক উত্তর)',
      gridTitle: 'লেভেল অনুযায়ী CEFR মক টেস্ট (A1 – C1)',
      gridSub: 'A1 ও A2 পূর্ণাঙ্গ ২৫ প্রশ্নের ফ্রি টেস্ট। B1, B2 ও C1-এর জন্য ৬ প্রশ্নের ফ্রি প্রিভিউ ও রাইটিং স্টুডিও।',
      openWritingBtn: 'রাইটিং (Schreiben) স্টুডিও খুলুন →',
      lvlA1Name: 'বিগিনার • Start Deutsch 1',
      lvlA2Name: 'এলিমেন্টারি • Goethe / telc A2',
      lvlB1Name: 'ইন্টারমিডিয়েট • Ausbildung প্রস্তুতি',
      lvlB2Name: 'আপার ইন্টারমিডিয়েট • ক্যারিয়ার ও স্টাডি',
      lvlC1Name: 'অ্যাডভান্সড • C1 Hochschule',
      badgeFreeFull: 'ফ্রি • ২৫ প্রশ্ন',
      badgePreview: 'ফ্রি ৬-প্রশ্ন প্রিভিউ',
      badgeCohort: 'লাইভ ব্যাচ',
      lvlA1Desc: 'দৈনন্দিন নোটিশ, ইমেইল, মৌলিক ক্রিয়া, Akkusativ, সংখ্যা, সময় এবং ৫টি A1 লিসেনিং অডিও।',
      lvlA2Desc: 'আবাসন ও ভ্রমণ রিডিং, Dativ/Wechselpräpositionen, weil/obwohl, Perfekt এবং ৫টি A2 লিসেনিং অডিও।',
      lvlB1Desc: '৬টি আসল B1 নমুনা প্রশ্ন (Ausbildung রিডিং, Genitiv, HR অডিও)। পূর্ণাঙ্গ ২৫ প্রশ্নের B1 মক টেস্ট ভর্তি শিক্ষার্থীদের জন্য।',
      lvlB2Desc: '৬টি আসল B2 নমুনা প্রশ্ন (কর্মক্ষেত্র প্রবন্ধ, Passiv-Ersatz, পডকাস্ট)। পূর্ণাঙ্গ ২৫ প্রশ্নের B2 মক টেস্ট ব্যাচে উন্মুক্ত।',
      lvlC1Desc: '৬টি একাডেমিক C1 নমুনা প্রশ্ন (Konjunktiv I, Funktionsverbgefüge, লেকচার অডিও)। পূর্ণাঙ্গ C1 প্রস্তুতি প্রাইভেট ব্যাচে।',
      a1Time: '২৫ মিনিট • ২ বার অডিও প্লে',
      a2Time: '৩০ মিনিট • ২ বার অডিও প্লে',
      b1Time: '১০ মিনিট প্রিভিউ • ব্যাচে পূর্ণাঙ্গ ২৫ প্রশ্ন',
      b2Time: '১০ মিনিট প্রিভিউ • ১ বার অডিও প্লে',
      c1Time: '১২ মিনিট প্রিভিউ • ১ বার অডিও প্লে',
      btnPractice: 'প্র্যাকটিস মোড',
      btnExam: 'টাইমড এক্সাম',
      btnTryPreview: 'ফ্রি প্রিভিউ দিন',
      btnTimedPreview: 'টাইমড প্রিভিউ',
      btnWritingA1: 'A1 রাইটিং স্টুডিও →',
      btnWritingA2: 'A2 রাইটিং স্টুডিও →',
      btnWritingB1: 'B1 রাইটিং স্টুডিও →',
      btnWritingB2: 'B2 রাইটিং স্টুডিও →',
      btnWritingC1: 'C1 রাইটিং স্টুডিও →',
      coachSub: 'শিক্ষকের সরাসরি মক রিভিউ',
      coachDesc: 'পূর্ণাঙ্গ B1–C1 মক এক্সাম, লাইভ স্পিকিং (Sprechen) এবং Herr Ikbal Saki-এর সরাসরি রাইটিং ফিডব্যাক চান?',
      coachReg: 'রেগুলার ব্যাচ ভর্তি →',
      coachPriv: 'প্রাইভেট 1-on-1 কোচিং →',
      mode1Title: 'প্র্যাকটিস মোড (সময়সীমাহীন)',
      mode1Desc: 'প্রতিটি প্রশ্নের পরপরই ইংরেজি + বাংলা ব্যাকরণ ব্যাখ্যা দেখুন এবং প্রয়োজনে ০.৮× ধীরগতির জার্মান অডিও শুনুন।',
      mode2Title: 'টাইমড এক্সাম মোড',
      mode2Desc: 'লাইভ কাউন্টডাউন টাইমার, ফ্ল্যাগ-ফর-রিভিউ এবং নির্দিষ্ট অডিও রিপ্লে লিমিট সহ আসল Goethe / telc পরীক্ষার অভিজ্ঞতা নিন।',
      mode3Title: 'রাইটিং (Schreiben) স্টুডিও',
      mode3Desc: 'লাইভ শব্দ গণনা, CEFR সেলফ-চেক রুব্রিক এবং Band-A মডেল উত্তর সহ A1–C1 ইমেইল ও রচনা অনুশীলন করুন।',
      histTitle: 'আপনার প্র্যাকটিস ইতিহাস (এই ডিভাইসে সংরক্ষিত)',
      histClear: 'ইতিহাস মুছুন',
      btnExitTest: '← বের হন',
      btnSubmitTest: 'সাবমিট ও স্কোর দেখুন',
      navPaletteTitle: 'প্রশ্ন নেভিগেটর',
      legAnswered: 'উত্তরকৃত',
      legFlagged: 'ফ্ল্যাগড',
      legOpen: 'বাকি',
      writingStudioTitle: 'জার্মান রাইটিং (Schreiben) প্র্যাকটিস স্টুডিও',
      writingStudioSub: 'লাইভ শব্দ গণনা, CEFR রুব্রিক চেকলিস্ট এবং Band-A মডেল উত্তর সহ Goethe ও telc রাইটিং অনুশীলন করুন।',
      btnBackHub: '← টেস্ট হাবে ফিরুন',
      footerDisclaimer: '© ২০২৬ MEIN TRAUM German Language Centre (meintraumbd.com) — স্বতন্ত্র CEFR প্র্যাকটিস অ্যাসেসমেন্ট (Goethe-Institut বা telc GmbH-এর অফিশিয়াল পরীক্ষা নয়)।'
    },
    en: {
      navBackHome: '← Home',
      navCourses: 'Courses',
      navApply: 'Apply Now →',
      hubKicker: 'MEIN TRAUM Exam Preparation',
      hubTitle: 'German Language Mock Tests & Practice Hub',
      hubSubtitle: 'Test your German CEFR level from A1 to C1, practice with instant English + Bengali explanations, or simulate a timed Goethe / telc-style exam with Reading, Grammar, Vocabulary, Listening audio, and Writing Studio.',
      hubCompliance: 'Independent Goethe & telc-Style Practice • Free Placement & A1–A2 • Preview B1–C1',
      plBadge: '100% Free • Recommended First Step',
      plTitle: 'Quick German Level Placement Test (A1 → C1)',
      plDesc: 'Not sure which batch fits you? Take our 20-question progressive check across A1, A2, B1, B2, and C1 to get an instant estimated CEFR level and tailored course recommendation.',
      plMeta1: '20 Progressive Questions',
      plMeta2: '~10–12 Minutes',
      plMeta3: 'Instant Level Report + EN/বাংলা Notes',
      plStartExam: 'Start Timed Placement Test →',
      plStartPractice: 'Practice Mode (Instant Answers)',
      gridTitle: 'CEFR Mock Tests by Level (A1 – C1)',
      gridSub: 'Full 25-question free exams for A1 & A2. Free 6-question preview + Writing Studio for B1, B2 & C1.',
      openWritingBtn: 'Open Writing (Schreiben) Studio →',
      lvlA1Name: 'Beginner • Start Deutsch 1',
      lvlA2Name: 'Elementary • Goethe / telc A2',
      lvlB1Name: 'Intermediate • Ausbildung Ready',
      lvlB2Name: 'Upper Intermediate • Career & Study',
      lvlC1Name: 'Advanced • C1 Hochschule',
      badgeFreeFull: 'Free • 25 Qs',
      badgePreview: 'Free 6-Q Preview',
      badgeCohort: 'Live Cohort',
      lvlA1Desc: 'Everyday notices, emails, core verbs, Akkusativ, numbers, time, and 5 beginner Listening announcements.',
      lvlA2Desc: 'Housing & travel reading, Dativ/Wechselpräpositionen, weil/obwohl clauses, Perfekt, and 5 A2 audio tasks.',
      lvlB1Desc: 'Sample 6 authentic B1 questions (Ausbildung reading, Genitiv, um…zu, HR audio). Full 25-Q B1 exams are reserved for enrolled students.',
      lvlB2Desc: 'Sample 6 B2 questions (workplace article, Passiv-Ersatz, participial attributes, 1×-play podcast). Full 25-Q B2 exams in cohort.',
      lvlC1Desc: 'Sample 6 academic C1 questions (Konjunktiv I, Funktionsverbgefüge, lecture excerpt). Full C1 prep via Private Batch.',
      a1Time: '25 min • 2× Audio Replay',
      a2Time: '30 min • 2× Audio Replay',
      b1Time: '10 min Preview • 25-Q Full in Cohort',
      b2Time: '10 min Preview • 1× Audio Replay',
      c1Time: '12 min Preview • 1× Audio Replay',
      btnPractice: 'Practice Mode',
      btnExam: 'Timed Exam',
      btnTryPreview: 'Try Preview',
      btnTimedPreview: 'Timed Preview',
      btnWritingA1: 'A1 Writing Studio →',
      btnWritingA2: 'A2 Writing Studio →',
      btnWritingB1: 'B1 Writing Studio →',
      btnWritingB2: 'B2 Writing Studio →',
      btnWritingC1: 'C1 Writing Studio →',
      coachSub: 'Instructor-Guided Mock Review',
      coachDesc: 'Want full B1–C1 mock exams, live speaking simulations (Sprechen), and personal essay grading with Herr Ikbal Saki?',
      coachReg: 'Regular Batch Admission →',
      coachPriv: 'Private 1-on-1 Coaching →',
      mode1Title: 'Practice Mode (Untimed)',
      mode1Desc: 'Check every answer immediately with clear English + বাংলা grammar explanations and optional 0.8× slow German audio.',
      mode2Title: 'Timed Exam Mode',
      mode2Desc: 'Simulates real Goethe / telc exam pressure with a live countdown, flag-for-review palette, and strict audio replay limits.',
      mode3Title: 'Writing (Schreiben) Studio',
      mode3Desc: 'Practice authentic A1–C1 email and essay prompts with a live word counter, CEFR rubric checklist, and Band-A model answers.',
      histTitle: 'Your Practice History (Saved on This Device)',
      histClear: 'Clear History',
      btnExitTest: '← Exit',
      btnSubmitTest: 'Submit & Score',
      navPaletteTitle: 'Question Navigator',
      legAnswered: 'Answered',
      legFlagged: 'Flagged',
      legOpen: 'Open',
      writingStudioTitle: 'German Writing (Schreiben) Practice Studio',
      writingStudioSub: 'Practice Goethe & telc writing tasks with a live word counter, CEFR rubric checklist, and Band-A model answers.',
      btnBackHub: '← Back to Test Hub',
      footerDisclaimer: '© 2026 MEIN TRAUM German Language Centre (meintraumbd.com) — Independent CEFR practice assessments (not an official Goethe-Institut or telc GmbH examination).'
    }
  };

  /* ---------- Runtime State ---------- */
  const testCache = {};
  let lang = 'bn';
  let activeTest = null;
  let activeMode = 'practice'; // 'practice' | 'exam'
  let currentIdx = 0;
  let answers = {};            // { qIdx: optionIdx }
  let flagged = new Set();
  let audioPlays = {};         // { qId: count }
  let audioSlow = false;
  let audioFallbackOpen = {};
  let timerInterval = null;
  let secondsLeft = 0;
  let reviewFilter = 'all';
  let lastResult = null;
  let activeWritingId = 'a1';
  let authUser = null;
  let authProfile = null;

  function isActiveStudent() {
    return Boolean(authUser && authProfile && authProfile.status === 'active');
  }

  async function initSupabaseStudentState() {
    if (!window.MT_SUPABASE || !window.MT_SUPABASE.isConfigured()) return;
    try {
      const res = await window.MT_SUPABASE.getSessionWithProfile();
      authUser = res.user;
      authProfile = res.profile;
      const badge = document.getElementById('tests-student-badge');
      if (badge && isActiveStudent()) {
        const first = (authProfile.full_name || authProfile.email || 'Student').trim().split(/\s+/)[0];
        badge.textContent = '✓ ' + first + ' • Portal';
        badge.style.color = '#E8CF7A';
        badge.style.fontWeight = '700';
      }
      if (isActiveStudent()) {
        // Clear cached preview banks so active students can fetch unlocked banks if seeded
        ['b1', 'b2', 'c1'].forEach((lv) => delete testCache[lv]);
      }
    } catch (_) {}
  }

  async function syncAttemptToCloud(payload) {
    if (!isActiveStudent() || !window.MT_SUPABASE) return;
    const client = window.MT_SUPABASE.getClient();
    if (!client) return;
    try {
      await client.from('mock_test_attempts').insert({
        student_id: authUser.id,
        test_id: payload.testId,
        mode: payload.mode,
        score: payload.score,
        total: payload.total,
        percent: payload.percent,
        estimated_level: payload.estimatedLevel || '',
        section_scores: payload.sectionScores || {}
      });
    } catch (_) {}
  }

  /* ---------- Utilities ---------- */
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatTime(sec) {
    const s = Math.max(0, sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function stopSpeech() {
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  function pickGermanVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    return (
      voices.find((v) => /^de-DE/i.test(v.lang)) ||
      voices.find((v) => /^de/i.test(v.lang)) ||
      null
    );
  }

  async function loadTestBank(testId) {
    if (testCache[testId]) return testCache[testId];
    // For active enrolled students, check if a full unlocked B1–C1 bank exists in Supabase
    if (isActiveStudent() && ['b1', 'b2', 'c1'].includes(testId) && window.MT_SUPABASE) {
      try {
        const client = window.MT_SUPABASE.getClient();
        if (client) {
          const { data } = await client
            .from('gated_mock_banks')
            .select('bank_json')
            .eq('level', testId)
            .maybeSingle();
          if (data && data.bank_json && Array.isArray(data.bank_json.questions)) {
            const unlocked = Object.assign({}, data.bank_json, { access: 'unlocked_student' });
            testCache[testId] = unlocked;
            return unlocked;
          }
        }
      } catch (_) {}
    }
    const res = await fetch('data/tests/' + testId + '.json');
    if (!res.ok) throw new Error('Could not load test bank: ' + testId);
    const data = await res.json();
    testCache[testId] = data;
    return data;
  }

  /* ---------- View Switching ---------- */
  function showView(viewId) {
    stopSpeech();
    if (viewId !== 'runner') clearTimer();
    document.querySelectorAll('.test-view').forEach((v) => {
      v.classList.toggle('is-active', v.id === 'view-' + viewId);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- Bilingual UI ---------- */
  function applyLanguage(newLang) {
    lang = newLang === 'en' ? 'en' : 'bn';
    document.documentElement.lang = lang;
    try { localStorage.setItem(STORAGE_LANG_KEY, lang); } catch (_) {}

    const dict = UI_COPY[lang] || UI_COPY.bn;
    document.querySelectorAll('[data-t]').forEach((el) => {
      const k = el.dataset.t;
      if (dict[k] !== undefined) el.textContent = dict[k];
      el.classList.toggle('bn', lang === 'bn');
    });

    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.langBtn === lang);
    });

    renderHistoryAndBests();
    if (document.getElementById('view-runner').classList.contains('is-active') && activeTest) {
      renderCurrentQuestion();
    }
    if (document.getElementById('view-results').classList.contains('is-active') && lastResult) {
      renderResultsView(lastResult);
    }
    if (document.getElementById('view-writing').classList.contains('is-active')) {
      renderWritingStudio(activeWritingId);
    }
  }

  /* ---------- History & Best Scores (localStorage) ---------- */
  function getHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function saveHistoryEntry(entry) {
    const list = getHistory();
    list.unshift(entry);
    const trimmed = list.slice(0, 25);
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(trimmed));
    } catch (_) {}
  }

  function renderHistoryAndBests() {
    const list = getHistory();
    const bestByTest = {};
    list.forEach((h) => {
      if (bestByTest[h.testId] === undefined || h.percent > bestByTest[h.testId]) {
        bestByTest[h.testId] = h.percent;
      }
    });

    ['placement', 'a1', 'a2', 'b1', 'b2', 'c1'].forEach((id) => {
      const el = document.getElementById('best-' + id);
      if (!el) return;
      if (bestByTest[id] !== undefined) {
        el.textContent = (lang === 'bn' ? 'সর্বোচ্চ স্কোর: ' : 'Best: ') + bestByTest[id] + '%';
        if (id !== 'placement') el.style.display = 'inline-block';
      } else {
        el.textContent = '';
        if (id !== 'placement') el.style.display = 'none';
      }
    });

    const body = document.getElementById('history-body');
    const clearBtn = document.getElementById('btn-clear-history');
    if (!body) return;

    if (!list.length) {
      if (clearBtn) clearBtn.style.display = 'none';
      body.innerHTML = `<p style="font-size:0.86rem;color:var(--mt-muted);">${
        lang === 'bn'
          ? 'এখনো কোনো টেস্ট দেওয়া হয়নি। উপরের যেকোনো একটি মক টেস্ট বা প্লেসমেন্ট টেস্ট শুরু করলে আপনার স্কোর এখানে সংরক্ষিত থাকবে।'
          : 'No completed tests yet. Start the Quick Placement Test or any A1–C1 Mock Test above to track your score progress here.'
      }</p>`;
      return;
    }

    if (clearBtn) clearBtn.style.display = 'inline-flex';
    const rows = list
      .slice(0, 10)
      .map(
        (h) => `
      <tr>
        <td><strong>${escapeHtml(h.levelLabel)}</strong></td>
        <td>${h.mode === 'exam' ? (lang === 'bn' ? 'টাইমড এক্সাম' : 'Timed Exam') : (lang === 'bn' ? 'প্র্যাকটিস' : 'Practice')}</td>
        <td><strong>${h.score} / ${h.total} (${h.percent}%)</strong></td>
        <td>${escapeHtml(h.grade)}</td>
        <td style="color:var(--mt-muted);">${escapeHtml(h.date)}</td>
      </tr>`
      )
      .join('');

    body.innerHTML = `
      <div class="history-table-wrap">
        <table class="history-table">
          <thead>
            <tr>
              <th>${lang === 'bn' ? 'টেস্ট' : 'Test'}</th>
              <th>${lang === 'bn' ? 'মোড' : 'Mode'}</th>
              <th>${lang === 'bn' ? 'স্কোর' : 'Score'}</th>
              <th>${lang === 'bn' ? 'গ্রেড / লেভেল' : 'Band / Placement'}</th>
              <th>${lang === 'bn' ? 'তারিখ' : 'Date'}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  /* ---------- Timer ---------- */
  function clearTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function updateTimerDisplay() {
    const el = document.getElementById('runner-timer');
    if (!el) return;
    if (activeMode === 'practice') {
      el.className = 'timer-badge';
      el.textContent = lang === 'bn' ? 'সময়সীমাহীন' : 'Untimed';
      return;
    }
    el.textContent = formatTime(secondsLeft);
    el.className = 'timer-badge';
    if (secondsLeft <= 60) el.classList.add('is-danger');
    else if (secondsLeft <= 180) el.classList.add('is-warn');
  }

  function startTimer(minutes) {
    clearTimer();
    secondsLeft = minutes * 60;
    updateTimerDisplay();
    if (activeMode !== 'exam') return;

    timerInterval = setInterval(() => {
      secondsLeft -= 1;
      updateTimerDisplay();
      if (secondsLeft <= 0) {
        clearTimer();
        submitActiveTest(true);
      }
    }, 1000);
  }

  /* ---------- Start Test ---------- */
  async function startTest(testId, mode) {
    try {
      const bank = await loadTestBank(testId);
      activeTest = bank;
      activeMode = mode === 'exam' ? 'exam' : 'practice';
      currentIdx = 0;
      answers = {};
      flagged = new Set();
      audioPlays = {};
      audioFallbackOpen = {};
      audioSlow = false;
      reviewFilter = 'all';

      document.getElementById('runner-title').textContent = bank.title[lang] || bank.title.en;
      document.getElementById('runner-mode-badge').textContent =
        activeMode === 'exam'
          ? (lang === 'bn' ? 'টাইমড এক্সাম মোড' : 'Timed Exam Mode')
          : (lang === 'bn' ? 'প্র্যাকটিস মোড' : 'Practice Mode');

      showView('runner');
      startTimer(bank.durationMinutes || 20);
      renderCurrentQuestion();
      renderNavigator();
    } catch (err) {
      alert('Failed to load test data. Please refresh and try again.');
    }
  }

  /* ---------- Render Question Runner ---------- */
  function renderNavigator() {
    if (!activeTest) return;
    const grid = document.getElementById('nav-question-grid');
    const counter = document.getElementById('nav-answered-count');
    const total = activeTest.questions.length;
    const answeredCount = Object.keys(answers).length;

    if (counter) counter.textContent = `${answeredCount} / ${total}`;
    if (!grid) return;

    grid.innerHTML = activeTest.questions
      .map((_, i) => {
        const cls = ['nav-q-dot'];
        if (answers[i] !== undefined) cls.push('is-answered');
        if (i === currentIdx) cls.push('is-current');
        if (flagged.has(i)) cls.push('is-flagged');
        return `<button type="button" class="${cls.join(' ')}" data-jump-q="${i}" aria-label="Question ${i + 1}">${i + 1}</button>`;
      })
      .join('');

    const fill = document.getElementById('runner-progress-fill');
    if (fill) {
      const pct = Math.round(((currentIdx + 1) / total) * 100);
      fill.style.width = pct + '%';
    }
  }

  function renderCurrentQuestion() {
    if (!activeTest) return;
    stopSpeech();

    const q = activeTest.questions[currentIdx];
    const total = activeTest.questions.length;
    const chosen = answers[currentIdx];
    const isPracticeAnswered = activeMode === 'practice' && chosen !== undefined;
    const isFlagged = flagged.has(currentIdx);

    const letters = ['A', 'B', 'C', 'D'];
    let passageHtml = '';
    if (q.passage) {
      passageHtml = `
        <div class="passage-box">
          ${q.passageTitle ? `<div class="passage-title">${escapeHtml(q.passageTitle)}</div>` : ''}
          <div class="passage-text">${escapeHtml(q.passage)}</div>
        </div>
      `;
    }

    let audioHtml = '';
    if (q.audioText) {
      const playsUsed = audioPlays[q.id] || 0;
      const maxPlays = activeMode === 'exam' ? (activeTest.replayLimit || 2) : 99;
      const remaining = Math.max(0, maxPlays - playsUsed);
      const disabledAttr = activeMode === 'exam' && remaining <= 0 ? 'disabled' : '';
      const playLabel =
        activeMode === 'exam'
          ? (lang === 'bn' ? `অডিও শুনুন (${remaining}/${maxPlays} বাকি)` : `Play German Audio (${remaining}/${maxPlays} left)`)
          : (lang === 'bn' ? 'জার্মান অডিও শুনুন (de-DE)' : 'Play German Audio (de-DE)');

      audioHtml = `
        <div class="audio-box">
          <div class="audio-controls-row">
            <div class="audio-left">
              <button type="button" class="btn btn-gold btn-sm" id="btn-play-audio" ${disabledAttr}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                <span>${playLabel}</span>
              </button>
              <button type="button" class="btn btn-outline-light btn-sm" id="btn-stop-audio">
                ${lang === 'bn' ? 'থামান' : 'Stop'}
              </button>
              ${
                activeMode === 'practice'
                  ? `<button type="button" class="btn btn-outline-light btn-sm" id="btn-speed-audio">${audioSlow ? '0.8× Slow' : '1.0× Normal'}</button>`
                  : ''
              }
            </div>
            <span class="audio-meta" id="audio-status-label">Hören • Deutsch (de-DE)</span>
          </div>
          <button type="button" class="audio-fallback-btn" id="btn-audio-fallback">
            ${
              audioFallbackOpen[q.id]
                ? (lang === 'bn' ? 'টেক্সট স্ক্রিপ্ট লুকান' : 'Hide audio script fallback')
                : (lang === 'bn' ? 'ডিভাইসে অডিও না চললে টেক্সট স্ক্রিপ্ট দেখুন' : 'No German audio on this device? Show listening script')
            }
          </button>
          ${audioFallbackOpen[q.id] ? `<div class="audio-fallback-text">${escapeHtml(q.audioText)}</div>` : ''}
        </div>
      `;
    }

    const optionsHtml = q.options
      .map((opt, idx) => {
        const cls = ['option-btn'];
        if (isPracticeAnswered) {
          if (idx === q.answer) cls.push('is-correct');
          else if (idx === chosen && chosen !== q.answer) cls.push('is-wrong');
        } else if (chosen === idx) {
          cls.push('is-selected');
        }
        return `
          <button type="button" class="${cls.join(' ')}" data-select-opt="${idx}" ${isPracticeAnswered ? 'disabled' : ''}>
            <span class="option-letter">${letters[idx] || idx + 1}</span>
            <span>${escapeHtml(opt)}</span>
          </button>
        `;
      })
      .join('');

    let explanationHtml = '';
    if (isPracticeAnswered) {
      const isCorrect = chosen === q.answer;
      explanationHtml = `
        <div class="explanation-box ${isCorrect ? 'is-right' : 'is-wrong'}">
          <div class="explanation-status" style="color:${isCorrect ? 'var(--mt-success)' : '#B42318'};">
            ${
              isCorrect
                ? (lang === 'bn' ? '✓ সঠিক উত্তর!' : '✓ Correct!')
                : (lang === 'bn'
                    ? `✕ সঠিক উত্তর: ${escapeHtml(q.options[q.answer])}`
                    : `✕ Correct answer: ${escapeHtml(q.options[q.answer])}`)
            }
          </div>
          <div class="explanation-en">${escapeHtml(q.explanation.en)}</div>
          <div class="explanation-bn">${escapeHtml(q.explanation.bn)}</div>
        </div>
      `;
    }

    const stage = document.getElementById('question-stage');
    stage.innerHTML = `
      <div class="question-meta-row">
        <div class="question-badges">
          <span class="q-num-badge">${lang === 'bn' ? `প্রশ্ন ${currentIdx + 1} / ${total}` : `Question ${currentIdx + 1} of ${total}`}</span>
          <span class="q-skill-badge">${escapeHtml(q.skill)}</span>
          ${q.cefr ? `<span class="q-skill-badge">CEFR ${escapeHtml(q.cefr)}</span>` : ''}
        </div>
        <button type="button" class="flag-btn ${isFlagged ? 'is-flagged' : ''}" id="btn-flag-q">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="${isFlagged ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
          <span>${isFlagged ? (lang === 'bn' ? 'ফ্ল্যাগড' : 'Flagged') : (lang === 'bn' ? 'রিভিউ ফ্ল্যাগ' : 'Flag')}</span>
        </button>
      </div>

      ${passageHtml}
      ${audioHtml}

      <h2 class="question-prompt">${escapeHtml(q.prompt)}</h2>
      <div class="options-list">${optionsHtml}</div>
      ${explanationHtml}

      <div class="question-nav-footer">
        <button type="button" class="btn btn-outline-burgundy btn-sm" id="btn-prev-q" ${currentIdx === 0 ? 'disabled' : ''}>
          ${lang === 'bn' ? '← পূর্ববর্তী' : '← Previous'}
        </button>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${
            currentIdx < total - 1
              ? `<button type="button" class="btn btn-burgundy btn-sm" id="btn-next-q">${lang === 'bn' ? 'পরবর্তী প্রশ্ন →' : 'Next Question →'}</button>`
              : `<button type="button" class="btn btn-gold btn-sm" id="btn-finish-q">${lang === 'bn' ? 'ফলাফল দেখুন →' : 'Finish & View Score →'}</button>`
          }
        </div>
      </div>
    `;

    renderNavigator();
  }

  /* ---------- German Speech Playback ---------- */
  function playCurrentAudio() {
    if (!activeTest) return;
    const q = activeTest.questions[currentIdx];
    if (!q || !q.audioText) return;

    const maxPlays = activeMode === 'exam' ? (activeTest.replayLimit || 2) : 99;
    const used = audioPlays[q.id] || 0;
    if (activeMode === 'exam' && used >= maxPlays) return;

    if (!('speechSynthesis' in window)) {
      audioFallbackOpen[q.id] = true;
      renderCurrentQuestion();
      return;
    }

    stopSpeech();
    audioPlays[q.id] = used + 1;

    const utter = new SpeechSynthesisUtterance(q.audioText);
    utter.lang = 'de-DE';
    const voice = pickGermanVoice();
    if (voice) utter.voice = voice;
    utter.rate = activeMode === 'practice' && audioSlow ? 0.78 : 0.96;

    const statusEl = document.getElementById('audio-status-label');
    utter.onstart = () => {
      if (statusEl) statusEl.textContent = lang === 'bn' ? 'চলছে... (Deutsch de-DE)' : 'Playing... (Deutsch de-DE)';
    };
    utter.onend = () => {
      if (statusEl) statusEl.textContent = 'Hören • Deutsch (de-DE)';
      renderCurrentQuestion();
    };
    utter.onerror = () => {
      audioFallbackOpen[q.id] = true;
      renderCurrentQuestion();
    };

    window.speechSynthesis.speak(utter);
    if (activeMode === 'exam') {
      const btn = document.getElementById('btn-play-audio');
      const rem = Math.max(0, maxPlays - audioPlays[q.id]);
      if (btn) {
        const span = btn.querySelector('span');
        if (span) {
          span.textContent =
            lang === 'bn'
              ? `অডিও শুনুন (${rem}/${maxPlays} বাকি)`
              : `Play German Audio (${rem}/${maxPlays} left)`;
        }
        if (rem <= 0) btn.disabled = true;
      }
    }
  }

  /* ---------- Scoring & Placement Analysis ---------- */
  function getGradeBand(pct) {
    if (pct >= 90) return { de: 'Sehr gut', en: 'Exam Ready (Excellent)', bn: 'Sehr gut — পরীক্ষার জন্য সম্পূর্ণ প্রস্তুত' };
    if (pct >= 80) return { de: 'Gut', en: 'Strong Readiness', bn: 'Gut — চমৎকার প্রস্তুতি' };
    if (pct >= 70) return { de: 'Befriedigend', en: 'Passing — Polish Weak Areas', bn: 'Befriedigend — ভালো, দুর্বল দিকগুলো চর্চা করুন' };
    if (pct >= 60) return { de: 'Ausreichend', en: 'Borderline Pass (60% Benchmark)', bn: 'Ausreichend — পাস মার্ক, আরও অনুশীলন প্রয়োজন' };
    return { de: 'Nicht bestanden', en: 'Needs Structured Foundation', bn: 'Nicht bestanden — সুশৃঙ্খল ফাউন্ডেশন প্রয়োজন' };
  }

  function computePlacement(qs) {
    const levels = ['A1', 'A2', 'B1', 'B2', 'C1'];
    const breakdown = {};
    levels.forEach((lv) => { breakdown[lv] = { correct: 0, total: 0 }; });

    qs.forEach((q, idx) => {
      const lv = q.cefr || 'A1';
      if (!breakdown[lv]) breakdown[lv] = { correct: 0, total: 0 };
      breakdown[lv].total += 1;
      if (answers[idx] === q.answer) breakdown[lv].correct += 1;
    });

    let mastered = null;
    for (const lv of levels) {
      const st = breakdown[lv];
      if (st.total > 0 && st.correct / st.total >= 0.75) {
        mastered = lv;
      } else {
        break;
      }
    }

    const recMap = {
      null: { est: 'Pre-A1 (Beginner)', course: 'A1 — Beginner', en: 'Start cleanly from our A1 Beginner cohort (24 live classes, 5 modules).', bn: 'শূন্য থেকে আমাদের A1 বিগিনার ব্যাচে (২৪টি লাইভ ক্লাস, ৫টি মডিউল) শুরু করুন।' },
      A1: { est: 'A1 Mastered', course: 'A2 — Elementary', en: 'Your A1 foundation is solid! You are ready to enroll in A2 Elementary.', bn: 'আপনার A1 ভিত্তি বেশ শক্ত! আপনি A2 এলিমেন্টারি ব্যাচে ভর্তির জন্য প্রস্তুত।' },
      A2: { est: 'A2 Mastered', course: 'B1 — Intermediate', en: 'Strong A2 control! Move into B1 Intermediate for Ausbildung & study readiness.', bn: 'আপনার A2 দক্ষতা ভালো! Ausbildung ও স্টাডি প্রস্তুতির জন্য B1 ব্যাচে যোগ দিন।' },
      B1: { est: 'B1 Mastered', course: 'B2 — Upper Intermediate', en: 'Solid B1 level! Advance to B2 Upper Intermediate for professional & academic fluency.', bn: 'আপনার B1 দক্ষতা চমৎকার! পেশাগত ও একাডেমিক দক্ষতার জন্য B2 ব্যাচে এগিয়ে যান।' },
      B2: { est: 'B2 Mastered', course: 'C1 Coaching (Private Batch)', en: 'Impressive B2 command! Explore C1 Hochschule coaching via our Private Batch.', bn: 'দুর্দান্ত B2 দক্ষতা! আমাদের প্রাইভেট ব্যাচে C1 Hochschule প্রস্তুতি নিতে পারেন।' },
      C1: { est: 'C1 Advanced', course: 'C1 Exam Polishing (Private Batch)', en: 'Excellent C1 mastery! Fine-tune academic writing & speaking for certification.', bn: 'অসাধারণ C1 দক্ষতা! সার্টিফিকেশন পরীক্ষার আগে স্পিকিং ও রাইটিং পলিশ করুন।' }
    };

    return { breakdown, recommendation: recMap[mastered] || recMap.null };
  }

  function submitActiveTest(autoSubmitted) {
    if (!activeTest) return;
    clearTimer();
    stopSpeech();

    const qs = activeTest.questions;
    const total = qs.length;
    let score = 0;
    const skills = {};

    qs.forEach((q, idx) => {
      const sk = q.skill || 'General';
      if (!skills[sk]) skills[sk] = { correct: 0, total: 0 };
      skills[sk].total += 1;
      if (answers[idx] === q.answer) {
        score += 1;
        skills[sk].correct += 1;
      }
    });

    const percent = Math.round((score / total) * 100);
    const gradeObj = getGradeBand(percent);
    const placement = activeTest.isPlacement ? computePlacement(qs) : null;

    const result = {
      test: activeTest,
      mode: activeMode,
      score,
      total,
      percent,
      gradeObj,
      skills,
      placement,
      answers: { ...answers },
      flagged: new Set(flagged),
      autoSubmitted: !!autoSubmitted
    };
    lastResult = result;

    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    saveHistoryEntry({
      testId: activeTest.id,
      levelLabel: activeTest.isPlacement ? 'Placement (A1–C1)' : `${activeTest.level} ${activeTest.access === 'gated_preview' ? 'Preview' : 'Mock'}`,
      mode: activeMode,
      score,
      total,
      percent,
      grade: placement ? placement.recommendation.est : gradeObj.de,
      date: today
    });

    syncAttemptToCloud({
      testId: activeTest.id,
      mode: activeMode,
      score,
      total,
      percent,
      estimatedLevel: placement ? placement.recommendation.est : gradeObj.de,
      sectionScores: placement ? placement.breakdown : skills
    });

    renderHistoryAndBests();
    renderResultsView(result);
    showView('results');
  }

  /* ---------- Render Scorecard & Review ---------- */
  function renderResultsView(res) {
    const container = document.getElementById('results-container');
    if (!container) return;

    const isGated = res.test.access === 'gated_preview' && !isActiveStudent();
    const radius = 64;
    const circ = 2 * Math.PI * radius;
    const dashOffset = circ - (res.percent / 100) * circ;

    // Build Skill Breakdown HTML
    let breakdownHtml = '';
    if (res.placement) {
      breakdownHtml = Object.keys(res.placement.breakdown)
        .map((lv) => {
          const st = res.placement.breakdown[lv];
          const p = st.total ? Math.round((st.correct / st.total) * 100) : 0;
          return `
            <div class="skill-bar-row">
              <div class="skill-bar-head"><span>CEFR ${lv}</span><span>${st.correct}/${st.total} (${p}%)</span></div>
              <div class="skill-bar-track"><div class="skill-bar-fill" style="width:${p}%;"></div></div>
            </div>
          `;
        })
        .join('');
    } else {
      breakdownHtml = Object.keys(res.skills)
        .map((sk) => {
          const st = res.skills[sk];
          const p = st.total ? Math.round((st.correct / st.total) * 100) : 0;
          return `
            <div class="skill-bar-row">
              <div class="skill-bar-head"><span>${escapeHtml(sk)}</span><span>${st.correct}/${st.total} (${p}%)</span></div>
              <div class="skill-bar-track"><div class="skill-bar-fill" style="width:${p}%;"></div></div>
            </div>
          `;
        })
        .join('');
    }

    // Build WhatsApp score share URL
    const skillSummary = Object.keys(res.skills)
      .map((sk) => `${sk}: ${res.skills[sk].correct}/${res.skills[sk].total}`)
      .join(', ');
    const waText = res.placement
      ? `Assalamu Alaikum MEIN TRAUM Team,\nI completed the Quick German Placement Test on meintraumbd.com:\nScore: ${res.score}/${res.total} (${res.percent}%)\nEstimated Level: ${res.placement.recommendation.est}\nRecommended Course: ${res.placement.recommendation.course}\nPlease guide me on the next batch.`
      : `Assalamu Alaikum MEIN TRAUM Team,\nI took the ${res.test.level} ${isGated ? 'Preview' : 'Mock Test'} on meintraumbd.com:\nScore: ${res.score}/${res.total} (${res.percent}% — ${res.gradeObj.de})\nBreakdown: ${skillSummary}\n${isGated ? 'I would like to unlock full ' + res.test.level + ' mock exams & batch details.' : 'Please guide me on my next step!'}`;
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;

    // Right panel: Gated Preview Unlock OR Recommended Next Step
    let rightCardHtml = '';
    if (isGated) {
      rightCardHtml = `
        <div class="gated-unlock-card">
          <span class="access-pill is-preview" style="margin-bottom:10px;display:inline-block;">${lang === 'bn' ? 'পূর্ণাঙ্গ এক্সাম আনলক করুন' : 'MEIN TRAUM Student Access'}</span>
          <h3>${lang === 'bn' ? `পূর্ণাঙ্গ ${res.test.level} মক এক্সাম (২৫ প্রশ্ন) ও শিক্ষকের রিভিউ` : `Unlock Full 25-Question ${res.test.level} Mock Exams`}</h3>
          <p>${escapeHtml(res.test.gatedNotice[lang] || res.test.gatedNotice.en)}</p>
          <div class="gated-unlock-actions">
            <a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-wa btn-sm">${lang === 'bn' ? 'হোয়াটসঅ্যাপে স্কোর ও অ্যাক্সেস চান →' : 'Share Score & Request Access on WhatsApp →'}</a>
            <a href="admission-regular.html" class="btn btn-gold btn-sm">${lang === 'bn' ? 'রেগুলার ব্যাচ ভর্তি' : 'Regular Batch Admission'}</a>
            <a href="admission-private.html" class="btn btn-outline-burgundy btn-sm">${lang === 'bn' ? 'প্রাইভেট ব্যাচ' : 'Private Batch'}</a>
          </div>
        </div>
      `;
    } else {
      const rec = res.placement ? res.placement.recommendation : null;
      rightCardHtml = `
        <div class="gated-unlock-card">
          <span class="access-pill is-free" style="margin-bottom:10px;display:inline-block;">${lang === 'bn' ? 'আপনার পরবর্তী ধাপ' : 'Recommended Next Step'}</span>
          <h3>${
            rec
              ? (lang === 'bn' ? `প্রস্তাবিত কোর্স: ${rec.course}` : `Recommended: ${rec.course}`)
              : (lang === 'bn' ? 'শিক্ষকের সাথে আপনার স্কোর বিশ্লেষণ করুন' : 'Turn Your Score into Exam Confidence')
          }</h3>
          <p>${
            rec
              ? escapeHtml(rec[lang] || rec.en)
              : (lang === 'bn'
                  ? 'আপনার দুর্বল স্কিলগুলো ঠিক করতে এবং আসল Goethe/telc পরীক্ষার আগে স্পিকিং ও রাইটিং প্রস্তুতি নিতে আমাদের ফ্রি ওরিয়েন্টেশনে যুক্ত হোন।'
                  : 'Review your incorrect answers below, practice the Writing Studio, or share your score with our academic team for a free study plan.')
          }</p>
          <div class="gated-unlock-actions">
            <a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-wa btn-sm">${lang === 'bn' ? 'হোয়াটসঅ্যাপে স্কোর শেয়ার করুন →' : 'Share Score on WhatsApp →'}</a>
            <a href="index.html" class="btn btn-gold btn-sm">${lang === 'bn' ? 'ফ্রি ওরিয়েন্টেশন বুক করুন' : 'Book Free Orientation'}</a>
            <a href="admission-regular.html" class="btn btn-outline-burgundy btn-sm">${lang === 'bn' ? 'ভর্তি ফরম' : 'Apply for Batch'}</a>
          </div>
        </div>
      `;
    }

    // Filterable Answer Review
    const reviewItems = res.test.questions
      .map((q, idx) => ({ q, idx, chosen: res.answers[idx], correct: res.answers[idx] === q.answer, isFlagged: res.flagged.has(idx) }))
      .filter((item) => {
        if (reviewFilter === 'wrong') return !item.correct;
        if (reviewFilter === 'flagged') return item.isFlagged;
        return true;
      });

    const reviewHtml = reviewItems.length
      ? reviewItems
          .map((item) => {
            const q = item.q;
            const userAnsText =
              item.chosen !== undefined
                ? escapeHtml(q.options[item.chosen])
                : `<em style="color:var(--mt-muted);">${lang === 'bn' ? 'উত্তর দেওয়া হয়নি' : 'Not answered'}</em>`;
            return `
              <article class="review-item ${item.correct ? 'is-correct' : 'is-wrong'}">
                <div class="question-badges">
                  <span class="q-num-badge">#${item.idx + 1}</span>
                  <span class="q-skill-badge">${escapeHtml(q.skill)}</span>
                  ${q.cefr ? `<span class="q-skill-badge">${escapeHtml(q.cefr)}</span>` : ''}
                  <span style="font-size:0.78rem;font-weight:700;color:${item.correct ? 'var(--mt-success)' : '#B42318'};">
                    ${item.correct ? (lang === 'bn' ? '✓ সঠিক' : '✓ Correct') : (lang === 'bn' ? '✕ ভুল' : '✕ Incorrect')}
                  </span>
                </div>
                ${q.audioText ? `<div class="passage-box" style="margin-top:10px;margin-bottom:8px;"><div class="passage-title">Hören Transcript</div><div class="passage-text">${escapeHtml(q.audioText)}</div></div>` : ''}
                <div class="review-q-title">${escapeHtml(q.prompt)}</div>
                <div class="review-answers">
                  <span><strong>${lang === 'bn' ? 'আপনার উত্তর:' : 'Your answer:'}</strong> ${userAnsText}</span>
                  ${!item.correct ? `<span style="color:var(--mt-success);"><strong>${lang === 'bn' ? 'সঠিক উত্তর:' : 'Correct answer:'}</strong> ${escapeHtml(q.options[q.answer])}</span>` : ''}
                </div>
                <div class="explanation-en">${escapeHtml(q.explanation.en)}</div>
                <div class="explanation-bn">${escapeHtml(q.explanation.bn)}</div>
              </article>
            `;
          })
          .join('')
      : `<p style="font-size:0.88rem;color:var(--mt-muted);padding:12px 0;">${lang === 'bn' ? 'এই ফিল্টারে কোনো প্রশ্ন নেই!' : 'No questions match this filter!'}</p>`;

    const headlineText = res.placement
      ? (lang === 'bn' ? `আনুমানিক লেভেল: ${res.placement.recommendation.est}` : `Estimated Level: ${res.placement.recommendation.est}`)
      : (lang === 'bn' ? res.gradeObj.bn : `${res.gradeObj.de} — ${res.gradeObj.en}`);

    container.innerHTML = `
      <div class="scorecard-hero">
        <div class="score-ring-wrap">
          <svg width="150" height="150" viewBox="0 0 150 150" aria-hidden="true">
            <circle cx="75" cy="75" r="${radius}" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="11" />
            <circle cx="75" cy="75" r="${radius}" fill="none" stroke="#D4AF37" stroke-width="11"
              stroke-linecap="round"
              stroke-dasharray="${circ}"
              stroke-dashoffset="${dashOffset}"
              transform="rotate(-90 75 75)" />
          </svg>
          <div class="score-ring-center">
            <span class="score-ring-pct">${res.percent}%</span>
            <span class="score-ring-raw">${res.score} / ${res.total}</span>
          </div>
        </div>
        <div>
          <span class="grade-pill">${escapeHtml(res.test.title[lang] || res.test.title.en)}${res.autoSubmitted ? ' • Auto-Submitted' : ''}</span>
          <h2>${escapeHtml(headlineText)}</h2>
          <p>${
            lang === 'bn'
              ? 'Goethe / telc পাস বেঞ্চমার্ক সাধারণত ৬০%। নিচে আপনার প্রতিটি স্কিলের বিস্তারিত বিশ্লেষণ এবং ইংরেজি + বাংলা ব্যাখ্যা দেখুন।'
              : 'Standard Goethe / telc pass benchmark is 60%. Review your skill breakdown and English + বাংলা explanations below.'
          }</p>
          <div class="scorecard-actions">
            <button type="button" class="btn btn-gold btn-sm" data-start-test="${res.test.id}" data-mode="${res.mode}">
              ${lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Retake Test'}
            </button>
            ${
              res.test.writing
                ? `<button type="button" class="btn btn-outline-light btn-sm" data-open-writing="${res.test.id}">${lang === 'bn' ? 'রাইটিং স্টুডিও অনুশীলন →' : 'Practice Writing Studio →'}</button>`
                : ''
            }
            <button type="button" class="btn btn-outline-light btn-sm" id="btn-results-hub">
              ${lang === 'bn' ? '← সব টেস্টে ফিরুন' : '← All Tests'}
            </button>
          </div>
        </div>
      </div>

      <div class="results-two-col">
        <div class="result-panel">
          <h3>${res.placement ? (lang === 'bn' ? 'CEFR লেভেল অনুযায়ী দক্ষতা' : 'CEFR Level Mastery') : (lang === 'bn' ? 'স্কিল অনুযায়ী ফলাফল' : 'Skill Breakdown')}</h3>
          ${breakdownHtml}
        </div>
        ${rightCardHtml}
      </div>

      <div class="result-panel">
        <div class="review-head">
          <h3 style="margin-bottom:0;">${lang === 'bn' ? 'বিস্তারিত উত্তর পর্যালোচনা (EN + বাংলা)' : 'Detailed Answer Review (EN + বাংলা)'}</h3>
          <div class="review-filters">
            <button type="button" class="filter-chip ${reviewFilter === 'all' ? 'is-active' : ''}" data-review-filter="all">${lang === 'bn' ? 'সব প্রশ্ন' : 'All'} (${res.total})</button>
            <button type="button" class="filter-chip ${reviewFilter === 'wrong' ? 'is-active' : ''}" data-review-filter="wrong">${lang === 'bn' ? 'শুধু ভুল' : 'Incorrect'} (${res.total - res.score})</button>
            <button type="button" class="filter-chip ${reviewFilter === 'flagged' ? 'is-active' : ''}" data-review-filter="flagged">${lang === 'bn' ? 'ফ্ল্যাগড' : 'Flagged'} (${res.flagged.size})</button>
          </div>
        </div>
        ${reviewHtml}
      </div>
    `;
  }

  /* ---------- Schreiben (Writing Studio) ---------- */
  async function renderWritingStudio(levelId) {
    activeWritingId = ['a1', 'a2', 'b1', 'b2', 'c1'].includes(levelId) ? levelId : 'a1';
    document.querySelectorAll('[data-writing-lvl]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.writingLvl === activeWritingId);
    });

    const stage = document.getElementById('writing-stage');
    if (!stage) return;

    try {
      const bank = await loadTestBank(activeWritingId);
      const w = bank.writing;
      if (!w) return;

      const rubricHtml = w.rubric
        .map(
          (item, idx) => `
        <li>
          <label class="rubric-item">
            <input type="checkbox" class="rubric-check" data-rubric-idx="${idx}" />
            <span>${escapeHtml(item[lang] || item.en)}</span>
          </label>
        </li>`
        )
        .join('');

      stage.innerHTML = `
        <div class="writing-shell">
          <div class="result-panel">
            <span class="q-skill-badge" style="margin-bottom:10px;display:inline-block;">Schreiben • ${bank.level}</span>
            <h3 style="font-size:1.15rem;margin-bottom:8px;">${escapeHtml(w.title[lang] || w.title.en)}</h3>
            <div class="passage-box" style="margin-bottom:16px;">
              <div class="passage-text">${escapeHtml(w.prompt[lang] || w.prompt.en)}</div>
            </div>
            <label for="writing-input" style="display:block;font-size:0.82rem;font-weight:700;color:var(--mt-burgundy);margin-bottom:6px;">
              ${lang === 'bn' ? 'আপনার জার্মান উত্তর এখানে লিখুন:' : 'Write your German response below:'}
            </label>
            <textarea id="writing-input" class="writing-textarea" placeholder="Sehr geehrte... / Hallo..."></textarea>
            <div class="word-counter-bar">
              <span id="writing-word-count" style="color:var(--mt-burgundy);">0 ${lang === 'bn' ? 'শব্দ' : 'words'}</span>
              <span style="color:var(--mt-muted);">${lang === 'bn' ? 'লক্ষ্য শব্দসংখ্যা' : 'Target'}: ${w.targetMinWords}–${w.targetMaxWords} ${lang === 'bn' ? 'শব্দ' : 'words'}</span>
            </div>
            <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap;">
              <button type="button" class="btn btn-burgundy btn-sm" id="btn-toggle-model">
                ${lang === 'bn' ? 'Band-A মডেল উত্তর দেখুন' : 'Show Band-A Model Answer'}
              </button>
              <button type="button" class="btn btn-wa btn-sm" id="btn-wa-writing">
                ${lang === 'bn' ? 'হোয়াটসঅ্যাপে ফিডব্যাকের জন্য পাঠান →' : 'Send to WhatsApp for Instructor Feedback →'}
              </button>
            </div>
            <div id="writing-model-wrap" style="display:none;">
              <div class="model-answer-box">${escapeHtml(w.modelAnswer)}</div>
              <p style="font-size:0.82rem;color:var(--mt-burgundy);margin-top:8px;"><strong>${lang === 'bn' ? 'মডেল নোট:' : 'Model Note:'}</strong> ${escapeHtml(w.modelNote[lang] || w.modelNote.en)}</p>
            </div>
          </div>

          <aside class="result-panel">
            <h3>${lang === 'bn' ? 'CEFR সেলফ-চেক রুব্রিক' : 'CEFR Self-Check Rubric'}</h3>
            <p style="font-size:0.82rem;color:var(--mt-muted);margin-bottom:8px;">
              ${lang === 'bn' ? 'লেখা শেষে প্রতিটি পয়েন্ট যাচাই করে টিক দিন:' : 'Check off each exam criterion after writing your draft:'}
            </p>
            <ul class="rubric-list">${rubricHtml}</ul>
            <div class="skill-bar-head">
              <span>${lang === 'bn' ? 'রুব্রিক প্রস্তুতি' : 'Rubric Readiness'}</span>
              <strong id="rubric-score-pct" style="color:var(--mt-burgundy);">0%</strong>
            </div>
            <div class="skill-bar-track"><div class="skill-bar-fill" id="rubric-score-bar" style="width:0%;"></div></div>
          </aside>
        </div>
      `;

      const textarea = document.getElementById('writing-input');
      const countEl = document.getElementById('writing-word-count');
      textarea.addEventListener('input', () => {
        const words = textarea.value.trim().split(/\s+/).filter(Boolean).length;
        const inRange = words >= w.targetMinWords && words <= w.targetMaxWords;
        countEl.textContent = `${words} ${lang === 'bn' ? 'শব্দ' : 'words'}${inRange ? (lang === 'bn' ? ' ✓ সঠিক সীমায়' : ' ✓ On target') : ''}`;
        countEl.style.color = inRange ? 'var(--mt-success)' : 'var(--mt-burgundy)';
      });

      document.getElementById('btn-toggle-model').addEventListener('click', (e) => {
        const box = document.getElementById('writing-model-wrap');
        const showing = box.style.display !== 'none';
        box.style.display = showing ? 'none' : 'block';
        e.currentTarget.textContent = showing
          ? (lang === 'bn' ? 'Band-A মডেল উত্তর দেখুন' : 'Show Band-A Model Answer')
          : (lang === 'bn' ? 'মডেল উত্তর লুকান' : 'Hide Model Answer');
      });

      document.getElementById('btn-wa-writing').addEventListener('click', () => {
        const draft = textarea.value.trim();
        const msg = draft
          ? `Assalamu Alaikum MEIN TRAUM Team,\nI practiced the ${bank.level} Writing Studio task on meintraumbd.com. Could you review my draft?\n\n${draft}`
          : `Assalamu Alaikum MEIN TRAUM Team,\nI would like guidance on ${bank.level} German Writing (Schreiben) exam preparation.`;
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      });

      stage.querySelectorAll('.rubric-check').forEach((cb) => {
        cb.addEventListener('change', () => {
          const all = stage.querySelectorAll('.rubric-check');
          const checked = stage.querySelectorAll('.rubric-check:checked').length;
          const pct = Math.round((checked / all.length) * 100);
          document.getElementById('rubric-score-pct').textContent = pct + '%';
          document.getElementById('rubric-score-bar').style.width = pct + '%';
        });
      });
    } catch (_) {
      stage.innerHTML = '<p style="color:#B42318;">Could not load Writing Studio prompt.</p>';
    }
  }

  /* ---------- Event Delegation ---------- */
  document.addEventListener('click', (e) => {
    const langBtn = e.target.closest('[data-lang-btn]');
    if (langBtn) {
      applyLanguage(langBtn.dataset.langBtn);
      return;
    }

    const startBtn = e.target.closest('[data-start-test]');
    if (startBtn) {
      startTest(startBtn.dataset.startTest, startBtn.dataset.mode || 'practice');
      return;
    }

    const writingOpen = e.target.closest('[data-open-writing]');
    if (writingOpen) {
      showView('writing');
      renderWritingStudio(writingOpen.dataset.openWriting);
      return;
    }

    const writingTab = e.target.closest('[data-writing-lvl]');
    if (writingTab) {
      renderWritingStudio(writingTab.dataset.writingLvl);
      return;
    }

    const optBtn = e.target.closest('[data-select-opt]');
    if (optBtn && activeTest) {
      const idx = Number(optBtn.dataset.selectOpt);
      if (activeMode === 'practice' && answers[currentIdx] !== undefined) return;
      answers[currentIdx] = idx;
      renderCurrentQuestion();
      return;
    }

    const jumpBtn = e.target.closest('[data-jump-q]');
    if (jumpBtn && activeTest) {
      currentIdx = Number(jumpBtn.dataset.jumpQ);
      renderCurrentQuestion();
      return;
    }

    if (e.target.closest('#btn-prev-q') && currentIdx > 0) {
      currentIdx -= 1;
      renderCurrentQuestion();
      return;
    }

    if (e.target.closest('#btn-next-q') && activeTest && currentIdx < activeTest.questions.length - 1) {
      currentIdx += 1;
      renderCurrentQuestion();
      return;
    }

    if (e.target.closest('#btn-finish-q') || e.target.closest('#btn-submit-top')) {
      submitActiveTest(false);
      return;
    }

    if (e.target.closest('#btn-flag-q')) {
      if (flagged.has(currentIdx)) flagged.delete(currentIdx);
      else flagged.add(currentIdx);
      renderCurrentQuestion();
      return;
    }

    if (e.target.closest('#btn-play-audio')) {
      playCurrentAudio();
      return;
    }

    if (e.target.closest('#btn-stop-audio')) {
      stopSpeech();
      return;
    }

    if (e.target.closest('#btn-speed-audio')) {
      audioSlow = !audioSlow;
      renderCurrentQuestion();
      return;
    }

    if (e.target.closest('#btn-audio-fallback') && activeTest) {
      const q = activeTest.questions[currentIdx];
      audioFallbackOpen[q.id] = !audioFallbackOpen[q.id];
      renderCurrentQuestion();
      return;
    }

    if (e.target.closest('#btn-exit-test') || e.target.closest('#btn-results-hub') || e.target.closest('#btn-writing-back')) {
      showView('hub');
      return;
    }

    const filterChip = e.target.closest('[data-review-filter]');
    if (filterChip && lastResult) {
      reviewFilter = filterChip.dataset.reviewFilter;
      renderResultsView(lastResult);
      return;
    }

    if (e.target.closest('#btn-clear-history')) {
      try { localStorage.removeItem(STORAGE_HISTORY_KEY); } catch (_) {}
      renderHistoryAndBests();
    }
  });

  /* ---------- Keyboard Shortcuts in Exam Runner ---------- */
  document.addEventListener('keydown', (e) => {
    if (!document.getElementById('view-runner').classList.contains('is-active') || !activeTest) return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;

    const keyNum = Number(e.key);
    const q = activeTest.questions[currentIdx];
    if (keyNum >= 1 && keyNum <= q.options.length) {
      if (activeMode === 'practice' && answers[currentIdx] !== undefined) return;
      answers[currentIdx] = keyNum - 1;
      renderCurrentQuestion();
    } else if (e.key === 'ArrowRight' && currentIdx < activeTest.questions.length - 1) {
      currentIdx += 1;
      renderCurrentQuestion();
    } else if (e.key === 'ArrowLeft' && currentIdx > 0) {
      currentIdx -= 1;
      renderCurrentQuestion();
    }
  });

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', async () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }

    let savedLang = 'bn';
    try {
      const stored = localStorage.getItem(STORAGE_LANG_KEY);
      if (stored === 'en' || stored === 'bn') savedLang = stored;
    } catch (_) {}

    applyLanguage(savedLang);
    await initSupabaseStudentState();

    // Support URL params like tests.html?level=a1&mode=exam or tests.html?writing=b1
    const params = new URLSearchParams(window.location.search);
    const lvlParam = (params.get('level') || '').toLowerCase();
    const modeParam = (params.get('mode') || 'practice').toLowerCase();
    const writingParam = (params.get('writing') || '').toLowerCase();

    if (writingParam && ['a1', 'a2', 'b1', 'b2', 'c1'].includes(writingParam)) {
      showView('writing');
      renderWritingStudio(writingParam);
    } else if (lvlParam && ['placement', 'a1', 'a2', 'b1', 'b2', 'c1'].includes(lvlParam)) {
      startTest(lvlParam, modeParam);
    }
  });
})();
