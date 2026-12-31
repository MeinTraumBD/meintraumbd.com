/* ==========================================================================
   MEIN TRAUM German Language Centre — Private Admin Dashboard Engine
   Requires authenticated Supabase user with profiles.role = 'admin'
   ========================================================================== */

(function () {
  'use strict';

  const db = {
    profiles: [],
    batches: [],
    enrollments: [],
    routine: [],
    recordings: [],
    pdfs: [],
    announcements: [],
    assessments: [],
    attempts: []
  };

  let toastTimer = null;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const el = document.getElementById('adm-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 3600);
  }

  function setGateAlert(msg, type) {
    const el = document.getElementById('adm-gate-alert');
    if (!el) return;
    if (!msg) {
      el.className = 'adm-alert';
      el.textContent = '';
      return;
    }
    el.className = 'adm-alert is-visible is-' + (type || 'info');
    el.textContent = msg;
  }

  function fmtDate(iso) {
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

  function client() {
    return window.MT_SUPABASE && window.MT_SUPABASE.getClient();
  }

  function switchTab(tab) {
    document.querySelectorAll('[data-adm-tab]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.admTab === tab);
    });
    document.querySelectorAll('[data-adm-panel]').forEach((p) => {
      p.classList.toggle('is-active', p.dataset.admPanel === tab);
    });
  }

  function batchOptionsHtml(includeGlobal) {
    const opts = [];
    if (includeGlobal) {
      opts.push('<option value="">All Active Students (Global)</option>');
    }
    db.batches.forEach((b) => {
      opts.push(`<option value="${esc(b.id)}">${esc(b.code)} — ${esc(b.title)}</option>`);
    });
    if (!opts.length) {
      opts.push('<option value="">Create a batch first</option>');
    }
    return opts.join('');
  }

  function populateSelects() {
    ['rt-batch', 'rec-batch', 'pdf-batch'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = batchOptionsHtml(false);
    });
    const anBatch = document.getElementById('an-batch');
    if (anBatch) anBatch.innerHTML = batchOptionsHtml(true);

    const asStudent = document.getElementById('as-student');
    if (asStudent) {
      const students = db.profiles.filter((p) => p.role !== 'admin');
      asStudent.innerHTML = students.length
        ? students
            .map(
              (s) =>
                `<option value="${esc(s.id)}">${esc(s.full_name || s.email)} (${esc(s.student_code || 'MT')})</option>`
            )
            .join('')
        : '<option value="">No registered students yet</option>';
    }
  }

  /* ---------- Render All Sections ---------- */
  function renderAll() {
    const students = db.profiles.filter((p) => p.role !== 'admin');
    const pending = students.filter((s) => s.status === 'pending');
    const active = students.filter((s) => s.status === 'active');

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    setText('kpi-pending', pending.length);
    setText('kpi-active', active.length);
    setText('kpi-batches', db.batches.filter((b) => b.is_active).length);
    setText('kpi-attempts', db.attempts.length);
    setText('nav-count-pending', pending.length);
    setText('nav-count-students', students.length);
    setText('nav-count-batches', db.batches.length);

    populateSelects();
    renderPendingApprovals(pending);
    renderStudentsTable(students);
    renderBatchesList();
    renderRoutineList();
    renderRecordingsList();
    renderPdfsList();
    renderAssessmentsList();
    renderAnnouncementsList();
    renderAttemptsList();
  }

  function renderPendingApprovals(pending) {
    const box = document.getElementById('adm-pending-list');
    if (!box) return;
    if (!pending.length) {
      box.innerHTML = '<div class="adm-empty">All caught up! No pending student accounts waiting for approval.</div>';
      return;
    }
    const batchOpts = batchOptionsHtml(false);
    box.innerHTML = `
      <div class="adm-table-wrap">
        <table class="adm-table">
          <thead><tr><th>Student</th><th>Contact</th><th>Requested</th><th>Assign Batch &amp; Approve</th></tr></thead>
          <tbody>
            ${pending
              .map(
                (s) => `
              <tr>
                <td><strong>${esc(s.full_name || 'Unnamed')}</strong><div style="font-size:0.75rem;color:var(--mt-muted);">${esc(s.student_code)} • ${esc(fmtDate(s.created_at))}</div></td>
                <td>${esc(s.email)}<div style="font-size:0.75rem;color:var(--mt-muted);">${esc(s.phone || '—')}</div></td>
                <td><span class="adm-badge is-pending">${esc(s.requested_level || 'A1')}</span></td>
                <td>
                  <div class="adm-inline-actions">
                    <select class="adm-select" style="width:190px;" data-approve-batch-for="${esc(s.id)}">${batchOpts}</select>
                    <button type="button" class="adm-btn adm-btn-gold adm-btn-sm" data-approve-student="${esc(s.id)}">Approve &amp; Enroll</button>
                  </div>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  function renderStudentsTable(allStudents) {
    const box = document.getElementById('adm-students-table');
    if (!box) return;
    const q = (document.getElementById('student-search-input')?.value || '').trim().toLowerCase();
    const filter = document.getElementById('student-status-filter')?.value || 'all';

    const list = allStudents.filter((s) => {
      if (filter !== 'all' && s.status !== filter) return false;
      if (!q) return true;
      return (
        (s.full_name || '').toLowerCase().includes(q) ||
        (s.email || '').toLowerCase().includes(q) ||
        (s.student_code || '').toLowerCase().includes(q) ||
        (s.phone || '').toLowerCase().includes(q)
      );
    });

    if (!list.length) {
      box.innerHTML = '<div class="adm-empty">No matching students found.</div>';
      return;
    }

    const batchOpts = batchOptionsHtml(false);
    box.innerHTML = `
      <div class="adm-table-wrap">
        <table class="adm-table">
          <thead><tr><th>Student</th><th>Status</th><th>Enrolled Batches</th><th>Actions</th></tr></thead>
          <tbody>
            ${list
              .map((s) => {
                const enrs = db.enrollments.filter((e) => e.student_id === s.id);
                const badges = enrs.length
                  ? enrs
                      .map((e) => {
                        const b = db.batches.find((x) => x.id === e.batch_id);
                        return `<span class="adm-badge is-active" style="margin:0 4px 4px 0;">${esc(b ? b.code : 'Batch')} <button type="button" data-remove-enrollment="${esc(e.id)}" title="Remove enrollment" style="margin-left:4px;font-weight:700;">×</button></span>`;
                      })
                      .join('')
                  : '<span style="font-size:0.78rem;color:var(--mt-muted);">None assigned</span>';

                return `
                  <tr>
                    <td>
                      <strong>${esc(s.full_name || 'Unnamed')}</strong> <span style="font-size:0.75rem;color:var(--mt-muted);">(${esc(s.student_code)})</span>
                      <div style="font-size:0.78rem;color:var(--mt-muted);">${esc(s.email)} • ${esc(s.phone || '—')}</div>
                    </td>
                    <td><span class="adm-badge is-${esc(s.status)}">${esc(s.status)}</span></td>
                    <td>
                      <div style="margin-bottom:6px;">${badges}</div>
                      <div class="adm-inline-actions">
                        <select class="adm-select" style="width:165px;padding:5px 7px;font-size:0.78rem;" data-assign-batch-for="${esc(s.id)}">${batchOpts}</select>
                        <button type="button" class="adm-btn adm-btn-outline adm-btn-sm" data-assign-student="${esc(s.id)}">+ Assign</button>
                      </div>
                    </td>
                    <td>
                      <div class="adm-inline-actions">
                        ${
                          s.status !== 'active'
                            ? `<button type="button" class="adm-btn adm-btn-gold adm-btn-sm" data-set-status="${esc(s.id)}" data-next-status="active">Activate</button>`
                            : `<button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-set-status="${esc(s.id)}" data-next-status="suspended">Pause</button>`
                        }
                      </div>
                    </td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  function renderBatchesList() {
    const box = document.getElementById('adm-batches-list');
    if (!box) return;
    if (!db.batches.length) {
      box.innerHTML = '<div class="adm-empty">No batches created yet.</div>';
      return;
    }
    box.innerHTML = `
      <div class="adm-table-wrap">
        <table class="adm-table">
          <thead><tr><th>Batch</th><th>Live Zoom / Meet Link &amp; Next Class</th><th>Progress %</th><th>Save</th></tr></thead>
          <tbody>
            ${db.batches
              .map(
                (b) => `
              <tr data-batch-row="${esc(b.id)}">
                <td>
                  <strong>${esc(b.code)}</strong> <span class="adm-badge is-active">${esc(b.level)}</span>
                  <div style="font-size:0.8rem;margin-top:3px;">${esc(b.title)}</div>
                  <div style="font-size:0.74rem;color:var(--mt-muted);">${esc(b.schedule_label)} • ${esc(b.instructor_name)}</div>
                </td>
                <td>
                  <input type="url" class="adm-input" style="margin-bottom:6px;" data-bf="meeting_url" value="${esc(b.meeting_url || '')}" placeholder="https://zoom.us/j/..." />
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                    <input type="text" class="adm-input" data-bf="next_class_day" value="${esc(b.next_class_day || '')}" placeholder="Next Day" />
                    <input type="text" class="adm-input" data-bf="next_class_time" value="${esc(b.next_class_time || '')}" placeholder="Next Time" />
                  </div>
                </td>
                <td style="width:95px;">
                  <input type="number" min="0" max="100" class="adm-input" data-bf="progress_percent" value="${Number(b.progress_percent || 0)}" />
                </td>
                <td>
                  <div class="adm-inline-actions">
                    <button type="button" class="adm-btn adm-btn-burgundy adm-btn-sm" data-save-batch="${esc(b.id)}">Save</button>
                    <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-delete-row="batches" data-row-id="${esc(b.id)}">Delete</button>
                  </div>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  function renderRoutineList() {
    const box = document.getElementById('adm-routine-list');
    if (!box) return;
    if (!db.routine.length) {
      box.innerHTML = '<div class="adm-empty">No routine sessions added yet.</div>';
      return;
    }
    box.innerHTML = `
      <div class="adm-table-wrap">
        <table class="adm-table">
          <thead><tr><th>Batch</th><th>Day &amp; Time</th><th>Topic</th><th>Status</th><th></th></tr></thead>
          <tbody>
            ${db.routine
              .map((r) => {
                const b = db.batches.find((x) => x.id === r.batch_id);
                return `
                  <tr>
                    <td><strong>${esc(b ? b.code : '—')}</strong></td>
                    <td>${esc(r.day_label)}<div style="font-size:0.75rem;color:var(--mt-muted);">${esc(r.time_bdt)}</div></td>
                    <td>${esc(r.topic)}</td>
                    <td><span class="adm-badge ${r.status === 'live' ? 'is-active' : 'is-pending'}">${esc(r.status)}</span></td>
                    <td><button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-delete-row="routine_sessions" data-row-id="${esc(r.id)}">Delete</button></td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  function renderRecordingsList() {
    const box = document.getElementById('adm-recordings-list');
    if (!box) return;
    if (!db.recordings.length) {
      box.innerHTML = '<div class="adm-empty">No class recordings added yet.</div>';
      return;
    }
    box.innerHTML = `
      <div class="adm-table-wrap">
        <table class="adm-table">
          <thead><tr><th>Batch</th><th>Recording</th><th>Date</th><th></th></tr></thead>
          <tbody>
            ${db.recordings
              .map((rec) => {
                const b = db.batches.find((x) => x.id === rec.batch_id);
                return `
                  <tr>
                    <td><strong>${esc(b ? b.code : '—')}</strong></td>
                    <td><strong>${esc(rec.lesson_code ? rec.lesson_code + ' — ' : '')}${esc(rec.title)}</strong><div style="font-size:0.75rem;color:var(--mt-muted);">${esc(rec.duration_label || '')} • <a href="${esc(rec.video_url)}" target="_blank" rel="noopener" style="text-decoration:underline;">Open Link</a></div></td>
                    <td>${esc(fmtDate(rec.recorded_on || rec.created_at))}</td>
                    <td><button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-delete-row="recordings" data-row-id="${esc(rec.id)}">Delete</button></td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  function renderPdfsList() {
    const box = document.getElementById('adm-pdfs-list');
    if (!box) return;
    if (!db.pdfs.length) {
      box.innerHTML = '<div class="adm-empty">No PDF notes uploaded yet.</div>';
      return;
    }
    box.innerHTML = `
      <div class="adm-table-wrap">
        <table class="adm-table">
          <thead><tr><th>Batch</th><th>PDF Title</th><th>Source</th><th></th></tr></thead>
          <tbody>
            ${db.pdfs
              .map((p) => {
                const b = db.batches.find((x) => x.id === p.batch_id);
                return `
                  <tr>
                    <td><strong>${esc(b ? b.code : '—')}</strong></td>
                    <td><strong>${esc(p.title)}</strong><div style="font-size:0.75rem;color:var(--mt-muted);">${esc(p.description || '')}</div></td>
                    <td><span class="adm-badge is-active">${p.storage_path ? 'Private Vault' : 'External URL'}</span></td>
                    <td><button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-delete-pdf="${esc(p.id)}" data-pdf-path="${esc(p.storage_path || '')}">Delete</button></td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  function renderAssessmentsList() {
    const box = document.getElementById('adm-assessments-list');
    if (!box) return;
    if (!db.assessments.length) {
      box.innerHTML = '<div class="adm-empty">No student assessments recorded yet.</div>';
      return;
    }
    box.innerHTML = `
      <div class="adm-table-wrap">
        <table class="adm-table">
          <thead><tr><th>Student</th><th>Assessment</th><th>Status &amp; Score</th><th>Feedback</th><th></th></tr></thead>
          <tbody>
            ${db.assessments
              .map((a) => {
                const s = db.profiles.find((x) => x.id === a.student_id);
                return `
                  <tr>
                    <td><strong>${esc(s ? s.full_name || s.email : 'Student')}</strong></td>
                    <td>${esc(a.week_label)} — ${esc(a.title)}</td>
                    <td><span class="adm-badge ${a.status === 'reviewed' ? 'is-active' : 'is-pending'}">${esc(a.status)}${a.score_label ? ' • ' + esc(a.score_label) : ''}</span></td>
                    <td style="max-width:260px;">${esc(a.instructor_feedback || '—')}</td>
                    <td><button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-delete-row="assessments" data-row-id="${esc(a.id)}">Delete</button></td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  function renderAnnouncementsList() {
    const box = document.getElementById('adm-announcements-list');
    if (!box) return;
    if (!db.announcements.length) {
      box.innerHTML = '<div class="adm-empty">No announcements published yet.</div>';
      return;
    }
    box.innerHTML = `
      <div class="adm-table-wrap">
        <table class="adm-table">
          <thead><tr><th>Audience</th><th>Notice</th><th>Date</th><th></th></tr></thead>
          <tbody>
            ${db.announcements
              .map((an) => {
                const b = an.batch_id ? db.batches.find((x) => x.id === an.batch_id) : null;
                return `
                  <tr>
                    <td><span class="adm-badge is-pending">${esc(b ? b.code : 'All Students')}</span></td>
                    <td><strong>${esc(an.title)}</strong><div style="font-size:0.78rem;color:var(--mt-muted);">${esc(an.body)}</div></td>
                    <td>${esc(fmtDate(an.published_at))}</td>
                    <td><button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-delete-row="announcements" data-row-id="${esc(an.id)}">Delete</button></td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  function renderAttemptsList() {
    const box = document.getElementById('adm-attempts-list');
    if (!box) return;
    const filter = document.getElementById('attempts-level-filter')?.value || 'all';
    const list = db.attempts.filter((a) => filter === 'all' || a.test_id === filter);
    if (!list.length) {
      box.innerHTML = '<div class="adm-empty">No synced student mock test scores yet. Scores appear here automatically when signed-in students complete tests on tests.html.</div>';
      return;
    }
    box.innerHTML = `
      <div class="adm-table-wrap">
        <table class="adm-table">
          <thead><tr><th>Student</th><th>Test</th><th>Mode</th><th>Score</th><th>Result</th><th>Date</th></tr></thead>
          <tbody>
            ${list
              .map((att) => {
                const s = db.profiles.find((x) => x.id === att.student_id);
                return `
                  <tr>
                    <td><strong>${esc(s ? s.full_name || s.email : 'Student')}</strong><div style="font-size:0.74rem;color:var(--mt-muted);">${esc(s ? s.student_code : '')}</div></td>
                    <td><strong>${esc(String(att.test_id || '').toUpperCase())}</strong></td>
                    <td>${esc(att.mode)}</td>
                    <td>${att.score} / ${att.total} (<strong>${att.percent}%</strong>)</td>
                    <td><span class="adm-badge ${att.percent >= 60 ? 'is-active' : 'is-pending'}">${esc(att.estimated_level || (att.percent >= 60 ? 'Pass' : 'Practice'))}</span></td>
                    <td>${esc(fmtDate(att.created_at))}</td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  /* ---------- Data Loader ---------- */
  async function loadAllData() {
    const c = client();
    if (!c) return;
    const [pRes, bRes, eRes, rRes, recRes, pdfRes, anRes, asRes, attRes] = await Promise.all([
      c.from('profiles').select('*').order('created_at', { ascending: false }),
      c.from('batches').select('*').order('level', { ascending: true }),
      c.from('enrollments').select('*').order('enrolled_at', { ascending: false }),
      c.from('routine_sessions').select('*').order('sort_order', { ascending: true }),
      c.from('recordings').select('*').order('created_at', { ascending: false }),
      c.from('pdf_notes').select('*').order('created_at', { ascending: false }),
      c.from('announcements').select('*').order('published_at', { ascending: false }),
      c.from('assessments').select('*').order('updated_at', { ascending: false }),
      c.from('mock_test_attempts').select('*').order('created_at', { ascending: false }).limit(100)
    ]);

    db.profiles = pRes.data || [];
    db.batches = bRes.data || [];
    db.enrollments = eRes.data || [];
    db.routine = rRes.data || [];
    db.recordings = recRes.data || [];
    db.pdfs = pdfRes.data || [];
    db.announcements = anRes.data || [];
    db.assessments = asRes.data || [];
    db.attempts = attRes.data || [];

    renderAll();
  }

  /* ---------- Action Handlers ---------- */
  function bindDashboardEvents() {
    document.addEventListener('click', async (e) => {
      const tabBtn = e.target.closest('[data-adm-tab]');
      if (tabBtn) {
        switchTab(tabBtn.dataset.admTab);
        return;
      }

      const approveBtn = e.target.closest('[data-approve-student]');
      if (approveBtn) {
        const studentId = approveBtn.dataset.approveStudent;
        const batchSel = document.querySelector(`[data-approve-batch-for="${studentId}"]`);
        const batchId = batchSel ? batchSel.value : '';
        approveBtn.disabled = true;
        const c = client();
        const { error: uErr } = await c.from('profiles').update({ status: 'active' }).eq('id', studentId);
        if (uErr) {
          showToast('Error: ' + uErr.message);
          approveBtn.disabled = false;
          return;
        }
        if (batchId) {
          await c.from('enrollments').upsert({ student_id: studentId, batch_id: batchId, status: 'active' }, { onConflict: 'student_id,batch_id' });
        }
        showToast('Student approved and enrolled!');
        await loadAllData();
        return;
      }

      const assignBtn = e.target.closest('[data-assign-student]');
      if (assignBtn) {
        const studentId = assignBtn.dataset.assignStudent;
        const batchSel = document.querySelector(`[data-assign-batch-for="${studentId}"]`);
        const batchId = batchSel ? batchSel.value : '';
        if (!batchId) return;
        const { error } = await client()
          .from('enrollments')
          .upsert({ student_id: studentId, batch_id: batchId, status: 'active' }, { onConflict: 'student_id,batch_id' });
        if (error) showToast('Error: ' + error.message);
        else {
          showToast('Batch assigned!');
          await loadAllData();
        }
        return;
      }

      const remEnr = e.target.closest('[data-remove-enrollment]');
      if (remEnr) {
        const { error } = await client().from('enrollments').delete().eq('id', remEnr.dataset.removeEnrollment);
        if (error) showToast('Error: ' + error.message);
        else {
          showToast('Enrollment removed.');
          await loadAllData();
        }
        return;
      }

      const statusBtn = e.target.closest('[data-set-status]');
      if (statusBtn) {
        const { error } = await client()
          .from('profiles')
          .update({ status: statusBtn.dataset.nextStatus })
          .eq('id', statusBtn.dataset.setStatus);
        if (error) showToast('Error: ' + error.message);
        else {
          showToast('Student status updated to ' + statusBtn.dataset.nextStatus + '.');
          await loadAllData();
        }
        return;
      }

      const saveBatchBtn = e.target.closest('[data-save-batch]');
      if (saveBatchBtn) {
        const id = saveBatchBtn.dataset.saveBatch;
        const row = document.querySelector(`[data-batch-row="${id}"]`);
        if (!row) return;
        const payload = {
          meeting_url: row.querySelector('[data-bf="meeting_url"]')?.value.trim() || '',
          next_class_day: row.querySelector('[data-bf="next_class_day"]')?.value.trim() || '',
          next_class_time: row.querySelector('[data-bf="next_class_time"]')?.value.trim() || '',
          progress_percent: Math.max(0, Math.min(100, Number(row.querySelector('[data-bf="progress_percent"]')?.value || 0)))
        };
        const { error } = await client().from('batches').update(payload).eq('id', id);
        if (error) showToast('Error: ' + error.message);
        else {
          showToast('Batch updated live!');
          await loadAllData();
        }
        return;
      }

      const delPdfBtn = e.target.closest('[data-delete-pdf]');
      if (delPdfBtn) {
        const id = delPdfBtn.dataset.deletePdf;
        const path = delPdfBtn.dataset.pdfPath;
        if (path) {
          await client().storage.from('course-pdfs').remove([path]);
        }
        const { error } = await client().from('pdf_notes').delete().eq('id', id);
        if (error) showToast('Error: ' + error.message);
        else {
          showToast('PDF note deleted.');
          await loadAllData();
        }
        return;
      }

      const delRowBtn = e.target.closest('[data-delete-row]');
      if (delRowBtn) {
        const table = delRowBtn.dataset.deleteRow;
        const id = delRowBtn.dataset.rowId;
        const allowed = ['batches', 'routine_sessions', 'recordings', 'assessments', 'announcements'];
        if (!allowed.includes(table)) return;
        const { error } = await client().from(table).delete().eq('id', id);
        if (error) showToast('Error: ' + error.message);
        else {
          showToast('Item deleted.');
          await loadAllData();
        }
      }
    });

    document.getElementById('adm-refresh-all')?.addEventListener('click', async () => {
      await loadAllData();
      showToast('Data refreshed.');
    });

    document.getElementById('student-search-input')?.addEventListener('input', () => {
      renderStudentsTable(db.profiles.filter((p) => p.role !== 'admin'));
    });
    document.getElementById('student-status-filter')?.addEventListener('change', () => {
      renderStudentsTable(db.profiles.filter((p) => p.role !== 'admin'));
    });
    document.getElementById('attempts-level-filter')?.addEventListener('change', renderAttemptsList);

    // Create Batch
    document.getElementById('form-create-batch')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        code: document.getElementById('b-code').value.trim().toUpperCase(),
        level: document.getElementById('b-level').value,
        batch_type: document.getElementById('b-type').value,
        title: document.getElementById('b-title').value.trim(),
        instructor_name: document.getElementById('b-instructor').value.trim(),
        schedule_label: document.getElementById('b-schedule').value.trim(),
        next_class_day: document.getElementById('b-next-day').value.trim() || 'TBA',
        next_class_time: document.getElementById('b-next-time').value.trim() || '08:00 PM Asia/Dhaka',
        meeting_url: document.getElementById('b-meeting-url').value.trim(),
        meeting_passcode: document.getElementById('b-passcode').value.trim()
      };
      const { error } = await client().from('batches').insert(payload);
      if (error) showToast('Error: ' + error.message);
      else {
        e.target.reset();
        showToast('Batch ' + payload.code + ' created!');
        await loadAllData();
      }
    });

    // Add Routine
    document.getElementById('form-add-routine')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        batch_id: document.getElementById('rt-batch').value,
        day_label: document.getElementById('rt-day').value.trim(),
        time_bdt: document.getElementById('rt-time').value.trim(),
        topic: document.getElementById('rt-topic').value.trim(),
        status: document.getElementById('rt-status').value,
        join_url: document.getElementById('rt-url').value.trim(),
        sort_order: db.routine.length + 1
      };
      const { error } = await client().from('routine_sessions').insert(payload);
      if (error) showToast('Error: ' + error.message);
      else {
        e.target.reset();
        showToast('Routine session added!');
        await loadAllData();
      }
    });

    // Add Recording
    document.getElementById('form-add-recording')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        batch_id: document.getElementById('rec-batch').value,
        lesson_code: document.getElementById('rec-code').value.trim(),
        duration_label: document.getElementById('rec-duration').value.trim(),
        title: document.getElementById('rec-title').value.trim(),
        recorded_on: document.getElementById('rec-date').value || null,
        video_url: document.getElementById('rec-url').value.trim(),
        sort_order: db.recordings.length + 1
      };
      const { error } = await client().from('recordings').insert(payload);
      if (error) showToast('Error: ' + error.message);
      else {
        e.target.reset();
        showToast('Class recording published!');
        await loadAllData();
      }
    });

    // Add Protected PDF Note (Supabase Private Storage Upload OR External URL)
    document.getElementById('form-add-pdf')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('pdf-submit-btn');
      const batchId = document.getElementById('pdf-batch').value;
      const title = document.getElementById('pdf-title').value.trim();
      const desc = document.getElementById('pdf-desc').value.trim();
      const fileInput = document.getElementById('pdf-file');
      const extUrl = document.getElementById('pdf-ext-url').value.trim();
      const file = fileInput && fileInput.files ? fileInput.files[0] : null;

      if (!file && !extUrl) {
        showToast('Please upload a PDF file OR paste an external PDF URL.');
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Saving...';
      try {
        let storagePath = '';
        if (file) {
          const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
          storagePath = `${batchId}/${Date.now()}_${cleanName}`;
          const { error: upErr } = await client().storage
            .from('course-pdfs')
            .upload(storagePath, file, { contentType: 'application/pdf', upsert: false });
          if (upErr) throw upErr;
        }
        const { error } = await client().from('pdf_notes').insert({
          batch_id: batchId,
          title,
          description: desc,
          storage_path: storagePath,
          external_url: extUrl
        });
        if (error) throw error;
        e.target.reset();
        showToast('Protected PDF note published!');
        await loadAllData();
      } catch (err) {
        showToast('PDF upload error: ' + (err.message || 'Failed'));
      } finally {
        btn.disabled = false;
        btn.textContent = 'Save PDF Note →';
      }
    });

    // Add Assessment
    document.getElementById('form-add-assessment')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        student_id: document.getElementById('as-student').value,
        week_label: document.getElementById('as-week').value.trim(),
        status: document.getElementById('as-status').value,
        title: document.getElementById('as-title').value.trim(),
        score_label: document.getElementById('as-score').value.trim(),
        instructor_feedback: document.getElementById('as-feedback').value.trim(),
        due_date: document.getElementById('as-due').value || null
      };
      if (!payload.student_id) {
        showToast('Select a registered student first.');
        return;
      }
      const { error } = await client().from('assessments').insert(payload);
      if (error) showToast('Error: ' + error.message);
      else {
        e.target.reset();
        showToast('Assessment saved!');
        await loadAllData();
      }
    });

    // Add Announcement
    document.getElementById('form-add-announcement')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const batchId = document.getElementById('an-batch').value || null;
      const payload = {
        batch_id: batchId,
        category: document.getElementById('an-cat').value,
        title: document.getElementById('an-title').value.trim(),
        body: document.getElementById('an-body').value.trim()
      };
      const { error } = await client().from('announcements').insert(payload);
      if (error) showToast('Error: ' + error.message);
      else {
        e.target.reset();
        showToast('Announcement published!');
        await loadAllData();
      }
    });

    // Sign Out
    document.getElementById('adm-signout-btn')?.addEventListener('click', async () => {
      if (client()) await client().auth.signOut();
      window.location.reload();
    });
  }

  /* ---------- Gate Auth Tabs ---------- */
  function switchGateTab(mode) {
    const valid = ['signin', 'setup', 'reset', 'newpass'];
    const target = valid.includes(mode) ? mode : 'signin';
    document.querySelectorAll('[data-gate-tab]').forEach((btn) => {
      if (btn.classList.contains('adm-auth-tab')) {
        btn.classList.toggle('is-active', btn.dataset.gateTab === target);
      }
    });
    document.querySelectorAll('[data-gate-pane]').forEach((pane) => {
      pane.classList.toggle('is-active', pane.dataset.gatePane === target);
    });
    setGateAlert('', '');
  }

  /* ---------- Bootstrap & Admin Auth Guard ---------- */
  async function init() {
    const sb = window.MT_SUPABASE;
    const gateView = document.getElementById('admin-gate-view');
    const appShell = document.getElementById('admin-app-shell');
    const setupBox = document.getElementById('adm-setup-box');
    const authBox = document.getElementById('adm-auth-box');
    const loginForm = document.getElementById('adm-login-form');
    const setupForm = document.getElementById('adm-setup-form');
    const resetForm = document.getElementById('adm-reset-form');
    const newpassForm = document.getElementById('adm-newpass-form');
    const signoutBtn = document.getElementById('adm-signout-btn');

    if (!sb || !sb.isConfigured()) {
      document.getElementById('adm-gate-title').textContent = 'Supabase Setup Required';
      document.getElementById('adm-gate-sub').textContent =
        'Your Admin Dashboard is ready — connect your free Supabase project to activate live login.';
      setupBox.style.display = 'block';
      authBox.style.display = 'none';
      return;
    }

    authBox.style.display = 'block';
    bindDashboardEvents();

    document.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-gate-tab]');
      if (tabBtn) {
        e.preventDefault();
        switchGateTab(tabBtn.dataset.gateTab);
      }
    });

    const checkSession = async () => {
      const res = await sb.getSessionWithProfile();
      if (res.user && res.profile && res.profile.role === 'admin' && res.profile.status === 'active') {
        gateView.style.display = 'none';
        appShell.style.display = 'grid';
        signoutBtn.style.display = 'inline-flex';
        await loadAllData();
        return true;
      }
      if (res.user) {
        signoutBtn.style.display = 'inline-flex';
        if (res.error) {
          setGateAlert(
            'Signed in, but could not read profiles table (' +
              (res.error.message || 'Data API disabled') +
              '). Make sure Enable Data API is ON for the public schema in Supabase.',
            'error'
          );
        } else if (!res.profile) {
          setGateAlert(
            'Signed in as ' +
              (res.user.email || '') +
              ', but no profile row was found. Re-run supabase/schema.sql or insert your admin profile in Supabase SQL Editor.',
            'error'
          );
        } else if (res.profile.role !== 'admin') {
          setGateAlert(
            'Signed in as ' +
              (res.user.email || 'student') +
              ', which does not have Admin permissions. Sign in with meintraumbd@gmail.com.',
            'error'
          );
        }
      }
      return false;
    };

    client().auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        gateView.style.display = 'block';
        appShell.style.display = 'none';
        switchGateTab('newpass');
        setGateAlert('Verified! Choose your new Admin password below.', 'info');
      }
    });

    await checkSession();

    // 1. Sign In
    loginForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('adm-email').value.trim().toLowerCase();
      const password = document.getElementById('adm-password').value;
      const btn = document.getElementById('adm-login-submit');
      btn.disabled = true;
      btn.textContent = 'Verifying Admin...';
      setGateAlert('', '');
      try {
        const { error } = await client().auth.signInWithPassword({ email, password });
        if (error) throw error;
        const ok = await checkSession();
        if (!ok) {
          btn.disabled = false;
          btn.textContent = 'Sign In to Admin Dashboard →';
        }
      } catch (err) {
        setGateAlert(
          (err.message || 'Invalid credentials.') +
            ' — If this is your first time, click "First-Time Setup" above to create your password.',
          'error'
        );
        btn.disabled = false;
        btn.textContent = 'Sign In to Admin Dashboard →';
      }
    });

    // 2. First-Time Admin Setup (Create Password)
    setupForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('adm-reg-email').value.trim().toLowerCase();
      const pass1 = document.getElementById('adm-reg-pass').value;
      const pass2 = document.getElementById('adm-reg-pass2').value;
      const btn = document.getElementById('adm-setup-submit');

      if (pass1.length < 6) {
        setGateAlert('Password must be at least 6 characters long.', 'error');
        return;
      }
      if (pass1 !== pass2) {
        setGateAlert('Passwords do not match. Please type the same password twice.', 'error');
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Creating Admin Account...';
      setGateAlert('', '');
      try {
        const { data, error } = await client().auth.signUp({
          email,
          password: pass1,
          options: {
            emailRedirectTo: window.location.origin + '/admin.html',
            data: { full_name: 'MEIN TRAUM Admin', phone: '+880 1990-949332', requested_level: 'C1' }
          }
        });
        if (error) throw error;
        if (data && data.session) {
          const ok = await checkSession();
          if (!ok) {
            btn.disabled = false;
            btn.textContent = 'Create Admin Account & Enter →';
          }
        } else {
          setGateAlert(
            'Account created! Check your Gmail inbox for the confirmation link (or turn OFF "Confirm email" in Supabase Authentication → Providers, then click Sign In).',
            'success'
          );
          btn.disabled = false;
          btn.textContent = 'Create Admin Account & Enter →';
        }
      } catch (err) {
        const msg = err.message || 'Could not create account.';
        setGateAlert(
          msg.toLowerCase().includes('already')
            ? 'This email already has an account! Use "Forgot / Reset Password?" on the Sign In tab to set a new password.'
            : msg,
          'error'
        );
        btn.disabled = false;
        btn.textContent = 'Create Admin Account & Enter →';
      }
    });

    // 3. Forgot / Reset Password
    resetForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('adm-reset-email').value.trim().toLowerCase();
      const btn = document.getElementById('adm-reset-submit');
      btn.disabled = true;
      btn.textContent = 'Sending Reset Email...';
      setGateAlert('', '');
      try {
        const { error } = await client().auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + '/admin.html'
        });
        if (error) throw error;
        setGateAlert('Password reset link sent to ' + email + '! Open Gmail and click the link to set your new password.', 'success');
      } catch (err) {
        setGateAlert(err.message || 'Could not send reset email.', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Send Password Reset Email →';
      }
    });

    // 4. Set New Password (Recovery Callback)
    newpassForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const p1 = document.getElementById('adm-new-pass').value;
      const p2 = document.getElementById('adm-new-pass2').value;
      const btn = document.getElementById('adm-newpass-submit');
      if (p1.length < 6) {
        setGateAlert('New password must be at least 6 characters.', 'error');
        return;
      }
      if (p1 !== p2) {
        setGateAlert('Passwords do not match.', 'error');
        return;
      }
      btn.disabled = true;
      btn.textContent = 'Saving Password...';
      try {
        const { error } = await client().auth.updateUser({ password: p1 });
        if (error) throw error;
        setGateAlert('Password updated! Entering Admin Dashboard...', 'success');
        await checkSession();
      } catch (err) {
        setGateAlert(err.message || 'Could not update password.', 'error');
        btn.disabled = false;
        btn.textContent = 'Save New Password & Enter →';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
