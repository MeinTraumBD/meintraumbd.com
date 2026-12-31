/* ==========================================================================
   MEIN TRAUM German Language Centre — Student Portal Authentication & Data
   Powered by Supabase Auth + PostgreSQL Row-Level Security (RLS)
   ========================================================================== */

(function () {
  'use strict';

  const WA_BASE = 'https://wa.me/8801990949332?text=';

  const state = {
    configured: false,
    user: null,
    profile: null,
    enrollments: [],
    batches: [],
    routine: [],
    recordings: [],
    pdfs: [],
    announcements: [],
    assessments: [],
    attempts: [],
    loading: false
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    const val = String(url || '').trim();
    if (!val) return '';
    if (/^https?:\/\//i.test(val)) return val;
    return '';
  }

  function initials(name, email) {
    const base = (name || email || 'MT').trim();
    const parts = base.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return base.slice(0, 2).toUpperCase();
  }

  function firstName(name, email) {
    const clean = (name || '').trim();
    if (clean) return clean.split(/\s+/)[0];
    return (email || 'Student').split('@')[0];
  }

  function formatDate(iso) {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch (_) {
      return String(iso).slice(0, 10);
    }
  }

  function setAuthMessage(msg, type) {
    const el = document.getElementById('auth-modal-feedback');
    if (!el) return;
    if (!msg) {
      el.className = 'auth-feedback';
      el.textContent = '';
      return;
    }
    el.className = 'auth-feedback is-visible is-' + (type || 'info');
    el.textContent = msg;
  }

  function switchAuthTab(mode) {
    const modes = ['signin', 'register', 'reset', 'newpass'];
    const target = modes.includes(mode) ? mode : 'signin';
    document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.authTab === target);
    });
    document.querySelectorAll('[data-auth-pane]').forEach((pane) => {
      pane.classList.toggle('is-active', pane.dataset.authPane === target);
    });
    setAuthMessage('', '');
  }

  function updateHeaderLoginState() {
    const btnDesktop = document.getElementById('btn-header-login');
    const mobileBtns = document.querySelectorAll('.mobile-drawer-actions [data-open-modal="login"]');

    if (state.user && state.profile) {
      const label = firstName(state.profile.full_name, state.profile.email);
      if (btnDesktop) {
        const span = btnDesktop.querySelector('span');
        if (span) {
          span.removeAttribute('data-i18n');
          span.textContent = state.profile.role === 'admin' ? 'Admin / Portal' : 'Portal (' + label + ')';
        }
        btnDesktop.dataset.loggedIn = 'true';
      }
      mobileBtns.forEach((b) => {
        b.removeAttribute('data-i18n');
        b.textContent = 'Open Student Portal (' + label + ')';
        b.dataset.loggedIn = 'true';
      });
    } else {
      if (btnDesktop) {
        const span = btnDesktop.querySelector('span');
        if (span) {
          span.setAttribute('data-i18n', 'btnLogin');
          span.textContent = document.documentElement.lang === 'bn' ? 'লগইন' : 'Login';
        }
        delete btnDesktop.dataset.loggedIn;
      }
      mobileBtns.forEach((b) => {
        b.setAttribute('data-i18n', 'btnStudentLogin');
        b.textContent = document.documentElement.lang === 'bn' ? 'স্টুডেন্ট লগইন' : 'Student Login';
        delete b.dataset.loggedIn;
      });
    }
  }

  /* ---------- Render Pending / Suspended Gate inside Portal ---------- */
  function renderPendingGate() {
    const gate = document.getElementById('portal-status-gate');
    const activeWrap = document.getElementById('portal-active-content');
    if (!gate || !activeWrap) return;

    const p = state.profile || {};
    const isSuspended = p.status === 'suspended';
    const waMsg = encodeURIComponent(
      'Assalamu Alaikum MEIN TRAUM Team,\nI activated my Student Portal account and am waiting for approval.\n' +
        'Name: ' + (p.full_name || 'Student') + '\n' +
        'Email: ' + (p.email || '') + '\n' +
        'Student ID: ' + (p.student_code || '') + '\n' +
        'Requested Level: ' + (p.requested_level || 'A1')
    );

    gate.innerHTML = `
      <div class="portal-gate-card">
        <span class="portal-gate-badge ${isSuspended ? 'is-warn' : ''}">
          ${isSuspended ? 'Account Paused / Suspended' : 'Pending Admin Verification'}
        </span>
        <h2>${isSuspended ? 'Your Student Portal access is currently paused' : 'Account Created — Waiting for Batch Approval'}</h2>
        <p class="portal-gate-desc">
          ${
            isSuspended
              ? 'Please contact the MEIN TRAUM academic team to reactivate your enrollment and portal materials.'
              : 'Welcome to MEIN TRAUM German Language Centre! Once our admin confirms your admission and assigns your live batch, your Class Routine, Zoom links, Recorded Classes, PDF Notes, and B1–C1 Mock Tests will unlock automatically.'
          }
        </p>
        <div class="portal-gate-meta">
          <div><span>Name</span><strong>${esc(p.full_name || '—')}</strong></div>
          <div><span>Student ID</span><strong>${esc(p.student_code || 'Pending')}</strong></div>
          <div><span>Email</span><strong>${esc(p.email || '—')}</strong></div>
          <div><span>Target Level</span><strong>${esc(p.requested_level || 'A1')}</strong></div>
        </div>
        <div class="portal-gate-actions">
          <a href="${WA_BASE}${waMsg}" target="_blank" rel="noopener" class="btn btn-gold">
            Notify Admin on WhatsApp →
          </a>
          <button type="button" class="btn btn-outline-burgundy" id="portal-refresh-status-btn">
            Refresh Approval Status
          </button>
          <a href="tests.html" class="btn btn-outline-burgundy">
            Practice Free A1–A2 Mock Tests
          </a>
          <button type="button" class="btn btn-outline-burgundy" data-portal-signout>
            Sign Out
          </button>
        </div>
      </div>
    `;

    gate.style.display = 'block';
    activeWrap.style.display = 'none';

    const refreshBtn = document.getElementById('portal-refresh-status-btn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', async () => {
        refreshBtn.disabled = true;
        refreshBtn.textContent = 'Checking...';
        await loadAuthenticatedPortal();
        if (window.MT_APP && window.MT_APP.showToast) {
          window.MT_APP.showToast(
            state.profile && state.profile.status === 'active'
              ? 'Your account is active! Loading your courses.'
              : 'Still pending approval. Please check again shortly.'
          );
        }
      });
    }
  }

  /* ---------- Render Active Student Portal from Live Supabase Data ---------- */
  function renderLivePortal() {
    const gate = document.getElementById('portal-status-gate');
    const activeWrap = document.getElementById('portal-active-content');
    const p = state.profile;
    if (!p) return;

    // Header & Greeting
    const avatarEl = document.getElementById('portal-student-avatar');
    const greetingEl = document.getElementById('portal-greeting-title');
    const subGreetingEl = document.getElementById('portal-greeting-sub');
    const badgeEl = document.getElementById('portal-mode-badge');
    const pillNameEl = document.getElementById('portal-profile-name');
    const adminBtnEl = document.getElementById('portal-admin-link');
    const signoutBtnEl = document.getElementById('portal-signout-btn');

    if (avatarEl) avatarEl.textContent = initials(p.full_name, p.email);
    if (greetingEl) greetingEl.textContent = 'Assalamu Alaikum, ' + firstName(p.full_name, p.email);
    if (subGreetingEl) {
      subGreetingEl.textContent =
        'Student ID: ' + (p.student_code || 'MT') + ' • MEIN TRAUM Student Portal';
    }
    if (badgeEl) {
      badgeEl.textContent = p.role === 'admin' ? 'Admin Account • Live' : 'Verified Student • Live';
      badgeEl.style.background = '#E8F6EE';
      badgeEl.style.color = '#1F6E43';
    }
    if (pillNameEl) pillNameEl.textContent = firstName(p.full_name, p.email);
    if (adminBtnEl) adminBtnEl.style.display = p.role === 'admin' ? 'inline-flex' : 'none';
    if (signoutBtnEl) signoutBtnEl.style.display = 'inline-flex';

    if (p.status !== 'active') {
      renderPendingGate();
      return;
    }

    if (gate) gate.style.display = 'none';
    if (activeWrap) activeWrap.style.display = '';

    // Determine primary active enrollment & batch
    const activeEnrollment =
      state.enrollments.find((e) => e.status === 'active') || state.enrollments[0] || null;
    const primaryBatch = activeEnrollment
      ? state.batches.find((b) => b.id === activeEnrollment.batch_id) || null
      : state.batches[0] || null;

    // 1. Dashboard Active Course & Next Class cards
    const activeCourseName = document.getElementById('portal-active-course-name');
    const progressLabel = document.getElementById('portal-progress-label');
    const progressPct = document.getElementById('portal-progress-pct');
    const progressFill = document.getElementById('portal-progress-fill');
    const nextDay = document.getElementById('portal-next-day');
    const nextTime = document.getElementById('portal-next-time');
    const nextJoinWrap = document.getElementById('portal-next-join-wrap');
    const nextHint = document.getElementById('portal-classroom-hint');

    if (primaryBatch) {
      const pct =
        activeEnrollment && activeEnrollment.progress_override != null
          ? activeEnrollment.progress_override
          : primaryBatch.progress_percent || 0;
      if (activeCourseName) activeCourseName.textContent = primaryBatch.title;
      if (progressLabel) progressLabel.textContent = primaryBatch.code + ' • ' + primaryBatch.schedule_label;
      if (progressPct) progressPct.textContent = pct + '%';
      if (progressFill) progressFill.style.width = Math.max(0, Math.min(100, pct)) + '%';
      if (nextDay) nextDay.textContent = primaryBatch.next_class_day || 'Schedule TBA';
      if (nextTime) {
        nextTime.textContent =
          (primaryBatch.next_class_time || 'Asia/Dhaka') +
          (primaryBatch.meeting_passcode ? ' • Passcode: ' + primaryBatch.meeting_passcode : '');
      }
      const liveUrl = safeUrl(primaryBatch.meeting_url);
      if (nextJoinWrap) {
        if (liveUrl) {
          nextJoinWrap.innerHTML = `<a href="${esc(liveUrl)}" target="_blank" rel="noopener" class="btn btn-gold btn-sm">Join Live Class →</a>`;
        } else {
          nextJoinWrap.innerHTML = `<button type="button" class="btn btn-gold btn-sm" data-portal-tab="routine">View Routine →</button>`;
        }
      }
      if (nextHint) nextHint.textContent = liveUrl ? 'Live Link Active' : 'Link Added Before Class';
    } else {
      if (activeCourseName) activeCourseName.textContent = 'No Batch Assigned Yet';
      if (progressLabel) progressLabel.textContent = 'Admin will assign your cohort shortly';
      if (progressPct) progressPct.textContent = '0%';
      if (progressFill) progressFill.style.width = '0%';
      if (nextDay) nextDay.textContent = 'Pending batch assignment';
      if (nextTime) nextTime.textContent = 'Asia/Dhaka (GMT+6)';
      if (nextJoinWrap) {
        nextJoinWrap.innerHTML = `<a href="tests.html" class="btn btn-gold btn-sm">Take Mock Test →</a>`;
      }
    }

    // 2. My Courses panel
    const coursesBox = document.getElementById('portal-courses-list');
    if (coursesBox) {
      if (!state.enrollments.length) {
        coursesBox.innerHTML = `
          <div class="portal-empty-state">
            No enrolled batches assigned yet. Contact <strong>+880 1990-949332</strong> on WhatsApp if your admission is confirmed.
          </div>`;
      } else {
        coursesBox.innerHTML = state.enrollments
          .map((enr) => {
            const b = state.batches.find((x) => x.id === enr.batch_id);
            if (!b) return '';
            const pct = enr.progress_override != null ? enr.progress_override : b.progress_percent || 0;
            const statusText = enr.status === 'active' ? 'Active Enrollment' : enr.status === 'completed' ? 'Completed Archive' : 'Paused';
            return `
              <div class="resource-row">
                <div>
                  <h4>${esc(b.title)} <span class="demo-badge" style="margin-left:6px;">${esc(statusText)}</span></h4>
                  <p>Batch ${esc(b.code)} • Instructor: ${esc(b.instructor_name || 'Herr Ikbal Saki')} • ${esc(b.schedule_label || '')} • Progress: ${pct}%</p>
                </div>
                <button type="button" class="btn ${enr.status === 'active' ? 'btn-gold' : 'btn-outline-burgundy'} btn-sm" data-portal-tab="recordings">
                  Open Materials
                </button>
              </div>`;
          })
          .join('');
      }
    }

    // 3. Class Routine panel
    const routineBody = document.getElementById('portal-routine-tbody');
    if (routineBody) {
      if (!state.routine.length) {
        routineBody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--mt-muted);padding:18px;">Your instructor has not published weekly sessions for this batch yet.</td></tr>`;
      } else {
        routineBody.innerHTML = state.routine
          .map((row) => {
            const b = state.batches.find((x) => x.id === row.batch_id);
            const url = safeUrl(row.join_url) || (b ? safeUrl(b.meeting_url) : '');
            let actionHtml = '<span class="demo-badge">Scheduled</span>';
            if (row.status === 'completed') {
              actionHtml = '<span class="demo-badge">Completed</span>';
            } else if (url) {
              actionHtml = `<a href="${esc(url)}" target="_blank" rel="noopener" class="btn btn-gold btn-sm">${row.status === 'live' ? 'Join Live Now →' : 'Join Link →'}</a>`;
            }
            return `
              <tr>
                <td><strong>${esc(row.day_label)}</strong>${b ? '<div style="font-size:0.74rem;color:var(--mt-muted);">' + esc(b.code) + '</div>' : ''}</td>
                <td>${esc(row.time_bdt)}</td>
                <td>${esc(row.topic)}</td>
                <td>${actionHtml}</td>
              </tr>`;
          })
          .join('');
      }
    }

    // 4. Recorded Classes panel
    const recBox = document.getElementById('portal-recordings-list');
    if (recBox) {
      if (!state.recordings.length) {
        recBox.innerHTML = `<div class="portal-empty-state">No class recordings uploaded for your batch yet. Recordings are added after each live session.</div>`;
      } else {
        recBox.innerHTML = state.recordings
          .map((rec) => {
            const b = state.batches.find((x) => x.id === rec.batch_id);
            const url = safeUrl(rec.video_url);
            return `
              <div class="resource-row">
                <div>
                  <h4>${esc(rec.lesson_code ? rec.lesson_code + ' — ' : '')}${esc(rec.title)}</h4>
                  <p>${b ? esc(b.code) + ' • ' : ''}${rec.duration_label ? 'Duration: ' + esc(rec.duration_label) + ' • ' : ''}${rec.recorded_on ? 'Recorded: ' + esc(formatDate(rec.recorded_on)) : 'Enrolled Batch Access'}</p>
                </div>
                ${
                  url
                    ? `<a href="${esc(url)}" target="_blank" rel="noopener" class="btn btn-burgundy btn-sm">Watch Recording →</a>`
                    : `<span class="demo-badge">Processing</span>`
                }
              </div>`;
          })
          .join('');
      }
    }

    // 5. Protected PDF Notes panel
    const pdfBox = document.getElementById('portal-pdfs-list');
    if (pdfBox) {
      if (!state.pdfs.length) {
        pdfBox.innerHTML = `<div class="portal-empty-state">No PDF study notes published for your batch yet.</div>`;
      } else {
        pdfBox.innerHTML = state.pdfs
          .map((pdf) => {
            const b = state.batches.find((x) => x.id === pdf.batch_id);
            const hasStorage = Boolean(pdf.storage_path && pdf.storage_path.trim());
            const extUrl = safeUrl(pdf.external_url);
            const btnHtml = hasStorage
              ? `<button type="button" class="btn btn-gold btn-sm" data-download-pdf="${esc(pdf.storage_path)}">Download PDF →</button>`
              : extUrl
              ? `<a href="${esc(extUrl)}" target="_blank" rel="noopener" class="btn btn-gold btn-sm">Open PDF →</a>`
              : `<span class="demo-badge">Unavailable</span>`;
            return `
              <div class="resource-row">
                <div>
                  <h4>${esc(pdf.title)}</h4>
                  <p>${b ? esc(b.code) + ' • ' : ''}${esc(pdf.description || 'Protected lecture note • Enrolled batch only')}</p>
                </div>
                ${btnHtml}
              </div>`;
          })
          .join('');
      }
    }

    // 6. Weekly Assessments panel
    const assessBox = document.getElementById('portal-assessments-list');
    if (assessBox) {
      if (!state.assessments.length) {
        assessBox.innerHTML = `<div class="portal-empty-state">No weekly assessments recorded yet. Instructor feedback will appear here after each weekly evaluation.</div>`;
      } else {
        assessBox.innerHTML = state.assessments
          .map((a) => {
            const statusClass = a.status === 'reviewed' ? 'no-payment-note' : 'demo-badge';
            const statusLabel =
              a.status === 'reviewed'
                ? a.score_label
                  ? 'Reviewed • ' + a.score_label
                  : 'Reviewed'
                : a.status === 'submitted'
                ? 'Submitted'
                : 'Upcoming';
            return `
              <div class="resource-row">
                <div>
                  <h4>${esc(a.week_label)} — ${esc(a.title)}</h4>
                  <p>${
                    a.instructor_feedback
                      ? 'Feedback: ' + esc(a.instructor_feedback)
                      : a.due_date
                      ? 'Scheduled for ' + esc(formatDate(a.due_date))
                      : 'Managed by instructor'
                  }</p>
                </div>
                <span class="${statusClass}">${esc(statusLabel)}</span>
              </div>`;
          })
          .join('');
      }
    }

    // 7. Batch Announcements panel
    const annBox = document.getElementById('portal-announcements-list');
    if (annBox) {
      if (!state.announcements.length) {
        annBox.innerHTML = `<div class="portal-empty-state">No announcements yet. Batch updates and exam reminders will appear here.</div>`;
      } else {
        annBox.innerHTML = state.announcements
          .map((ann) => {
            const b = ann.batch_id ? state.batches.find((x) => x.id === ann.batch_id) : null;
            return `
              <div class="resource-row">
                <div>
                  <h4>${esc(ann.title)}</h4>
                  <p>${esc(ann.body)}</p>
                  <p style="font-size:0.74rem;color:var(--mt-muted);margin-top:4px;">${b ? esc(b.code) + ' • ' : 'All Students • '}${esc(formatDate(ann.published_at))}</p>
                </div>
                <span class="demo-badge">${esc(ann.category || 'Notice')}</span>
              </div>`;
          })
          .join('');
      }
    }

    // 8. Cloud Mock Test History card inside Quiz panel
    const cloudTestsBox = document.getElementById('portal-cloud-mock-history');
    if (cloudTestsBox) {
      const rowsHtml = state.attempts.length
        ? `<div style="overflow-x:auto;margin-top:12px;">
            <table class="data-table">
              <thead><tr><th>Test</th><th>Mode</th><th>Score</th><th>Result</th><th>Date</th></tr></thead>
              <tbody>
                ${state.attempts
                  .slice(0, 10)
                  .map(
                    (att) => `
                  <tr>
                    <td><strong>${esc(String(att.test_id || '').toUpperCase())}</strong></td>
                    <td>${esc(att.mode)}</td>
                    <td>${att.score} / ${att.total} (${att.percent}%)</td>
                    <td><span class="demo-badge">${esc(att.estimated_level || (att.percent >= 60 ? 'Pass' : 'Practice'))}</span></td>
                    <td>${esc(formatDate(att.created_at))}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>`
        : `<p style="font-size:0.86rem;color:var(--mt-muted);margin-top:10px;">No cloud mock exam scores saved yet. Any Placement or A1–C1 Mock Test you take while signed in syncs here automatically.</p>`;

      cloudTestsBox.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div>
            <h3 class="portal-block-title" style="margin-bottom:2px;">Full Mock Tests (A1–C1) &amp; Cloud Score History</h3>
            <p style="font-size:0.82rem;color:var(--mt-success);font-weight:600;">✓ Active Student Access Enabled — Scores automatically sync to your profile</p>
          </div>
          <a href="tests.html" class="btn btn-gold btn-sm">Open Mock Tests Hub (A1–C1) →</a>
        </div>
        ${rowsHtml}
      `;
    }
  }

  /* ---------- Load Authenticated Student Data via Supabase RLS ---------- */
  async function loadAuthenticatedPortal() {
    const sb = window.MT_SUPABASE;
    if (!sb || !sb.isConfigured()) {
      state.configured = false;
      return false;
    }
    state.configured = true;
    const client = sb.getClient();
    const res = await sb.getSessionWithProfile();
    state.user = res.user;
    state.profile = res.profile;
    updateHeaderLoginState();

    if (!state.user || !state.profile) return false;
    if (state.profile.status !== 'active') {
      renderLivePortal();
      return true;
    }

    state.loading = true;
    try {
      const [enrRes, batchRes, routineRes, recRes, pdfRes, annRes, assessRes, attRes] =
        await Promise.all([
          client.from('enrollments').select('*').eq('student_id', state.user.id).order('enrolled_at', { ascending: false }),
          client.from('batches').select('*').order('level', { ascending: true }),
          client.from('routine_sessions').select('*').order('sort_order', { ascending: true }),
          client.from('recordings').select('*').order('sort_order', { ascending: false }),
          client.from('pdf_notes').select('*').order('created_at', { ascending: false }),
          client.from('announcements').select('*').order('published_at', { ascending: false }),
          client.from('assessments').select('*').eq('student_id', state.user.id).order('updated_at', { ascending: false }),
          client.from('mock_test_attempts').select('*').eq('student_id', state.user.id).order('created_at', { ascending: false }).limit(20)
        ]);

      state.enrollments = enrRes.data || [];
      state.batches = batchRes.data || [];
      state.routine = routineRes.data || [];
      state.recordings = recRes.data || [];
      state.pdfs = pdfRes.data || [];
      state.announcements = annRes.data || [];
      state.assessments = assessRes.data || [];
      state.attempts = attRes.data || [];
    } catch (_) {
      // RLS or transient network error — handled gracefully with empty lists
    } finally {
      state.loading = false;
    }

    renderLivePortal();
    return true;
  }

  /* ---------- Signed Private PDF Download ---------- */
  async function handleSignedPdfDownload(storagePath, btn) {
    const client = window.MT_SUPABASE && window.MT_SUPABASE.getClient();
    if (!client || !storagePath) return;
    const orig = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Generating link...';
    try {
      const { data, error } = await client.storage
        .from('course-pdfs')
        .createSignedUrl(storagePath, 600);
      if (error || !data || !data.signedUrl) {
        throw error || new Error('Could not authorize PDF download.');
      }
      window.open(data.signedUrl, '_blank', 'noopener');
    } catch (err) {
      if (window.MT_APP && window.MT_APP.showToast) {
        window.MT_APP.showToast('Unable to open protected PDF: ' + (err.message || 'Access denied.'));
      }
    } finally {
      btn.disabled = false;
      btn.textContent = orig;
    }
  }

  async function signOut() {
    const client = window.MT_SUPABASE && window.MT_SUPABASE.getClient();
    if (client) {
      await client.auth.signOut();
    }
    state.user = null;
    state.profile = null;
    state.enrollments = [];
    state.batches = [];
    updateHeaderLoginState();
    if (window.MT_APP) {
      window.MT_APP.setActiveView('home');
      window.MT_APP.showToast('Signed out of MEIN TRAUM Student Portal.');
    }
  }

  /* ---------- Modal Form Wiring ---------- */
  function bindAuthUI() {
    const sb = window.MT_SUPABASE;
    const configured = Boolean(sb && sb.isConfigured());
    state.configured = configured;

    const previewBanner = document.getElementById('auth-preview-notice');
    const previewBtn = document.getElementById('btn-portal-demo-preview');
    if (previewBanner) previewBanner.style.display = configured ? 'none' : 'block';
    if (previewBtn) previewBtn.style.display = configured ? 'none' : 'inline-flex';

    // Tab switcher
    document.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-auth-tab]');
      if (tabBtn) {
        e.preventDefault();
        switchAuthTab(tabBtn.dataset.authTab);
        return;
      }

      const signoutBtn = e.target.closest('[data-portal-signout]');
      if (signoutBtn) {
        e.preventDefault();
        signOut();
        return;
      }

      const pdfBtn = e.target.closest('[data-download-pdf]');
      if (pdfBtn) {
        e.preventDefault();
        handleSignedPdfDownload(pdfBtn.dataset.downloadPdf, pdfBtn);
        return;
      }

      // If already signed in, clicking Header Login goes straight to Portal
      const loginModalTrigger = e.target.closest('[data-open-modal="login"]');
      if (loginModalTrigger && state.configured && state.user && state.profile) {
        e.preventDefault();
        e.stopPropagation();
        if (window.MT_APP) {
          window.MT_APP.setActiveView('portal');
          window.MT_APP.setPortalTab('dashboard');
        }
      }
    }, true);

    if (previewBtn) {
      previewBtn.addEventListener('click', () => {
        if (window.MT_APP) {
          window.MT_APP.closeAllModals();
          window.MT_APP.setActiveView('portal');
          window.MT_APP.setPortalTab('dashboard');
        }
      });
    }

    // 1. Sign In form
    const signinForm = document.getElementById('student-login-form');
    if (signinForm) {
      signinForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!configured) {
          if (window.MT_APP) {
            window.MT_APP.closeAllModals();
            window.MT_APP.setActiveView('portal');
            window.MT_APP.setPortalTab('dashboard');
            window.MT_APP.showToast('Preview Mode: Connect Supabase keys in js/supabase-config.js for live login.');
          }
          return;
        }
        const email = (document.getElementById('login-email')?.value || '').trim().toLowerCase();
        const password = document.getElementById('login-pass')?.value || '';
        const submitBtn = signinForm.querySelector('button[type="submit"]');
        if (!email || !password) {
          setAuthMessage('Please enter both your email and password.', 'error');
          return;
        }
        submitBtn.disabled = true;
        submitBtn.textContent = 'Signing in...';
        setAuthMessage('', '');
        try {
          const client = sb.getClient();
          const { error } = await client.auth.signInWithPassword({ email, password });
          if (error) throw error;
          await loadAuthenticatedPortal();
          if (window.MT_APP) {
            window.MT_APP.closeAllModals();
            window.MT_APP.setActiveView('portal');
            window.MT_APP.setPortalTab('dashboard');
          }
        } catch (err) {
          setAuthMessage(err.message || 'Invalid email or password. Please try again.', 'error');
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Sign In to Student Portal →';
        }
      });
    }

    // 2. First-Time Student Activation / Register form
    const regForm = document.getElementById('student-register-form');
    if (regForm) {
      regForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!configured) {
          setAuthMessage(
            'Live student activation requires connecting your free Supabase project (see supabase/SETUP_GUIDE.md).',
            'info'
          );
          return;
        }
        const fullName = (document.getElementById('reg-name')?.value || '').trim();
        const phone = (document.getElementById('reg-phone')?.value || '').trim();
        const level = document.getElementById('reg-level')?.value || 'A1';
        const email = (document.getElementById('reg-email')?.value || '').trim().toLowerCase();
        const password = document.getElementById('reg-pass')?.value || '';
        const submitBtn = regForm.querySelector('button[type="submit"]');

        if (password.length < 6) {
          setAuthMessage('Password must be at least 6 characters long.', 'error');
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating Account...';
        setAuthMessage('', '');
        try {
          const client = sb.getClient();
          const { data, error } = await client.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: window.location.origin + '/#portal',
              data: {
                full_name: fullName,
                phone: phone,
                requested_level: level
              }
            }
          });
          if (error) throw error;
          if (data && data.session) {
            await loadAuthenticatedPortal();
            if (window.MT_APP) {
              window.MT_APP.closeAllModals();
              window.MT_APP.setActiveView('portal');
              window.MT_APP.setPortalTab('dashboard');
            }
          } else {
            setAuthMessage(
              'Account created! Please check your email inbox to confirm your address, then sign in. Admin approval will unlock your enrolled batch.',
              'success'
            );
            regForm.reset();
          }
        } catch (err) {
          setAuthMessage(err.message || 'Could not create account. Please try again.', 'error');
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Activate Student Account →';
        }
      });
    }

    // 3. Reset Password form
    const resetForm = document.getElementById('student-reset-form');
    if (resetForm) {
      resetForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!configured) {
          setAuthMessage('Connect your Supabase project to enable password reset emails.', 'info');
          return;
        }
        const email = (document.getElementById('reset-email')?.value || '').trim().toLowerCase();
        const submitBtn = resetForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending link...';
        try {
          const client = sb.getClient();
          const { error } = await client.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + '/#portal'
          });
          if (error) throw error;
          setAuthMessage('Password reset link sent! Please check your inbox and spam folder.', 'success');
        } catch (err) {
          setAuthMessage(err.message || 'Could not send reset email.', 'error');
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send Password Reset Link →';
        }
      });
    }

    // 4. Set New Password form (after clicking reset email link)
    const newPassForm = document.getElementById('student-newpass-form');
    if (newPassForm) {
      newPassForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!configured) return;
        const pass = document.getElementById('newpass-input')?.value || '';
        if (pass.length < 6) {
          setAuthMessage('New password must be at least 6 characters.', 'error');
          return;
        }
        const submitBtn = newPassForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Updating...';
        try {
          const client = sb.getClient();
          const { error } = await client.auth.updateUser({ password: pass });
          if (error) throw error;
          setAuthMessage('Password updated successfully! Opening your Student Portal...', 'success');
          await loadAuthenticatedPortal();
          setTimeout(() => {
            if (window.MT_APP) {
              window.MT_APP.closeAllModals();
              window.MT_APP.setActiveView('portal');
            }
          }, 900);
        } catch (err) {
          setAuthMessage(err.message || 'Failed to update password.', 'error');
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Save New Password →';
        }
      });
    }

    // Listen for Supabase auth state changes (including PASSWORD_RECOVERY)
    if (configured) {
      const client = sb.getClient();
      client.auth.onAuthStateChange((event) => {
        if (event === 'PASSWORD_RECOVERY') {
          if (window.MT_APP) window.MT_APP.openModal('login');
          switchAuthTab('newpass');
          setAuthMessage('Enter a new password for your MEIN TRAUM account.', 'info');
        } else if (event === 'SIGNED_OUT') {
          state.user = null;
          state.profile = null;
          updateHeaderLoginState();
        }
      });
    }
  }

  /* ---------- Portal Route Guard Hook (called by app.js) ---------- */
  function canEnterPortalDirectly() {
    if (!state.configured) return true; // Demo preview allowed before Supabase keys are wired
    return Boolean(state.user && state.profile);
  }

  window.MT_PORTAL_AUTH = {
    state,
    canEnterPortalDirectly,
    loadAuthenticatedPortal,
    signOut,
    switchAuthTab
  };

  document.addEventListener('DOMContentLoaded', async () => {
    bindAuthUI();
    if (window.MT_SUPABASE && window.MT_SUPABASE.isConfigured()) {
      await loadAuthenticatedPortal();
      // If user landed directly on #portal while logged out, prompt login modal
      const rawHash = (window.location.hash || '').replace(/^#/, '').trim();
      if ((rawHash === 'portal' || rawHash === 'student') && !canEnterPortalDirectly()) {
        if (window.MT_APP) {
          window.MT_APP.setActiveView('home', null, { skipHash: true, instant: true });
          window.MT_APP.openModal('login');
        }
      }
    }
  });
})();
