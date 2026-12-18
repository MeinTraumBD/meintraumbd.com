/* ==========================================================================
   MEIN TRAUM German Language Centre (meintraumbd.com)
   Live Admission Form Submission Engine (Regular Batch & Private Batch)
   Dual-Delivery:
     1) Live Google Sheets CRM Webhook (meintraumbd@gmail.com Apps Script)
     2) Full-Detail Admission Email to meintraumbd@gmail.com (verified FormSubmit)
     3) Instant Confirmation Receipt + 1-Click WhatsApp Screenshot Follow-up
   ========================================================================== */

(() => {
  'use strict';

  const CRM_WEBHOOK_URL =
    'https://script.google.com/macros/s/AKfycbwCwUwF2LQrglU4eCCyxmobXEX5zqEnpwhz5tUyJGc9aCE4bGn3TeMeWtx1LEhMO9bx/exec';
  const FULL_EMAIL_URL = 'https://formsubmit.co/ajax/8383714c3a07f2596d4b2795489b8428';
  const WHATSAPP_DIGITS = '8801990949332';

  function generateRefId(prefix) {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const rand = String(Math.floor(1000 + Math.random() * 9000));
    return `MT-${prefix}-${y}${m}${d}-${rand}`;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function collectFormEntries(form) {
    const fd = new FormData(form);
    const map = new Map();
    for (const [key, val] of fd.entries()) {
      if (key === '_honey') continue;
      const clean = String(val || '').trim();
      if (!clean) continue;
      if (map.has(key)) {
        map.set(key, map.get(key) + ', ' + clean);
      } else {
        map.set(key, clean);
      }
    }
    return Object.fromEntries(map.entries());
  }

  function buildWhatsAppUrl(batchLabel, refId, entries) {
    const lines = [
      `Assalamu Alaikum MEIN TRAUM Team,`,
      `I have submitted my official ${batchLabel} Admission Form on meintraumbd.com:`,
      `Ref ID: ${refId}`,
      entries['Full Name'] ? `Name: ${entries['Full Name']}` : '',
      entries['Phone / WhatsApp'] ? `Phone: ${entries['Phone / WhatsApp']}` : '',
      entries['Course Level'] ? `Level: ${entries['Course Level']}` : '',
      entries['Private Batch Format'] ? `Format: ${entries['Private Batch Format']}` : '',
      entries['Preferred Schedule'] ? `Schedule: ${entries['Preferred Schedule']}` : '',
      entries['Preferred Class Time Slot'] ? `Time Slot: ${entries['Preferred Class Time Slot']}` : '',
      entries['Payment Plan'] ? `Payment Plan: ${entries['Payment Plan']}` : '',
      entries['Payment Method'] ? `Method: ${entries['Payment Method']}` : '',
      entries['Amount Paid'] ? `Amount Paid: ${entries['Amount Paid']}` : '',
      entries['Transaction ID (TrxID)'] ? `TrxID: ${entries['Transaction ID (TrxID)']}` : '',
      `Sending my payment screenshot / confirming my seat now.`
    ].filter(Boolean);
    return `https://wa.me/${WHATSAPP_DIGITS}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    // 1-Click Copy Payment Number Buttons
    document.querySelectorAll('[data-copy-text]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = btn.getAttribute('data-copy-text') || '';
        const orig = btn.textContent;
        if (navigator.clipboard && text) {
          navigator.clipboard.writeText(text).then(() => {
            btn.textContent = 'Copied ✓';
            setTimeout(() => { btn.textContent = orig; }, 1800);
          }).catch(() => {});
        }
      });
    });

    const form = document.getElementById('mt-admission-form');
    if (!form) return;

    const batchType = form.dataset.batchType === 'private' ? 'private' : 'regular';
    const batchLabel = batchType === 'private' ? 'Private Batch' : 'Regular Batch';
    const refPrefix = batchType === 'private' ? 'PRV' : 'REG';

    const alertBox = document.getElementById('adm-error-alert');
    const submitBtn = document.getElementById('adm-submit-btn');
    const receiptCard = document.getElementById('adm-receipt-card');

    function showError(msg) {
      if (!alertBox) return;
      alertBox.textContent = msg;
      alertBox.classList.add('is-visible');
      alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function clearError() {
      if (!alertBox) return;
      alertBox.textContent = '';
      alertBox.classList.remove('is-visible');
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearError();

      // Native HTML validation + custom phone & checkbox group checks
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const phoneInput = form.querySelector('input[name="Phone / WhatsApp"]');
      const phoneDigits = (phoneInput?.value || '').replace(/[^\d]/g, '');
      if (phoneDigits.length < 8) {
        showError('Please enter a valid Phone / WhatsApp number (at least 8 digits). | অনুগ্রহ করে সঠিক ফোন / হোয়াটসঅ্যাপ নম্বর দিন।');
        phoneInput?.focus();
        return;
      }

      // Check required checkbox groups (e.g., Preferred Days / Focus Areas on Private form)
      const reqGroups = form.querySelectorAll('[data-require-one-checkbox]');
      for (const grp of reqGroups) {
        if (!grp.querySelector('input[type="checkbox"]:checked')) {
          const title = grp.getAttribute('data-require-one-checkbox') || 'this section';
          showError(`Please select at least one option for "${title}". | অনুগ্রহ করে "${title}" থেকে অন্তত একটি অপশন নির্বাচন করুন।`);
          grp.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
      }

      const honey = (form.querySelector('input[name="_honey"]')?.value || '').trim();
      if (honey) return;

      const entries = collectFormEntries(form);
      const refId = generateRefId(refPrefix);
      const waUrl = buildWhatsAppUrl(batchLabel, refId, entries);

      const originalBtnText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting Application... / আবেদন জমা হচ্ছে...';
      }

      // 1) Structured payload for existing MEIN TRAUM Google Sheets CRM
      const crmPayload = {
        name: `[${batchType === 'private' ? 'PRIVATE' : 'REGULAR'} ADMISSION] ${entries['Full Name'] || 'Student'} (${refId})`,
        phone: entries['Phone / WhatsApp'] || '',
        email: entries['Active Email'] || '',
        level: entries['Course Level'] || '',
        batch:
          entries['Preferred Schedule'] ||
          [entries['Private Batch Format'], entries['Weekly Frequency'], entries['Preferred Class Time Slot']]
            .filter(Boolean)
            .join(' • ') ||
          batchLabel,
        goal: [
          entries['Primary Goal'] || entries['Goal & Focus Areas'] || '',
          entries['Payment Plan'] ? `Pay: ${entries['Payment Plan']}` : '',
          entries['Amount Paid'] ? `Amt: ${entries['Amount Paid']}` : '',
          entries['Transaction ID (TrxID)'] ? `TrxID: ${entries['Transaction ID (TrxID)']}` : ''
        ]
          .filter(Boolean)
          .join(' | '),
        _honey: '',
        source: `meintraumbd.com/${batchType}-admission`
      };

      // 2) Full-detail payload for verified FormSubmit -> meintraumbd@gmail.com
      const emailPayload = {
        'Application Reference ID': refId,
        'Admission Type': `${batchLabel} Admission`,
        ...entries,
        _subject: `[${batchLabel.toUpperCase()} ADMISSION] ${entries['Full Name'] || 'Student'} — ${entries['Course Level'] || 'German Course'} (${refId})`,
        _template: 'table',
        _captcha: 'false',
        _replyto: entries['Active Email'] || '',
        _autoresponse:
          `Assalamu Alaikum ${entries['Full Name'] || 'Student'},\n\n` +
          `Thank you! Your MEIN TRAUM ${batchLabel} Admission Application (${refId}) has been received.\n` +
          `আপনার MEIN TRAUM ${batchType === 'private' ? 'প্রাইভেট ব্যাচ' : 'রেগুলার ব্যাচ'} ভর্তি আবেদন (${refId}) সফলভাবে গৃহীত হয়েছে।\n\n` +
          `Our admission team will verify your details & contact you on WhatsApp/Phone within 24 hours.\n` +
          `For instant payment screenshot confirmation, message WhatsApp: +880 1990-949332.\n\n` +
          `— MEIN TRAUM German Language Centre (https://meintraumbd.com)`
      };

      const crmPromise = fetch(CRM_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(crmPayload)
      })
        .then((r) => r.json().catch(() => ({})))
        .then((d) => d && d.ok === true)
        .catch(() => false);

      const emailPromise = fetch(FULL_EMAIL_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(emailPayload)
      })
        .then((r) => r.json().catch(() => ({})))
        .then((d) => Boolean(d && (d.success === true || d.success === 'true')))
        .catch(() => false);

      const [crmOk, emailOk] = await Promise.all([crmPromise, emailPromise]);

      if (crmOk || emailOk) {
        // Show official confirmation receipt card
        form.style.display = 'none';
        if (receiptCard) {
          const refEl = document.getElementById('receipt-ref-id');
          const tbody = document.getElementById('receipt-summary-body');
          const waBtn = document.getElementById('receipt-wa-btn');
          if (refEl) refEl.textContent = refId;
          if (waBtn) waBtn.setAttribute('href', waUrl);
          if (tbody) {
            const summaryKeys = [
              'Full Name',
              'Phone / WhatsApp',
              'Active Email',
              'Course Level',
              'Private Batch Format',
              'Preferred Schedule',
              'Preferred Class Time Slot',
              'Payment Plan',
              'Payment Method',
              'Amount Paid',
              'Transaction ID (TrxID)'
            ];
            tbody.innerHTML = summaryKeys
              .filter((k) => entries[k])
              .map(
                (k) =>
                  `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(entries[k])}</td></tr>`
              )
              .join('');
          }
          receiptCard.classList.add('is-visible');
          receiptCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else {
        showError(
          'Network issue while submitting automatically. Please tap the green WhatsApp button below to submit your application instantly with zero data loss.'
        );
        const fallbackWa = document.getElementById('adm-fallback-wa');
        if (fallbackWa) {
          fallbackWa.setAttribute('href', waUrl);
          fallbackWa.style.display = 'inline-flex';
        }
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    });
  });
})();
