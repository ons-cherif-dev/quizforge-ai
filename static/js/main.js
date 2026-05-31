/* ══════════════════════════════════════════
   QuizForge AI — main.js
   ══════════════════════════════════════════ */

'use strict';

/* ─── State ─── */
let pdfText      = '';
let questions    = [];
let currentQ     = 0;
let score        = 0;
let answers      = [];
let selectedLang = 'Français';
let selectedDiff = 'facile';

/* ─── DOM helpers ─── */
const $    = id => document.getElementById(id);
const SECTIONS = ['upload', 'config', 'quiz', 'results'];

/* ══════════════════════════════════════════
   STEPPER  (défini EN PREMIER)
   ══════════════════════════════════════════ */
function setStep(n) {
  SECTIONS.forEach((id, i) => {
    const el = $('s-' + id);
    if (!el) return;
    i + 1 === n ? el.classList.remove('hidden') : el.classList.add('hidden');
  });
  for (let i = 1; i <= 4; i++) {
    const el = $('step' + i);
    if (!el) continue;
    el.className = 'step' + (i < n ? ' done' : i === n ? ' active' : '');
  }
}

/* ══════════════════════════════════════════
   TOAST
   ══════════════════════════════════════════ */
function toast(msg, isErr = false) {
  const t = $('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'toast show' + (isErr ? ' err' : '');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.className = 'toast', 3200);
}

/* ══════════════════════════════════════════
   UPLOAD / DRAG & DROP
   ══════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', function () {

  const dropzone = $('dropzone');
  const pdfInput = $('pdfInput');

  if (dropzone) {
    dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag'); });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag'));
    dropzone.addEventListener('drop', e => {
      e.preventDefault(); dropzone.classList.remove('drag');
      const file = e.dataTransfer.files[0];
      if (file?.type === 'application/pdf') handleFile(file);
      else toast('Seuls les fichiers PDF sont acceptés', true);
    });
    dropzone.addEventListener('click', e => { if (e.target !== pdfInput) pdfInput.click(); });
  }

  if (pdfInput) {
    pdfInput.addEventListener('change', () => { if (pdfInput.files[0]) handleFile(pdfInput.files[0]); });
  }

  /* checkbox style */
  document.querySelectorAll('.type-item input').forEach(cb =>
    cb.addEventListener('change', () => cb.closest('.type-item').classList.toggle('checked', cb.checked))
  );

});

/* ─── pickers ─── */
window.pickLang = function(btn) {
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  selectedLang = btn.dataset.lang;
};

window.pickDiff = function(btn) {
  document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  selectedDiff = btn.dataset.diff;
};

window.resetUpload = function() { resetAll(); };

/* ══════════════════════════════════════════
   HANDLE FILE
   ══════════════════════════════════════════ */
async function handleFile(file) {
  toast('Extraction du texte PDF…');
  const fd = new FormData();
  fd.append('pdf', file);

  try {
    const res  = await fetch('/extract', { method: 'POST', body: fd });
    const data = await res.json();
    if (data.error) { toast(data.error, true); return; }

    pdfText = data.text;
    const fn = $('file-name');
    const fm = $('file-meta');
    if (fn) fn.textContent = file.name;
    if (fm) fm.textContent = `${data.word_count.toLocaleString()} mots extraits`;
    setStep(2);
  } catch(e) {
    toast('Erreur réseau : ' + e.message, true);
  }
}

/* ══════════════════════════════════════════
   GENERATE QUIZ
   ══════════════════════════════════════════ */
window.generateQuiz = async function() {
  const numEl = $('numQ');
  const n     = numEl ? parseInt(numEl.value) : 5;
  const types = [...document.querySelectorAll('input[name="qtype"]:checked')].map(c => c.value);

  if (!types.length) { toast('Sélectionnez au moins un type de question', true); return; }

  const loading = $('loading');
  const genBtn  = $('genBtn');
  if (loading) loading.classList.remove('hidden');
  if (genBtn)  genBtn.disabled = true;
  animateProgress();

  try {
    const res  = await fetch('/generate', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: pdfText, num_questions: n,
        difficulty: selectedDiff, question_types: types, language: selectedLang
      })
    });
    const data = await res.json();
    clearInterval(window._pbarTimer);
    if (loading) loading.classList.add('hidden');
    if (genBtn)  genBtn.disabled = false;

    if (data.error) { toast(data.error, true); return; }
    questions = data.questions;
    startQuiz();
  } catch(e) {
    clearInterval(window._pbarTimer);
    if (loading) loading.classList.add('hidden');
    if (genBtn)  genBtn.disabled = false;
    toast('Erreur réseau : ' + e.message, true);
  }
};

function animateProgress() {
  const bar  = $('pbar');
  const msgs = [
    'Extraction du contenu…',
    'Analyse des concepts clés…',
    'Génération des questions…',
    'Vérification de la qualité…',
    'Finalisation…'
  ];
  let p = 0, mi = 0;
  window._pbarTimer = setInterval(() => {
    p = Math.min(p + Math.random() * 12, 90);
    if (bar) bar.style.width = p + '%';
    const lm = $('load-msg');
    if (lm && mi < msgs.length - 1 && p > (mi + 1) * 18)
      lm.textContent = msgs[++mi];
  }, 400);
}

/* ══════════════════════════════════════════
   QUIZ LOGIC
   ══════════════════════════════════════════ */
function startQuiz() {
  currentQ = 0; score = 0;
  answers  = new Array(questions.length).fill(null);
  const ls = $('live-score');
  if (ls) ls.textContent = '0';
  setStep(3);
  renderQuestion();
}

function renderQuestion() {
  const q     = questions[currentQ];
  const total = questions.length;
  const pct   = Math.round((currentQ / total) * 100);

  const qc = $('q-counter'); if (qc) qc.textContent = `Question ${currentQ + 1} / ${total}`;
  const qp = $('q-pct');     if (qp) qp.textContent = pct + ' %';
  const qf = $('qp-fill');   if (qf) qf.style.width = pct + '%';

  const sb = $('submitBtn'); if (sb) sb.style.display = 'inline-flex';
  const nb = $('nextBtn');   if (nb) nb.style.display = 'none';

  const tagClass = { mcq: 'mcq', tf: 'tf', open: 'open' }[q.type] || 'mcq';
  const tagLabel = { mcq: '📋 QCM', tf: '✅ Vrai / Faux', open: '✏️ Réponse ouverte' }[q.type];
  const letters  = ['A','B','C','D'];

  let body = '';
  if (q.type === 'open') {
    body = `<textarea class="open-input" id="openAns" placeholder="Tapez votre réponse ici…"></textarea>`;
  } else {
    body = `<div class="opts">${
      (q.options || []).map((o, i) => `
        <button class="opt" data-i="${i}" onclick="pickOpt(this)">
          <span class="opt-letter">${letters[i] || i+1}</span><span>${o}</span>
        </button>`).join('')
    }</div>`;
  }

  const card = $('q-card');
  if (card) card.innerHTML = `
    <div class="q-tag ${tagClass}">${tagLabel}</div>
    <div class="q-text">${currentQ + 1}. ${q.question}</div>
    ${body}
    <div class="feedback" id="feedback"></div>`;
}

window.pickOpt = function(btn) {
  document.querySelectorAll('.opt').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
};

window.submitAnswer = function() {
  const q = questions[currentQ];
  let userAnswer = null;

  if (q.type === 'open') {
    const oa = $('openAns');
    userAnswer = oa?.value?.trim();
    if (!userAnswer) { toast('Tapez une réponse avant de valider'); return; }
  } else {
    const sel = document.querySelector('.opt.selected');
    if (!sel) { toast('Sélectionnez une réponse'); return; }
    userAnswer = (q.options || [])[parseInt(sel.dataset.i)];
    console.log("=== DEBUG ===");
    console.log("Question:", q.question);
    console.log("Options:", q.options);
    console.log("q.answer (modèle):", q.answer, "| typeof:", typeof q.answer);
    console.log("userAnswer (user):", userAnswer, "| typeof:", typeof userAnswer);
  }

  // ─── Normalisation ───
  const normalize = val => String(val ?? '').toLowerCase().trim();
  const letters   = ['A','B','C','D'];

  let isCorrect = false;

  if (q.type === 'open') {
    const exp = normalize(q.answer);
    const gvn = normalize(userAnswer);
    isCorrect  = gvn.includes(exp.slice(0, 15)) || exp.includes(gvn.slice(0, 15));

  } else if (q.type === 'tf') {
    // Le modèle peut retourner : true/false, "Vrai"/"Faux", "True"/"False", "A"/"B"
    const truthy  = ['true', 'vrai', 'yes', 'oui', 'a'];
    const falsy   = ['false', 'faux', 'no', 'non', 'b'];
    const normAns = normalize(q.answer);
    const normUsr = normalize(userAnswer);
    const ansVal  = truthy.includes(normAns) ? 'true' : falsy.includes(normAns) ? 'false' : normAns;
    const usrVal  = truthy.includes(normUsr) ? 'true' : falsy.includes(normUsr) ? 'false' : normUsr;
    isCorrect     = ansVal === usrVal;

  } else {
    // MCQ — le modèle retourne soit "A"/"B"/"C"/"D" soit le texte complet de l'option
    const normAnswer = normalize(q.answer);
    const normUser   = normalize(userAnswer);
    const letterIdx  = letters.indexOf(q.answer?.toUpperCase?.());

    if (letterIdx !== -1) {
      // q.answer est une lettre → compare avec l'option correspondante
      const correctOptionText = normalize((q.options || [])[letterIdx]);
      isCorrect = normUser === correctOptionText;
    } else {
      // q.answer est le texte complet → compare directement
      isCorrect = normUser === normAnswer;
    }
  }

  // ─── Highlight des options ───
  if (q.type !== 'open') {
    document.querySelectorAll('.opt').forEach(btn => {
      btn.disabled = true;
      const idx = parseInt(btn.dataset.i);
      const txt = normalize((q.options || [])[idx]);

      const normAnswer  = normalize(q.answer);
      const letterIdx   = letters.indexOf(q.answer?.toUpperCase?.());
      const correctText = letterIdx !== -1
        ? normalize((q.options || [])[letterIdx])
        : normAnswer;

      if (txt === correctText)             btn.classList.add('correct');
      else if (txt === normalize(userAnswer) && !isCorrect) btn.classList.add('wrong');
    });
  }

  answers[currentQ] = { userAnswer, correct: isCorrect };
  if (isCorrect) {
    score += 10;
    const ls = $('live-score'); if (ls) ls.textContent = score;
  }

  const fb = $('feedback');
  if (fb) {
    fb.className = `feedback show ${isCorrect ? 'correct' : 'wrong'}`;
    fb.innerHTML = `
      <div class="feedback-title">${isCorrect ? '✅ Bonne réponse !' : '❌ Mauvaise réponse'}</div>
      <div>${q.type === 'open' ? `Réponse attendue : <strong>${q.answer}</strong>. ` : ''}${q.explanation || ''}</div>`;
  }

  const sb = $('submitBtn'); if (sb) sb.style.display = 'none';
  const isLast = (currentQ === questions.length - 1);
  const nb = $('nextBtn');
  if (nb) {
    nb.style.display = 'inline-flex';
    nb.textContent   = isLast ? '🏆 Voir mes résultats' : 'Suivant →';
  }
};

window.skipQ = function() {
  answers[currentQ] = { userAnswer: null, correct: false };
  currentQ < questions.length - 1 ? (currentQ++, renderQuestion()) : showResults();
};

window.nextQ = function() {
  currentQ < questions.length - 1 ? (currentQ++, renderQuestion()) : showResults();
};

/* ══════════════════════════════════════════
   RESULTS
   ══════════════════════════════════════════ */
function showResults() {
  setStep(4);
  const total   = questions.length;
  const correct = answers.filter(a => a?.correct).length;
  const skipped = answers.filter(a => a?.userAnswer === null).length;
  const wrong   = total - correct - skipped;
  const pct     = Math.round((correct / total) * 100);

  const arc = $('score-arc');
  if (arc) {
    setTimeout(() => {
      arc.style.transition       = 'stroke-dashoffset 1s cubic-bezier(.4,0,.2,1)';
      arc.style.strokeDashoffset = 314 * (1 - pct / 100);
    }, 100);
  }

  const rp = $('ring-pct');   if (rp) rp.textContent = pct + ' %';
  const sc = $('s-correct');  if (sc) sc.textContent = correct;
  const sw = $('s-wrong');    if (sw) sw.textContent = wrong;
  const ss = $('s-skip');     if (ss) ss.textContent = skipped;

  const grades = [
    [90, '🏆 Excellent !',  'Vous maîtrisez parfaitement ce sujet !'],
    [70, '🎯 Très bien !',  'Bonne compréhension du document.'],
    [50, '📚 Assez bien',   'Quelques points à revoir.'],
    [0,  '💪 À améliorer', 'Relisez le document et retentez !']
  ];
  const [, title, sub] = grades.find(([min]) => pct >= min);
  const rt = $('res-title'); if (rt) rt.textContent = title;
  const rs = $('res-sub');   if (rs) rs.textContent = sub;

  const rl = $('review-list');
  if (rl) rl.innerHTML = questions.map((q, i) => {
    const ans  = answers[i];
    const ok   = ans?.correct;
    const skip = ans?.userAnswer === null;
    const icon = skip ? '⏭️' : ok ? '✅' : '❌';
    return `
      <div class="review-item">
        <div class="review-head">
          <span class="review-icon">${icon}</span>
          <span class="review-q">${q.question}</span>
        </div>
        <div class="review-detail">
          ${skip ? '<strong>Passée</strong>' : `Réponse : <strong>${ans.userAnswer}</strong>`}
          ${!ok && !skip ? ` · Bonne réponse : <strong>${q.answer}</strong>` : ''}
          <br><small style="opacity:.7">${q.explanation || ''}</small>
        </div>
      </div>`;
  }).join('');
}

window.restartQuiz = startQuiz;

window.resetAll = function() {
  pdfText = ''; questions = [];
  const pi = $('pdfInput'); if (pi) pi.value = '';
  setStep(1);
};