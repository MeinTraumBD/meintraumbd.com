/* ==========================================================================
   MEIN TRAUM German Language Centre — Interactive UI Controller
   Handles View Routing (Home / Courses / Student Portal), Bilingual Toggle,
   CEFR Course Syllabus Inspection, Portal Sub-views, Daily Quiz, and Modals.
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- Course Syllabus Data (Grounded in Orientation Deck) ---------- */
  const COURSE_DATA = {
    A1: {
      level: 'A1',
      title: 'A1 — Beginner (Start Deutsch 1)',
      subtitle: 'Complete foundation in German reading, writing, listening, and everyday speaking.',
      format: '24 Live Classes • Daily 15-MCQ Quiz • PDF Notes & Recordings',
      outcome: 'Introduce yourself, ask & answer daily questions, write simple emails, and prepare for the Goethe-Zertifikat A1 exam format.',
      modules: [
        {
          name: 'Module 1 — Foundations',
          topics: 'German Alphabet & pronunciation, Numbers 1–100, core verbs sein & haben, Possessive Articles.'
        },
        {
          name: 'Module 2 — Daily Communication',
          topics: 'Self-introduction, meeting people, regular/irregular verb conjugation, definite & indefinite articles.'
        },
        {
          name: 'Module 3 — Grammar Essentials',
          topics: 'Nominativ & Akkusativ cases, telling time (Uhrzeit), Modal Verbs, and Separable Verbs.'
        },
        {
          name: 'Module 4 — Practical German',
          topics: 'Everyday email writing, Imperative mood, essential Prepositions, and Perfekt (past tense).'
        },
        {
          name: 'Module 5 — Revision & Exam Preparation',
          topics: 'Guided speaking practice, intensive grammar revision, Goethe A1 exam format, and model test assessment.'
        }
      ],
      includes: [
        '24 Live Interactive Online Classes',
        'Dedicated Speaking & Pronunciation Practice',
        'Daily 15-MCQ Vocabulary & Grammar Quiz',
        'Structured PDF Study Notes & Class Recordings',
        'Weekly Assessment & Instructor Feedback'
      ]
    },
    A2: {
      level: 'A2',
      title: 'A2 — Elementary (Goethe-Zertifikat A2)',
      subtitle: 'Build fluency for daily conversations, routine work/study topics, and structured German sentences.',
      format: 'Live Online Cohort • Speaking Labs • Weekly Assessments',
      outcome: 'Handle everyday situations in Germany—shopping, appointments, family, study background, and short written messages.',
      modules: [
        {
          name: 'Module 1 — Expanding Everyday Expression',
          topics: 'Dative case, two-way prepositions (Wechselpräpositionen), and reflexive verbs in daily routines.'
        },
        {
          name: 'Module 2 — Connecting Ideas Clearly',
          topics: 'Subordinate clauses (weil, dass, wenn, obwohl) and accurate German word order.'
        },
        {
          name: 'Module 3 — Past Narratives & Future Plans',
          topics: 'Präteritum of modal verbs, Perfekt fluency, comparisons, and expressing polite requests.'
        },
        {
          name: 'Module 4 — Exam & Real-Life Practice',
          topics: 'Structured speaking dialogues, listening drills, formal/informal writing, and Goethe A2 model tests.'
        }
      ],
      includes: [
        'Live Interactive Classes with Instructor Feedback',
        'Guided Partner Speaking Practice',
        'Daily Vocabulary & Quiz Reinforcements',
        'Portal Access to Recordings & PDF Handouts',
        'Goethe-Zertifikat A2 Model Practice'
      ]
    },
    B1: {
      level: 'B1',
      title: 'B1 — Intermediate (Ausbildung & Career Readiness)',
      subtitle: 'Independent German communication for university pathways, Ausbildung interviews, and workplace contexts.',
      format: 'Live Online Cohort • Intensive Speaking • Exam Simulation',
      outcome: 'Express opinions clearly, follow workplace/academic discussions, write formal letters, and prepare for B1 certification.',
      modules: [
        {
          name: 'Module 1 — Complex Sentence Architecture',
          topics: 'Relative clauses, infinitive clauses (um...zu, ohne...zu), and Konjunktiv II for polite & hypothetical speech.'
        },
        {
          name: 'Module 2 — Academic & Workplace German',
          topics: 'Passive voice (Passiv), structured argumentation, presentation skills, and professional correspondence.'
        },
        {
          name: 'Module 3 — Listening & Reading Strategy',
          topics: 'Authentic German news, announcements, interviews, and detailed comprehension techniques.'
        },
        {
          name: 'Module 4 — Full B1 Certification Prep',
          topics: 'All four Goethe/TELC B1 modules (Lesen, Hören, Schreiben, Sprechen) with instructor scoring feedback.'
        }
      ],
      includes: [
        'Live Cohort Instruction & Speaking Workshops',
        'Ausbildung & Interview Communication Drills',
        'Structured Weekly Writing & Listening Reviews',
        'Full Portal Archive of Notes & Recordings',
        '4-Skill B1 Mock Examinations'
      ]
    },
    B2: {
      level: 'B2',
      title: 'B2 — Upper Intermediate (Academic & Professional)',
      subtitle: 'High-proficiency German for healthcare, engineering, higher education, and skilled careers in Germany.',
      format: 'Live Online Cohort • Advanced Discussion • Exam Coaching',
      outcome: 'Understand complex technical/academic texts, debate fluently, and communicate naturally in professional German settings.',
      modules: [
        {
          name: 'Module 1 — Nuanced Expression & Style',
          topics: 'Nominalization, extended participial attributes, subjunctive I (indirect speech), and cohesive connectors.'
        },
        {
          name: 'Module 2 — Professional & Academic Discourse',
          topics: 'Delivering structured presentations, debating abstract topics, and summarizing complex articles.'
        },
        {
          name: 'Module 3 — Domain-Focused Vocabulary',
          topics: 'Workplace communication for healthcare, IT/engineering, and university seminar participation.'
        },
        {
          name: 'Module 4 — B2 Exam Mastery',
          topics: 'Timed exam simulations, writing critique, and high-fluency speaking evaluation.'
        }
      ],
      includes: [
        'Advanced Live Discussion & Debate Sessions',
        'Individualized Writing & Pronunciation Feedback',
        'Curated B2 Reading & Listening Vault',
        'Recorded Sessions & Revision PDF Packs',
        'Goethe / TELC B2 Exam Strategy Coaching'
      ]
    }
  };

  /* ---------- Sample Interactive Daily Quiz (Portal Preview) ---------- */
  const SAMPLE_QUIZ = [
    {
      q: '1. Choose the correct verb form: "Ich ___ aus Bangladesch."',
      options: ['komme', 'kommst', 'kommt', 'kommen'],
      answer: 0,
      note: 'With "ich", regular verbs take the "-e" ending: ich komme.'
    },
    {
      q: '2. Which article is correct for "Buch" (book) in Nominativ?',
      options: ['der Buch', 'die Buch', 'das Buch', 'den Buch'],
      answer: 2,
      note: '"Buch" is neuter -> das Buch.'
    },
    {
      q: '3. Select the correct Akkusativ sentence: "I have a brother."',
      options: ['Ich habe ein Bruder.', 'Ich habe einen Bruder.', 'Ich habe einem Bruder.', 'Ich habe eine Bruder.'],
      answer: 1,
      note: 'Masculine nouns change "ein" to "einen" in the Akkusativ case.'
    },
    {
      q: '4. What is the polite way to ask someone’s name in German?',
      options: ['Wie heißt du?', 'Wie heißen Sie?', 'Wo wohnen Sie?', 'Wer bist du?'],
      answer: 1,
      note: '"Wie heißen Sie?" uses the formal "Sie" form.'
    }
  ];

  /* ---------- Bilingual Copy Map (BN default + EN option) ---------- */
  const COPY = {
    bn: {
      heroLine1: 'জার্মান শিখুন',
      heroLine2: 'ঘরে বসেই',
      heroSub: 'বাংলাদেশ থেকে অনলাইনে A1 থেকে B2 পর্যন্ত জার্মান ভাষার পূর্ণাঙ্গ কোর্স, দক্ষ শিক্ষক, প্র্যাকটিস এবং জার্মানিতে পড়াশোনা ও Ausbildung-এর দিকনির্দেশনা।',
      ctaCourses: 'কোর্সসমূহ দেখুন',
      ctaOrientation: 'ফ্রি ওরিয়েন্টেশন',
      coursesSub: 'আপনার লক্ষ্য ও বর্তমান দক্ষতা অনুযায়ী সঠিক জার্মান কোর্সটি নির্বাচন করুন।',
      navHome: 'হোম',
      navCourses: 'কোর্সসমূহ',
      navMockTests: 'মক টেস্ট',
      footerMockTests: 'মক টেস্ট ও প্র্যাকটিস (A1–C1)',
      coursesTakeTest: 'ফ্রি লেভেল ও মক টেস্ট দিন (A1–C1) →',
      navAllCourses: 'সকল কোর্স (A1–B2)',
      navCourseA1: 'বিগিনার (A1)',
      navCourseA2: 'এলিমেন্টারি (A2)',
      navCourseB1: 'ইন্টারমিডিয়েট (B1)',
      navCourseB2: 'আপার ইন্টারমিডিয়েট (B2)',
      navLearning: 'শিক্ষণ পদ্ধতি',
      navGuidance: 'জার্মানি গাইডেন্স',
      navAbout: 'আমাদের সম্পর্কে',
      navAboutInstructor: 'আমাদের সম্পর্কে ও শিক্ষক',
      navContact: 'যোগাযোগ',
      navPortalPreview: 'স্টুডেন্ট পোর্টাল (প্রিভিউ)',
      btnLogin: 'লগইন',
      btnStudentLogin: 'স্টুডেন্ট লগইন',
      btnFreeOrientation: 'ফ্রি ওরিয়েন্টেশন',
      btnOrientationShort: 'ওরিয়েন্টেশন',
      drawerCall: 'কল: +880 1990-949332',
      drawerWhatsapp: 'হোয়াটসঅ্যাপ',
      oriTitle: 'ফ্রি ওরিয়েন্টেশন রেজিস্ট্রেশন',
      oriSubtitle: 'আজ কোনো পেমেন্টের প্রয়োজন নেই • ৫-ধাপে গাইডেড ভর্তি',
      oriLabelName: 'পূর্ণ নাম',
      oriLabelPhone: 'ফোন / হোয়াটসঅ্যাপ',
      oriLabelEmail: 'ইমেইল',
      oriOptional: '(ঐচ্ছিক)',
      oriLabelLevel: 'লক্ষ্য জার্মান লেভেল',
      oriLabelGoal: 'মূল লক্ষ্য',
      oriLabelBatch: 'পছন্দের ব্যাচ (বাংলাদেশ সময় / GMT+6)',
      oriSubmitBtn: 'ফ্রি ওরিয়েন্টেশন কলের অনুরোধ করুন →',
      oriWhatsappBtn: 'অথবা হোয়াটসঅ্যাপে তথ্য পাঠান (+880 1990-949332)',
      btnAdmissionForm: 'ভর্তি ফরম (রেগুলার / প্রাইভেট) →',
      footerAdmission: 'ভর্তি ফরম (রেগুলার ও প্রাইভেট)',
      admModalTitle: 'অফিশিয়াল ভর্তি ফরম নির্বাচন করুন',
      admModalSubtitle: 'আপনার শেখার ধরন অনুযায়ী রেগুলার ব্যাচ অথবা প্রাইভেট ব্যাচ বেছে নিন',
      admRegBadge: 'সর্বাধিক জনপ্রিয়',
      admRegTitle: 'রেগুলার ব্যাচ ভর্তি',
      admRegDesc: 'সুশৃঙ্খল লাইভ গ্রুপ ক্লাস (A1–B2 ও A1+A2 কম্বো) নির্দিষ্ট সময়সূচী অনুযায়ী।',
      admRegF1: 'শনি–সোম–বুধ অথবা রবি–মঙ্গল–বৃহঃ লাইভ ক্লাস',
      admRegF2: 'স্পিকিং প্র্যাকটিস, ডেইলি কুইজ ও সাপ্তাহিক অ্যাসেসমেন্ট',
      admRegF3: 'ক্লাস রেকর্ডিং, PDF নোটস ও স্টুডেন্ট পোর্টাল অ্যাক্সেস',
      admRegBtn: 'রেগুলার ব্যাচ ফরম খুলুন →',
      admPrivBadge: '1-ON-1 ও কাস্টম',
      admPrivTitle: 'প্রাইভেট ব্যাচ ভর্তি',
      admPrivDesc: 'ব্যক্তিগত শিক্ষক ও আপনার সুবিধামতো দিন-সময়ে কাস্টমাইজড প্রাইভেট কোচিং।',
      admPrivF1: '1-on-1 একক অথবা ২–৪ জনের নিজস্ব প্রাইভেট গ্রুপ',
      admPrivF2: 'বাংলাদেশ ও আন্তর্জাতিক টাইম জোন অনুযায়ী ফ্লেক্সিবল সময়',
      admPrivF3: 'ফাস্ট-ট্র্যাক কমপ্লিশন অথবা Goethe / telc পরীক্ষার বিশেষ প্রস্তুতি',
      admPrivBtn: 'প্রাইভেট ব্যাচ ফরম খুলুন →',
      admFooterHint: 'কোন ব্যাচ আপনার জন্য উপযুক্ত বুঝতে পারছেন না?',
      admFooterOrientation: 'আগে ফ্রি ওরিয়েন্টেশন বুক করুন →',
      heroMicroNote: 'লাইভ অনলাইন ক্লাস • ফ্রি ওরিয়েন্টেশনে কোনো ফি নেই',
      trustLive: 'লাইভ অনলাইন ক্লাস',
      trustSpeaking: 'স্পিকিং প্র্যাকটিস',
      trustInstructors: 'অভিজ্ঞ শিক্ষক',
      trustQuiz: 'ডেইলি কুইজ ও সাপ্তাহিক মূল্যায়ন',
      trustRecordings: 'রেকর্ডেড ক্লাস ও PDF নোটস',
      trustGuidance: 'জার্মানি ক্যারিয়ার ও Ausbildung গাইডেন্স'
    },
    en: {
      heroLine1: 'Learn German',
      heroLine2: 'From Home',
      heroSub: 'Structured online German courses from A1 to B2 in Bangladesh — with live classes, speaking practice, experienced instructors, and Germany study & Ausbildung guidance.',
      ctaCourses: 'Explore Courses',
      ctaOrientation: 'Free Orientation',
      coursesSub: 'Choose the right CEFR German course based on your current level and goal.',
      navHome: 'Home',
      navCourses: 'Courses',
      navMockTests: 'Mock Tests',
      footerMockTests: 'Mock Tests & Practice (A1–C1)',
      coursesTakeTest: 'Take Free Level & Mock Test (A1–C1) →',
      navAllCourses: 'All Courses (A1–B2)',
      navCourseA1: 'Beginner',
      navCourseA2: 'Elementary',
      navCourseB1: 'Intermediate',
      navCourseB2: 'Upper Intermediate',
      navLearning: 'Learning System',
      navGuidance: 'Germany Guidance',
      navAbout: 'About',
      navAboutInstructor: 'About & Instructor',
      navContact: 'Contact',
      navPortalPreview: 'Student Portal (Preview)',
      btnLogin: 'Login',
      btnStudentLogin: 'Student Login',
      btnFreeOrientation: 'Free Orientation',
      btnOrientationShort: 'Orientation',
      drawerCall: 'Call: +880 1990-949332',
      drawerWhatsapp: 'WhatsApp',
      oriTitle: 'Free Orientation Registration',
      oriSubtitle: 'No Payment Required Today • 5-Step Guided Admission',
      oriLabelName: 'Full Name',
      oriLabelPhone: 'Phone / WhatsApp',
      oriLabelEmail: 'Email',
      oriOptional: '(Optional)',
      oriLabelLevel: 'Target German Level',
      oriLabelGoal: 'Primary Goal',
      oriLabelBatch: 'Preferred Batch (BDT / GMT+6)',
      oriSubmitBtn: 'Request Free Orientation Call →',
      oriWhatsappBtn: 'Or Send Details via WhatsApp (+880 1990-949332)',
      btnAdmissionForm: 'Admission Form (Regular / Private) →',
      footerAdmission: 'Admission Forms (Regular & Private)',
      admModalTitle: 'Choose Your Admission Form',
      admModalSubtitle: 'Select Regular Live Group Batch or Personalized Private Batch',
      admRegBadge: 'MOST POPULAR',
      admRegTitle: 'Regular Batch Admission',
      admRegDesc: 'Structured live group cohorts (A1–B2 & A1+A2 Combo) on fixed weekly schedules.',
      admRegF1: 'Sat–Mon–Wed or Sun–Tue–Thu live evening & morning slots',
      admRegF2: 'Guided speaking practice, daily quizzes & weekly assessments',
      admRegF3: 'Class recordings, PDF study notes & Student Portal access',
      admRegBtn: 'Open Regular Batch Form →',
      admPrivBadge: '1-ON-1 / CUSTOM',
      admPrivTitle: 'Private Batch Admission',
      admPrivDesc: 'Dedicated instructor with flexible scheduling tailored to your pace & deadline.',
      admPrivF1: '1-on-1 individual or 2–4 student custom mini-group',
      admPrivF2: 'Flexible days & Bangladesh / European / Global timezones',
      admPrivF3: 'Fast-track completion or targeted Goethe / telc exam prep',
      admPrivBtn: 'Open Private Batch Form →',
      admFooterHint: 'Not sure which batch fits you best?',
      admFooterOrientation: 'Book a Free Orientation first →',
      heroMicroNote: 'Live Online Cohorts • Free Orientation, No Payment Required',
      trustLive: 'Live Online Classes',
      trustSpeaking: 'Speaking Practice',
      trustInstructors: 'Experienced Instructors',
      trustQuiz: 'Daily Quiz & Weekly Assessment',
      trustRecordings: 'Recorded Classes & PDF Notes',
      trustGuidance: 'Germany Career & Ausbildung Guidance'
    }
  };

  /* ---------- Official Admission Forms (Regular & Private Batch) ----------
     Live MEIN TRAUM admission pages on meintraumbd.com (dual-wired to Google
     Sheets CRM + meintraumbd@gmail.com). You can also swap in Google Form URLs anytime. */
  const ADMISSION_FORMS = {
    regular: 'admission-regular.html',
    private: 'admission-private.html'
  };

  let currentLang = 'bn';
  let currentView = 'home';
  let currentQuizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;

  /* ---------- Mobile Drawer & Courses Dropdown Helpers ---------- */
  function setDrawerOpen(open) {
    const drawer = document.getElementById('mobile-drawer');
    const btn = document.getElementById('mobile-menu-btn');
    if (drawer) {
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    }
    if (btn) {
      btn.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close Navigation Menu' : 'Open Navigation Menu');
    }
  }

  function setCoursesDropdownOpen(open) {
    const dd = document.getElementById('nav-courses-dropdown');
    const trigger = document.getElementById('nav-courses-trigger');
    if (dd) dd.classList.toggle('is-open', open);
    if (trigger) trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function updateHash(hashValue) {
    if (!hashValue) return;
    const normalized = hashValue.startsWith('#') ? hashValue : '#' + hashValue;
    if (window.location.hash !== normalized) {
      try {
        window.history.replaceState(null, '', normalized);
      } catch (_) {
        window.location.hash = normalized;
      }
    }
  }

  function highlightHomeSpy(targetKey) {
    if (currentView !== 'home') return;
    document.querySelectorAll('.main-nav .nav-link').forEach((link) => {
      link.classList.remove('is-active');
    });
    const match = document.querySelector(`.main-nav [data-spy-target="${targetKey}"]`);
    if (match) {
      match.classList.add('is-active');
    } else {
      const homeLink = document.querySelector('.main-nav [data-nav-view="home"]');
      if (homeLink) homeLink.classList.add('is-active');
    }
  }

  function updateScrollSpy() {
    if (currentView !== 'home') return;
    const sections = ['learning-system', 'germany-guidance', 'about-instructor', 'contact-footer'];
    const scrollY = window.scrollY;
    if (scrollY < 260) {
      highlightHomeSpy('top');
      return;
    }
    const atBottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 48;
    if (atBottom) {
      highlightHomeSpy('contact-footer');
      return;
    }
    let activeKey = 'top';
    for (const id of sections) {
      const el = document.getElementById(id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= 140) {
        activeKey = id;
      }
    }
    highlightHomeSpy(activeKey);
  }

  /* ---------- View Switching (Home / Courses / Student Portal) ---------- */
  function setActiveView(viewName, scrollTarget, options) {
    const opts = options || {};
    if (
      viewName === 'portal' &&
      window.MT_PORTAL_AUTH &&
      typeof window.MT_PORTAL_AUTH.canEnterPortalDirectly === 'function' &&
      !window.MT_PORTAL_AUTH.canEnterPortalDirectly()
    ) {
      openModal('login');
      return;
    }
    currentView = viewName;
    const publicHeader = document.getElementById('public-header');
    const publicFooter = document.getElementById('public-footer');
    const views = document.querySelectorAll('.view-section');

    views.forEach((v) => {
      v.classList.toggle('is-active', v.dataset.view === viewName);
    });

    const isPortal = viewName === 'portal';
    if (publicHeader) publicHeader.style.display = isPortal ? 'none' : '';
    if (publicFooter) publicFooter.style.display = isPortal ? 'none' : '';

    // Highlight active nav links
    document.querySelectorAll('.main-nav .nav-link').forEach((link) => {
      link.classList.remove('is-active');
    });
    document.querySelectorAll('[data-nav-view]').forEach((link) => {
      link.classList.toggle('is-active', link.dataset.navView === viewName);
    });

    setDrawerOpen(false);
    setCoursesDropdownOpen(false);

    if (!opts.skipHash) {
      if (viewName === 'home' && scrollTarget) {
        updateHash('#' + scrollTarget);
      } else if (viewName === 'courses' && opts.courseLevel) {
        updateHash('#courses/' + opts.courseLevel.toLowerCase());
      } else {
        updateHash('#' + viewName);
      }
    }

    if (scrollTarget) {
      highlightHomeSpy(scrollTarget);
      setTimeout(() => {
        const el = document.getElementById(scrollTarget);
        if (el) el.scrollIntoView({ behavior: opts.instant ? 'auto' : 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: opts.instant ? 'auto' : 'smooth' });
    }
  }

  /* ---------- Render Selected Course Syllabus (Modern Academic) ---------- */
  function renderSyllabus(levelKey) {
    const course = COURSE_DATA[levelKey] || COURSE_DATA.A1;
    const container = document.getElementById('course-syllabus-panel');
    if (!container) return;

    // Highlight progression pills
    document.querySelectorAll('[data-prog-level]').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.progLevel === levelKey);
    });

    const modulesHtml = course.modules
      .map(
        (m) => `
      <div class="module-item">
        <h4>${m.name}</h4>
        <p>${m.topics}</p>
      </div>`
      )
      .join('');

    const includesHtml = course.includes
      .map(
        (item) => `
      <li>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1F6E43" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        <span>${item}</span>
      </li>`
      )
      .join('');

    container.innerHTML = `
      <div class="syllabus-header">
        <div>
          <h3>${course.title}</h3>
          <p style="font-size:0.9rem;color:rgba(255,253,248,0.82);margin-top:4px;">${course.subtitle}</p>
          <div class="syllabus-meta-row">
            <span class="syllabus-tag">${course.format}</span>
            <span class="syllabus-tag">CEFR Standard</span>
          </div>
        </div>
        <button type="button" class="btn btn-gold" data-open-modal="orientation">
          Join Free Orientation →
        </button>
      </div>
      <div class="syllabus-body">
        <div>
          <p style="font-size:0.88rem;color:var(--mt-muted);margin-bottom:16px;">
            <strong style="color:var(--mt-burgundy);">Target Outcome:</strong> ${course.outcome}
          </p>
          <div class="module-list">${modulesHtml}</div>
        </div>
        <aside class="syllabus-aside">
          <h4 style="color:var(--mt-burgundy);font-size:0.98rem;">What’s Included</h4>
          <ul>${includesHtml}</ul>
          <div style="border-top:1px solid var(--mt-border);padding-top:12px;font-size:0.8rem;color:var(--mt-muted);">
            <strong style="color:var(--mt-burgundy);display:block;margin-bottom:4px;">Fees & Next Batch Schedule</strong>
            Confirmed directly during your Free Orientation consultation. No payment required today to register.
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button type="button" class="btn btn-burgundy" data-open-modal="admission" data-i18n="btnAdmissionForm">
              ${(COPY[currentLang] || COPY.bn).btnAdmissionForm}
            </button>
            <button type="button" class="btn btn-outline-burgundy btn-sm" data-open-modal="orientation">
              Book Free Consultation
            </button>
          </div>
        </aside>
      </div>
    `;
  }

  /* ---------- Portal Sub-view Navigation ---------- */
  function setPortalTab(tabName) {
    document.querySelectorAll('.portal-subview').forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.portalPanel === tabName);
    });
    document.querySelectorAll('[data-portal-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.portalTab === tabName);
    });
  }

  /* ---------- Interactive Portal Daily Quiz ---------- */
  function renderQuizQuestion() {
    const qBox = document.getElementById('portal-quiz-container');
    if (!qBox) return;

    if (currentQuizIndex >= SAMPLE_QUIZ.length) {
      qBox.innerHTML = `
        <div style="text-align:center;padding:24px 12px;">
          <h3 style="color:var(--mt-burgundy);font-size:1.3rem;margin-bottom:8px;">Practice Set Complete</h3>
          <p style="color:var(--mt-muted);margin-bottom:16px;">You scored <strong style="color:var(--mt-burgundy);">${quizScore} / ${SAMPLE_QUIZ.length}</strong> in this preview quiz.</p>
          <button type="button" class="btn btn-gold" id="restart-quiz-btn">Try Again</button>
        </div>
      `;
      document.getElementById('restart-quiz-btn').addEventListener('click', () => {
        currentQuizIndex = 0;
        quizScore = 0;
        quizAnswered = false;
        renderQuizQuestion();
      });
      return;
    }

    const item = SAMPLE_QUIZ[currentQuizIndex];
    quizAnswered = false;

    qBox.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <span style="font-size:0.8rem;font-weight:700;color:var(--mt-gold-hover);text-transform:uppercase;">Sample Daily Quiz (A1/A2)</span>
        <span style="font-size:0.8rem;color:var(--mt-muted);">Question ${currentQuizIndex + 1} of ${SAMPLE_QUIZ.length}</span>
      </div>
      <h4 style="font-size:1.05rem;color:var(--mt-burgundy);margin-bottom:14px;">${item.q}</h4>
      <div id="quiz-options-list">
        ${item.options.map((opt, idx) => `<button type="button" class="quiz-option" data-opt-idx="${idx}">${opt}</button>`).join('')}
      </div>
      <div id="quiz-explanation" style="display:none;margin-top:12px;padding:12px;border-radius:8px;background:var(--mt-ivory);border:1px solid var(--mt-border);font-size:0.86rem;"></div>
      <div style="margin-top:16px;display:flex;justify-content:flex-end;">
        <button type="button" class="btn btn-burgundy btn-sm" id="quiz-next-btn" style="display:none;">Next Question →</button>
      </div>
    `;

    qBox.querySelectorAll('.quiz-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (quizAnswered) return;
        quizAnswered = true;
        const chosen = Number(btn.dataset.optIdx);
        const options = qBox.querySelectorAll('.quiz-option');
        options[item.answer].classList.add('is-correct');
        if (chosen === item.answer) {
          quizScore += 1;
        } else {
          btn.classList.add('is-wrong');
        }
        const exp = document.getElementById('quiz-explanation');
        exp.textContent = item.note;
        exp.style.display = 'block';
        document.getElementById('quiz-next-btn').style.display = 'inline-flex';
      });
    });

    document.getElementById('quiz-next-btn').addEventListener('click', () => {
      currentQuizIndex += 1;
      renderQuizQuestion();
    });
  }

  /* ---------- Bilingual Toggle (with localStorage persistence) ---------- */
  function applyLanguage(lang) {
    const normalized = lang === 'en' ? 'en' : 'bn';
    currentLang = normalized;
    document.documentElement.lang = normalized;
    try {
      localStorage.setItem('mt_lang', normalized);
    } catch (_) {}

    const t = COPY[normalized] || COPY.bn;
    const map = {
      'hero-line-1': t.heroLine1,
      'hero-line-2': t.heroLine2,
      'hero-subtitle': t.heroSub,
      'hero-cta-courses': t.ctaCourses,
      'hero-cta-orientation': t.ctaOrientation,
      'courses-subtitle': t.coursesSub
    };
    Object.keys(map).forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = map[id];
    });

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (t[key] !== undefined) {
        el.textContent = t[key];
      }
      el.classList.toggle('bn', normalized === 'bn');
    });

    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.langBtn === normalized);
    });
  }

  /* ---------- UI Toast Notification ---------- */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('ui-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3600);
  }

  /* ---------- Policy Modal Copy ---------- */
  const POLICIES = {
    privacy: {
      title: 'Privacy Policy',
      body: 'MEIN TRAUM German Language Centre collects only the details you voluntarily submit (such as your name, phone/WhatsApp number, target CEFR level, and study goal) to coordinate your free orientation and course admission. Personal data is never sold or shared with unauthorized third parties. You may request correction or deletion anytime via meintraumbd@gmail.com.'
    },
    terms: {
      title: 'Terms of Service',
      body: 'MEIN TRAUM provides structured German language instruction (A1–B2) and realistic, informational guidance on study and Ausbildung pathways in Germany. Visa approvals, university admissions, and job placements depend on official German institutional and embassy criteria and are not guaranteed by Mein Traum.'
    },
    refund: {
      title: 'Refund & Batch Policy',
      body: 'No payment is required to submit a Free Orientation request. Official course fees, installment options, batch transfer rules, and refund terms are shared in writing and confirmed with you directly during consultation prior to enrollment.'
    }
  };

  /* ---------- Modals ---------- */
  function openModal(modalId) {
    setDrawerOpen(false);
    setCoursesDropdownOpen(false);
    closeAllModals();
    const el = document.getElementById('modal-' + modalId);
    if (el) el.classList.add('is-open');
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.remove('is-open'));
  }

  function openAdmissionForm(batchType) {
    const key = batchType === 'private' ? 'private' : 'regular';
    const configuredUrl = (ADMISSION_FORMS[key] || '').trim();
    if (/^https?:\/\//i.test(configuredUrl)) {
      window.open(configuredUrl, '_blank', 'noopener');
      return;
    }
    if (configuredUrl) {
      window.location.href = configuredUrl;
      return;
    }
    const label = key === 'private' ? 'Private Batch (1-on-1 / Custom)' : 'Regular Batch (A1–B2)';
    const msg =
      'Assalamu Alaikum MEIN TRAUM Team,\n' +
      'I would like to apply for admission to the ' + label + '.\n' +
      'Please share the official admission form link & next batch details.';
    const waUrl = 'https://wa.me/8801990949332?text=' + encodeURIComponent(msg);
    window.open(waUrl, '_blank', 'noopener');
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
      setDrawerOpen(false);
      setCoursesDropdownOpen(false);
    }
  });

  /* ---------- Global Event Delegation ---------- */
  document.addEventListener('click', (e) => {
    // Toggle desktop Courses dropdown on trigger click
    const ddTrigger = e.target.closest('#nav-courses-trigger');
    if (ddTrigger) {
      e.preventDefault();
      const dd = document.getElementById('nav-courses-dropdown');
      const isOpen = dd ? dd.classList.contains('is-open') : false;
      setCoursesDropdownOpen(!isOpen);
      return;
    }

    // Close Courses dropdown if clicked outside
    if (!e.target.closest('#nav-courses-dropdown')) {
      setCoursesDropdownOpen(false);
    }

    // Close mobile drawer if clicked outside public header
    const drawer = document.getElementById('mobile-drawer');
    if (drawer && drawer.classList.contains('is-open') && !e.target.closest('#public-header')) {
      setDrawerOpen(false);
    }

    const viewBtn = e.target.closest('[data-go-view]');
    if (viewBtn) {
      e.preventDefault();
      const targetView = viewBtn.dataset.goView;
      const scrollTo = viewBtn.dataset.scrollTo || null;
      const level = viewBtn.dataset.courseLevel || null;
      setActiveView(targetView, scrollTo, { courseLevel: level });
      if (level) {
        renderSyllabus(level);
        setTimeout(() => {
          const panel = document.getElementById('course-syllabus-panel');
          if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 80);
      }
      return;
    }

    const progBtn = e.target.closest('[data-prog-level]');
    if (progBtn) {
      const lvl = progBtn.dataset.progLevel;
      renderSyllabus(lvl);
      if (currentView === 'courses' && lvl) {
        updateHash('#courses/' + lvl.toLowerCase());
      }
      return;
    }

    const portalBtn = e.target.closest('[data-portal-tab]');
    if (portalBtn) {
      setPortalTab(portalBtn.dataset.portalTab);
      return;
    }

    const previewBtn = e.target.closest('[data-preview-notice]');
    if (previewBtn) {
      e.preventDefault();
      showToast(previewBtn.dataset.previewNotice);
      return;
    }

    const policyBtn = e.target.closest('[data-open-policy]');
    if (policyBtn) {
      e.preventDefault();
      const p = POLICIES[policyBtn.dataset.openPolicy] || POLICIES.privacy;
      const titleEl = document.getElementById('modal-policy-title');
      const bodyEl = document.getElementById('modal-policy-body');
      if (titleEl) titleEl.textContent = p.title;
      if (bodyEl) bodyEl.textContent = p.body;
      openModal('policy');
      return;
    }

    const admissionBtn = e.target.closest('[data-admission-type]');
    if (admissionBtn) {
      e.preventDefault();
      openAdmissionForm(admissionBtn.dataset.admissionType);
      return;
    }

    const modalTrigger = e.target.closest('[data-open-modal]');
    if (modalTrigger) {
      e.preventDefault();
      openModal(modalTrigger.dataset.openModal);
      return;
    }

    if (e.target.closest('[data-close-modal]') || e.target.classList.contains('modal-backdrop')) {
      closeAllModals();
      return;
    }

    const langBtn = e.target.closest('[data-lang-btn]');
    if (langBtn) {
      applyLanguage(langBtn.dataset.langBtn);
      return;
    }

    const faqTrigger = e.target.closest('.faq-trigger');
    if (faqTrigger) {
      const item = faqTrigger.closest('.faq-item');
      item.classList.toggle('is-open');
      return;
    }
  });

  /* ---------- URL Hash Router ---------- */
  function applyHashRoute(instant) {
    const raw = (window.location.hash || '').replace(/^#/, '').trim();
    if (!raw || raw === 'home') {
      setActiveView('home', null, { skipHash: true, instant: !!instant });
      return;
    }
    if (raw === 'admission') {
      setActiveView('home', null, { skipHash: true, instant: !!instant });
      openModal('admission');
      return;
    }
    if (raw === 'portal' || raw === 'student') {
      setActiveView('portal', null, { skipHash: true, instant: !!instant });
      return;
    }
    if (raw === 'courses' || raw.startsWith('courses/')) {
      const parts = raw.split('/');
      const lvl = parts[1] ? parts[1].toUpperCase() : null;
      setActiveView('courses', null, { skipHash: true, instant: !!instant });
      if (lvl && COURSE_DATA[lvl]) {
        renderSyllabus(lvl);
      }
      return;
    }
    const homeSections = ['learning-system', 'germany-guidance', 'about-instructor', 'faq', 'contact-footer'];
    if (homeSections.includes(raw)) {
      setActiveView('home', raw, { skipHash: true, instant: !!instant });
    }
  }

  /* ---------- Initialization ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileDrawer = document.getElementById('mobile-drawer');
    if (mobileMenuBtn && mobileDrawer) {
      mobileMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setDrawerOpen(!mobileDrawer.classList.contains('is-open'));
      });
    }

    const ORIENTATION_CRM_URL =
      'https://script.google.com/macros/s/AKfycbwCwUwF2LQrglU4eCCyxmobXEX5zqEnpwhz5tUyJGc9aCE4bGn3TeMeWtx1LEhMO9bx/exec';

    const readOrientationValues = () => ({
      name: (document.getElementById('ori-name')?.value || '').trim(),
      phone: (document.getElementById('ori-phone')?.value || '').trim(),
      email: (document.getElementById('ori-email')?.value || '').trim(),
      level: document.getElementById('ori-level')?.value || 'A1 — Beginner',
      batch: document.getElementById('ori-batch')?.value || 'Flexible',
      goal: document.getElementById('ori-goal')?.value || 'Higher Education in Germany',
      _honey: (document.getElementById('ori-honey')?.value || '').trim(),
      source: window.location.hostname || 'meintraumbd.com'
    });

    const buildWhatsAppUrl = (vals) => {
      const v = vals || readOrientationValues();
      const lines = [
        'Assalamu Alaikum MEIN TRAUM Team,',
        'I would like to register for the Free German Orientation:',
        v.name ? 'Name: ' + v.name : '',
        v.phone ? 'Phone: ' + v.phone : '',
        v.email ? 'Email: ' + v.email : '',
        'Target Level: ' + v.level,
        'Preferred Batch: ' + v.batch,
        'Goal: ' + v.goal
      ].filter(Boolean);
      return 'https://wa.me/8801990949332?text=' + encodeURIComponent(lines.join('\n'));
    };

    const whatsappBtn = document.getElementById('ori-whatsapp-btn');
    if (whatsappBtn) {
      whatsappBtn.addEventListener('click', () => {
        window.open(buildWhatsAppUrl(), '_blank', 'noopener');
      });
    }

    const orientationForm = document.getElementById('orientation-form');
    if (orientationForm) {
      orientationForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fb = document.getElementById('orientation-feedback');
        const submitBtn = document.getElementById('ori-submit-btn');
        const payload = readOrientationValues();
        const waFollowupUrl = buildWhatsAppUrl(payload);

        // Basic phone digit check
        const digits = payload.phone.replace(/[^\d]/g, '');
        if (!payload.name || digits.length < 8) {
          if (fb) {
            fb.style.background = '#FCEEEE';
            fb.style.color = '#B42318';
            fb.textContent = 'Please enter your full name and a valid phone / WhatsApp number.';
            fb.classList.add('is-visible');
          }
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Submitting Request...';
        }
        if (fb) {
          fb.classList.remove('is-visible');
        }

        try {
          // Use text/plain JSON body so Google Apps Script needs no CORS preflight
          const res = await fetch(ORIENTATION_CRM_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(payload)
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || data.ok !== true) {
            throw new Error(data.error || 'HTTP ' + res.status);
          }
          if (fb) {
            fb.style.background = 'var(--mt-success-bg)';
            fb.style.color = 'var(--mt-success)';
            fb.innerHTML =
              '<strong>Registration Received!</strong> Our MEIN TRAUM team will call you soon for your free orientation consultation (no payment required today). ' +
              '<a href="' +
              waFollowupUrl +
              '" target="_blank" rel="noopener" style="display:inline-block;margin-top:6px;text-decoration:underline;font-weight:700;color:var(--mt-burgundy);">Chat on WhatsApp for a faster reply →</a>';
            fb.classList.add('is-visible');
          }
          orientationForm.reset();
        } catch (_err) {
          if (fb) {
            fb.style.background = '#FDF4E3';
            fb.style.color = '#6E4500';
            fb.innerHTML =
              'Unable to submit automatically right now. Send your details directly via ' +
              '<a href="' +
              waFollowupUrl +
              '" target="_blank" rel="noopener" style="text-decoration:underline;font-weight:700;">WhatsApp (+880 1990-949332)</a> or email ' +
              '<a href="mailto:meintraumbd@gmail.com" style="text-decoration:underline;font-weight:700;">meintraumbd@gmail.com</a>.';
            fb.classList.add('is-visible');
          }
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = (COPY[currentLang] || COPY.bn).oriSubmitBtn;
          }
        }
      });
    }

    window.MT_APP = {
      setActiveView,
      setPortalTab,
      openModal,
      closeAllModals,
      showToast
    };

    let savedLang = 'bn';
    try {
      const stored = localStorage.getItem('mt_lang');
      if (stored === 'en' || stored === 'bn') savedLang = stored;
    } catch (_) {}

    applyLanguage(savedLang);
    renderSyllabus('A1');
    renderQuizQuestion();
    applyHashRoute(true);

    window.addEventListener('hashchange', () => applyHashRoute(false));

    let spyTicking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (spyTicking) return;
        spyTicking = true;
        window.requestAnimationFrame(() => {
          updateScrollSpy();
          spyTicking = false;
        });
      },
      { passive: true }
    );
  });
})();
