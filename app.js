/* ==========================================================================
   The Biotech Committee Readout — runtime
   Renders landing → 4 sections → submit → thanks
   State persists in localStorage (key: 'biotech-readout-state')
   ========================================================================== */

const STORAGE_KEY = 'biotech-readout-state';

// PUT YOUR WEBHOOK HERE (Airtable webhook, n8n endpoint, your custom API, etc.)
// On submit we POST application/json with {answers, segment, ts, ua}.
const WEBHOOK_URL = ''; // e.g. 'https://hooks.example.com/biotech-readout'

const state = loadState() || {
  step: 0,            // 0 = landing, 1..4 = sections, 5 = thanks
  answers: {},        // { Q1: '...', Q6: ['...','...'], ... }
};

const $app = document.getElementById('app');

function loadState() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); }
  catch { return null; }
}
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}

function escapeHtml(s = '') {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* ----------------------------- routing ------------------------------------ */

function go(step) {
  state.step = step;
  saveState();
  render();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function start() { go(1); }

function reset() {
  clearState();
  state.step = 0;
  state.answers = {};
  saveState();
  render();
}

/* ----------------------------- render ------------------------------------- */

function render() {
  if (state.step === 0) return renderLanding();
  if (state.step >= 1 && state.step <= 4) return renderSection(state.step);
  if (state.step === 5) return renderThanks();
}

/* ----------------------------- landing ------------------------------------ */

function renderLanding() {
  $app.innerHTML = `
    <header class="site-header">
      <a href="#" class="brand" onclick="event.preventDefault();reset();">norml.studio</a>
    </header>

    <div class="spark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2 L13.5 9 L21 10.5 L13.5 12 L12 19 L10.5 12 L3 10.5 L10.5 9 Z M19 3 L19.7 5.3 L22 6 L19.7 6.7 L19 9 L18.3 6.7 L16 6 L18.3 5.3 Z M5 14 L5.7 16.3 L8 17 L5.7 17.7 L5 20 L4.3 17.7 L2 17 L4.3 16.3 Z"/>
      </svg>
    </div>

    <main class="shell">
      <section class="hero">
        <div>
          <h1 class="hero-title">Is your website <span class="accent-orange">winning the committee</span> or losing it after the demo?</h1>
        </div>
        <aside class="hero-side">
          <p class="hero-sub">Anonymous survey for biotech SaaS teams. We are collecting real data on how buying committees evaluate vendors across segments — which gates stall deals, where champions lose internal support, and what signals are missing. Fill it out, and when we have enough responses, you get the aggregate picture for your segment: patterns, gaps, and benchmarks you can actually use.</p>
          <div class="hero-cta-row">
            <a href="#" class="btn btn-primary" onclick="event.preventDefault();start();">Start the Readout <span class="arrow">→</span></a>
            <a href="#how" class="btn btn-secondary">How it works</a>
          </div>
          <p class="hero-meta">4 sections · ~7 minutes · fully anonymous · aggregate results shared with participants</p>
        </aside>
      </section>

      <hr class="section-divider" />

      <section id="how" class="section">
        <h2 class="section-title">How the Readout works</h2>
        <p class="section-sub">Answer honest questions about your current reality. No aspirational responses — just what you actually observe in your last three deals.</p>
        <div class="how-grid">
          <article class="how-card">
            <h3 class="how-card-title">4 diagnostic sections</h3>
            <svg class="how-card-icon" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <rect x="8" y="36" width="10" height="22"/>
              <rect x="22" y="22" width="10" height="36"/>
              <rect x="36" y="28" width="10" height="30"/>
              <rect x="50" y="14" width="10" height="44"/>
            </svg>
            <p class="how-card-body">Structured questions across Where you are, How you sell, Your segment specifics (branched), and the Four committee gates.</p>
          </article>

          <article class="how-card">
            <h3 class="how-card-title">Segment-specific, named incumbents</h3>
            <svg class="how-card-icon" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <path d="M34 6 L14 36 L28 36 L24 58 L50 26 L34 26 Z" fill="currentColor"/>
            </svg>
            <p class="how-card-body">Section 3 adapts to your product — eClinical, lab informatics, regulatory/QMS, pharmacovigilance, RWE, bioprocess, or AI drug discovery. Real vocabulary, named incumbents.</p>
          </article>

          <article class="how-card">
            <h3 class="how-card-title">Aggregate findings, not a sales pitch</h3>
            <svg class="how-card-icon" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="32" cy="32" r="24"/>
              <path d="M20 33 L29 42 L46 22"/>
            </svg>
            <p class="how-card-body">When we collect enough responses across the industry, every participant receives the aggregate findings — patterns, benchmarks, and insights by segment and stage. No individual data is ever shared.</p>
          </article>
        </div>
        <div class="anon-notice">
          <p class="anon-notice-text"><strong>Your data is anonymous.</strong> We do not collect names, company names, or any information that identifies you or your organization. Responses are aggregated across the industry. Individual answers are never shared, published, or used for sales outreach.</p>
        </div>
      </section>

      <hr class="section-divider" />

      <section class="gates-section">
        <h2 class="gates-title">The 4 committee gates we benchmark you against</h2>
        <div class="gates-right">
          <div class="gates-list">
            <div class="gate-row">
              <h3 class="gate-name">Scientific credibility</h3>
              <p class="gate-desc">Half your committee evaluates you as a peer. Methodology, peer-reviewed validation, named scientific advisors — most agencies treat this as decoration, your CSO buyer treats it as half the site.</p>
            </div>
            <div class="gate-row">
              <h3 class="gate-name">Regulatory posture</h3>
              <p class="gate-desc">SOC 2 Type II, 21 CFR Part 11, HIPAA / BAA, GxP, EU AI Act readiness. Procurement Googles for these before they read your pricing. Absent on the site means stalled in review.</p>
            </div>
            <div class="gate-row">
              <h3 class="gate-name">Integration story</h3>
              <p class="gate-desc">ELN / LIMS / LIS / EMR / SSO / SAML / API. The committee's tech lead asks "can this talk to what we have?" — generic platform copy is not an answer.</p>
            </div>
            <div class="gate-row">
              <h3 class="gate-name">Champion enablement</h3>
              <p class="gate-desc">Your champion is not in the room when the committee evaluates you. The site has to do the work they would have done — named customers, forwardable materials, team credentials, ROI templates.</p>
            </div>
          </div>
          <div class="gates-cta">
            <a href="#" class="btn btn-primary" onclick="event.preventDefault();start();">Begin the Readout <span class="arrow">→</span></a>
          </div>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      The Biotech Committee Readout · by <a href="https://norml.studio">Norml Studio</a>
    </footer>
  `;
}

/* ----------------------------- sections ----------------------------------- */

function getQuestionsForStep(step) {
  const sec = SURVEY.sections[step - 1];
  if (!sec.branched) return { sec, questions: sec.questions };
  // Branched: pull from selected segment in Q2
  const segment = state.answers.Q2 || 'A';
  const branch = SURVEY.branches[segment] || SURVEY.branches.A;
  return { sec, questions: branch.questions, segmentLabel: branch.label };
}

function renderProgress(step) {
  const labels = SURVEY.sections.map(s => s.title);
  return `
    <div class="progress-bar">
      ${labels.map((l, i) => {
        const idx = i + 1;
        const cls = idx === step ? 'active' : (idx < step ? 'done' : '');
        return `<div class="progress-step ${cls}">
          <span class="step-num">Step ${idx} of 4</span>
          <span class="step-name">${escapeHtml(l)}</span>
        </div>`;
      }).join('')}
    </div>
  `;
}

function renderSection(step) {
  const { sec, questions, segmentLabel } = getQuestionsForStep(step);
  const subText = segmentLabel ? `Branch: ${segmentLabel}. ${sec.sub}` : sec.sub;

  $app.innerHTML = `
    <header class="site-header">
      <a href="#" class="brand" onclick="event.preventDefault();reset();">norml.studio</a>
    </header>

    <div class="spark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2 L13.5 9 L21 10.5 L13.5 12 L12 19 L10.5 12 L3 10.5 L10.5 9 Z M19 3 L19.7 5.3 L22 6 L19.7 6.7 L19 9 L18.3 6.7 L16 6 L18.3 5.3 Z M5 14 L5.7 16.3 L8 17 L5.7 17.7 L5 20 L4.3 17.7 L2 17 L4.3 16.3 Z"/>
      </svg>
    </div>

    ${renderProgress(step)}

    <main class="survey-shell">
      <p class="section-eyebrow">${escapeHtml(sec.eyebrow)}</p>
      <h1 class="survey-section-title">${escapeHtml(sec.title)}</h1>
      <p class="survey-section-sub">${escapeHtml(subText)}</p>

      <form id="survey-form" onsubmit="event.preventDefault();advance();">
        ${questions.map((q, i) => renderQuestion(q, i + 1)).join('')}

        <div class="section-nav">
          <button type="button" class="btn btn-secondary" ${step === 1 ? 'hidden' : ''} onclick="back();">← Back</button>
          <button type="submit" class="btn btn-primary">${step === 4 ? 'Submit Readout' : 'Next'} <span class="arrow">→</span></button>
        </div>
      </form>
    </main>

    <footer class="site-footer">The Biotech Committee Readout · by <a href="https://norml.studio">Norml Studio</a></footer>
  `;

  // Wire up option toggles
  $app.querySelectorAll('.option').forEach(el => {
    el.addEventListener('click', () => toggleOption(el));
    el.addEventListener('keydown', e => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggleOption(el); }
    });
  });
}

function renderQuestion(q, num) {
  const numStr = String(num).padStart(2, '0');
  const helperText = q.helper ? escapeHtml(q.helper) : '';
  const helper = `<p class="q-helper" data-q-id="${q.id}-helper" ${helperText ? '' : 'hidden'}>${helperText}</p>`;
  const head = `
    <div class="q-head">
      <span class="q-num">${numStr}</span>
      <h3 class="q-label">${escapeHtml(q.label)}</h3>
    </div>
    ${helper}
  `;

  if (q.type === 'textarea') {
    const val = escapeHtml(state.answers[q.id] || '');
    return `
      <div class="q-card" data-q-id="${q.id}" data-q-type="${q.type}">
        ${head}
        <textarea class="textarea" rows="3" placeholder="${escapeHtml(q.placeholder || '')}" oninput="setAnswer('${q.id}', this.value);">${val}</textarea>
      </div>
    `;
  }

  if (q.type === 'email' || q.type === 'text') {
    const val = escapeHtml(state.answers[q.id] || '');
    return `
      <div class="q-card" data-q-id="${q.id}" data-q-type="${q.type}">
        ${head}
        <input class="${q.type === 'email' ? 'email-input' : 'text-input'}" type="${q.type}" placeholder="${escapeHtml(q.placeholder || '')}" value="${val}" oninput="setAnswer('${q.id}', this.value);" />
      </div>
    `;
  }

  // single / multi options — use <div role="..."> not <label> (avoids native dbl-click)
  const selected = state.answers[q.id];
  const role = q.type === 'multi' ? 'checkbox' : 'radio';
  const optionsHtml = q.options.map((raw) => {
    const opt = (typeof raw === 'object') ? raw : { value: raw, label: raw };
    const isSelected =
      q.type === 'multi'
        ? Array.isArray(selected) && selected.includes(opt.value)
        : selected === opt.value;
    const ariaChecked = isSelected ? 'true' : 'false';
    const indicator = q.type === 'multi' ? 'checkbox' : 'radio';
    return `
      <div class="option ${isSelected ? 'selected' : ''}"
           role="${role}"
           aria-checked="${ariaChecked}"
           tabindex="0"
           data-q-id="${q.id}"
           data-value="${escapeHtml(opt.value)}"
           data-q-type="${q.type}">
        <span class="${indicator}" aria-hidden="true"></span>
        <span class="option-text">${escapeHtml(opt.label)}</span>
      </div>
    `;
  }).join('');

  return `
    <div class="q-card" data-q-id="${q.id}" data-q-type="${q.type}">
      ${head}
      <div class="options" role="${q.type === 'multi' ? 'group' : 'radiogroup'}">${optionsHtml}</div>
    </div>
  `;
}

function toggleOption(el) {
  const qid = el.getAttribute('data-q-id');
  const value = el.getAttribute('data-value');
  const qtype = el.getAttribute('data-q-type');

  if (qtype === 'multi') {
    const cur = Array.isArray(state.answers[qid]) ? [...state.answers[qid]] : [];
    const ix = cur.indexOf(value);
    if (ix >= 0) cur.splice(ix, 1);
    else cur.push(value);
    state.answers[qid] = cur;
    const isSelected = cur.includes(value);
    el.classList.toggle('selected', isSelected);
    el.setAttribute('aria-checked', isSelected ? 'true' : 'false');
  } else {
    // single — clear siblings
    const siblings = $app.querySelectorAll(`.option[data-q-id="${qid}"]`);
    siblings.forEach(s => {
      s.classList.remove('selected');
      s.setAttribute('aria-checked', 'false');
    });
    el.classList.add('selected');
    el.setAttribute('aria-checked', 'true');
    state.answers[qid] = value;
  }
  saveState();
  // clear any visible error for this question
  const helper = $app.querySelector(`[data-q-id="${qid}-helper"]`);
  if (helper && helper.classList.contains('error')) {
    const orig = helper.getAttribute('data-original-text') || '';
    if (orig) { helper.textContent = orig; helper.classList.remove('error'); }
    else { helper.hidden = true; helper.textContent = ''; helper.classList.remove('error'); }
  }
}

function setAnswer(qid, value) {
  state.answers[qid] = value;
  saveState();
}

/* ----------------------------- validation -------------------------------- */

function validateStep(step) {
  const { questions } = getQuestionsForStep(step);
  const missing = [];
  for (const q of questions) {
    if (!q.required) continue;
    const v = state.answers[q.id];
    if (v == null) { missing.push(q); continue; }
    if (q.type === 'multi' && (!Array.isArray(v) || v.length === 0)) { missing.push(q); continue; }
    if ((q.type === 'text' || q.type === 'textarea' || q.type === 'email') && !String(v).trim()) { missing.push(q); continue; }
    if (q.type === 'email' && !/^\S+@\S+\.\S+$/.test(String(v).trim())) { missing.push(q); continue; }
    if (q.type === 'single' && !v) { missing.push(q); continue; }
  }
  return missing;
}

function showErrors(missing) {
  // Mark all helpers
  for (const q of missing) {
    const helper = $app.querySelector(`[data-q-id="${q.id}-helper"]`);
    if (helper) {
      if (!helper.getAttribute('data-original-text')) {
        helper.setAttribute('data-original-text', helper.textContent || '');
      }
      helper.textContent = q.type === 'email' ? 'Please enter a valid work email.' : 'Please answer this question.';
      helper.classList.add('error');
      helper.hidden = false;
    }
  }
  // Scroll to first
  if (missing.length) {
    const first = $app.querySelector(`.q-card[data-q-id="${missing[0].id}"]`);
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

/* ----------------------------- nav --------------------------------------- */

function advance() {
  const missing = validateStep(state.step);
  if (missing.length) { showErrors(missing); return; }
  if (state.step < 4) { go(state.step + 1); return; }
  submit();
}

function back() {
  if (state.step > 1) go(state.step - 1);
}

/* ----------------------------- submit ------------------------------------ */

async function submit() {
  // Build payload
  const payload = {
    submitted_at: new Date().toISOString(),
    user_agent: navigator.userAgent,
    segment: state.answers.Q2 || null,
    segment_label: (SURVEY.branches[state.answers.Q2] || {}).label || null,
    answers: state.answers,
  };

  // Optimistic UI
  go(5);

  if (WEBHOOK_URL) {
    try {
      const res = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) console.warn('Webhook returned', res.status);
    } catch (e) {
      console.warn('Webhook submit failed:', e);
      // Keep response in localStorage so it's not lost
      localStorage.setItem('biotech-readout-last-payload', JSON.stringify(payload));
    }
  } else {
    // No webhook configured — store locally for inspection
    localStorage.setItem('biotech-readout-last-payload', JSON.stringify(payload));
    console.info('No WEBHOOK_URL set; payload stored under biotech-readout-last-payload', payload);
  }
}

/* ----------------------------- thanks ------------------------------------ */

function renderThanks() {
  $app.innerHTML = `
    <header class="site-header">
      <a href="#" class="brand" onclick="event.preventDefault();reset();">norml.studio</a>
    </header>

    <main class="thanks">
      <p class="thanks-eyebrow">Submission received</p>
      <h1 class="thanks-title">Thank you for contributing to the study.</h1>
      <p class="thanks-body">Your responses are fully anonymous. When we collect enough data across the biotech SaaS industry, we will publish aggregate findings — patterns, benchmarks, and insights on how committees evaluate vendors across segments and stages. No individual data is ever shared.</p>
      <p class="thanks-body">We will share the results publicly once we reach a meaningful sample size. Follow Norml Studio to stay updated.</p>
      <p class="thanks-meta"><span class="check">✓</span> Segment: ${escapeHtml((SURVEY.branches[state.answers.Q2] || {}).label || '—')}</p>
      <p class="thanks-meta"><span class="check">✓</span> Stage: ${escapeHtml(state.answers.Q1 || '—')}</p>
    </main>

    <footer class="site-footer">The Biotech Committee Readout · by <a href="https://norml.studio">Norml Studio</a></footer>
  `;
}

/* ----------------------------- expose ------------------------------------ */

window.start = start;
window.advance = advance;
window.back = back;
window.reset = reset;
window.setAnswer = setAnswer;

/* ----------------------------- boot -------------------------------------- */

document.addEventListener('DOMContentLoaded', render);
