/* RELEVO mock-up: router, state and render functions. No build step. */

const STORAGE_KEY = 'relevo-demo-state-v1';
let state = null;

/* ---------- state ---------- */

function getInitialState() {
  return {
    role: 'visitor',
    savedListings: [],
    carmen: {
      prefilled: false,
      step: 1,
      basics: { name: '', sector: '', city: '', yearsTrading: '', reasonForSale: '' },
      numbers: { revenue3y: '', netResult: '', rentCost: '', staffCost: '', suppliesCost: '' },
      assetsStaff: { assets: '', suppliers: '', staffCount: '', staffRoles: '', staffStay: '', dependence: '', dependenceNotes: '' },
      documents: JSON.parse(JSON.stringify(DOCUMENTS_CHECKLIST_SEED)),
      paid: false,
      confidentialMode: true,
      helpCall: { slot: null, booked: false },
    },
    listingStatus: { horno: 'draft' },
    lucia: {
      screening: { capital: '', financingNeeded: '', connectLender: false, experience: '', availability: '', slot: null, booked: false },
      approved: false,
    },
    deal: {
      messages: JSON.parse(JSON.stringify(MESSAGES_SEED)),
      documents: JSON.parse(JSON.stringify(DEAL_DOCUMENTS_SEED)),
      knowledgeTransfer: JSON.parse(JSON.stringify(KNOWLEDGE_TRANSFER_SEED)),
      signed: false,
    },
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialState();
    const parsed = JSON.parse(raw);
    const base = getInitialState();
    return Object.assign(base, parsed, {
      carmen: Object.assign(base.carmen, parsed.carmen),
      lucia: Object.assign(base.lucia, parsed.lucia),
      deal: Object.assign(base.deal, parsed.deal),
      listingStatus: Object.assign(base.listingStatus, parsed.listingStatus),
    });
  } catch (e) {
    return getInitialState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function resetDemo() {
  state = getInitialState();
  saveState();
  const switcher = document.getElementById('role-switcher');
  if (switcher) switcher.value = state.role;
  updateDashboardNav();
  toast('Demo reset to the starting state.');
  navigate('#/');
}

/* ---------- small utils ---------- */

function fmtEUR(n) {
  return '€' + Number(n).toLocaleString('en-GB');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function navigate(hash) {
  if (location.hash === hash) { route(); } else { location.hash = hash; }
}

function toast(message) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const div = document.createElement('div');
  div.className = 'toast bg-brand-dark text-white text-sm px-4 py-2.5 rounded-lg shadow-lg max-w-xs';
  div.textContent = message;
  root.appendChild(div);
  setTimeout(() => div.remove(), 2600);
}

function app() {
  return document.getElementById('app');
}

/* ---------- speak aloud (seller side) ---------- */

let speakText = '';

function setSpeakText(text) {
  speakText = text;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  resetSpeakButtonLabel();
  const btn = document.getElementById('speak-btn');
  if (!btn || !('speechSynthesis' in window)) return;
  btn.classList.remove('hidden');
  btn.classList.add('inline-flex');
}

function clearSpeakText() {
  speakText = '';
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  const btn = document.getElementById('speak-btn');
  if (!btn) return;
  btn.classList.add('hidden');
  btn.classList.remove('inline-flex');
  resetSpeakButtonLabel();
}

function resetSpeakButtonLabel() {
  const icon = document.getElementById('speak-btn-icon');
  const label = document.getElementById('speak-btn-label');
  if (icon) icon.textContent = '🔊';
  if (label) label.textContent = 'Read this page aloud';
}

function toggleSpeak() {
  if (!('speechSynthesis' in window) || !speakText) return;
  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    resetSpeakButtonLabel();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(speakText);
  utterance.rate = 0.9;
  utterance.onend = resetSpeakButtonLabel;
  utterance.onerror = resetSpeakButtonLabel;
  const icon = document.getElementById('speak-btn-icon');
  const label = document.getElementById('speak-btn-label');
  if (icon) icon.textContent = '⏹';
  if (label) label.textContent = 'Stop reading';
  window.speechSynthesis.speak(utterance);
}

function wireSpeakButton() {
  const btn = document.getElementById('speak-btn');
  if (!btn) return;
  if (!('speechSynthesis' in window)) {
    btn.remove();
    return;
  }
  btn.addEventListener('click', toggleSpeak);
}

function getListing(id) {
  return LISTINGS.find((l) => l.id === id);
}

function isListingLive(id) {
  if (id === 'horno') return state.listingStatus.horno === 'live';
  return true;
}

function isConfidentialUnlocked() {
  return state.role === 'carmen' || state.role === 'adviser' || (state.role === 'lucia' && state.lucia.approved);
}

/* ---------- header ---------- */

function wireHeader() {
  const switcher = document.getElementById('role-switcher');
  switcher.value = state.role;
  switcher.addEventListener('change', (e) => {
    state.role = e.target.value;
    saveState();
    updateDashboardNav();
    route();
  });
  document.getElementById('reset-demo-btn').addEventListener('click', resetDemo);
  updateDashboardNav();
}

function updateDashboardNav() {
  const href = state.role === 'adviser' ? '#/adviser' : '#/seller';
  const show = state.role === 'carmen' || state.role === 'adviser';
  [document.getElementById('nav-dashboard'), document.getElementById('nav-dashboard-mobile')].forEach((el) => {
    if (!el) return;
    el.href = href;
    el.classList.toggle('hidden', !show);
  });
}

/* ---------- router ---------- */

function route() {
  const hash = location.hash || '#/';
  const path = hash.replace(/^#/, '') || '/';
  const segments = path.split('/').filter(Boolean);
  window.scrollTo(0, 0);
  clearSpeakText();

  if (segments.length === 0) return renderLanding();

  switch (segments[0]) {
    case 'sell':
      if (segments[1] === 'checkout') return renderCheckout();
      return renderSellOnboarding();
    case 'browse':
      return renderBrowse();
    case 'listing':
      return renderListingDetail(segments[1]);
    case 'screening':
      return renderScreening(segments[1]);
    case 'deal':
      if (segments[2] === 'complete') return renderTransferComplete(segments[1]);
      return renderDealRoom(segments[1]);
    case 'how':
      return renderHow();
    case 'seller':
      return renderSellerDashboard();
    case 'adviser':
      return renderAdviserDashboard();
    default:
      return renderLanding();
  }
}

/* ---------- shared UI fragments ---------- */

function badge(text, type) {
  const cls = type === 'verified' ? 'badge-verified' : type === 'adviser' ? 'badge-adviser' : 'badge-pending';
  return `<span class="${cls} text-xs font-medium px-2 py-1 rounded-full">${escapeHtml(text)}</span>`;
}

function avatar(initials) {
  return `<span class="avatar-circle w-9 h-9 text-sm">${escapeHtml(initials)}</span>`;
}

function sectionWrap(innerHtml, extraClass) {
  return `<div class="max-w-6xl mx-auto px-4 sm:px-6 py-10 ${extraClass || ''}">${innerHtml}</div>`;
}

/* ================= S1 Landing ================= */

function renderLanding() {
  const stats = STATS_SEED.map(
    (s) => `
    <div class="bg-white border border-gray-200 rounded-xl p-5 text-center">
      <p class="font-display text-3xl text-brand-dark font-bold">${escapeHtml(s.value)}</p>
      <p class="text-sm text-gray-700 mt-1">${escapeHtml(s.label)}</p>
      <p class="text-[11px] text-gray-400 mt-2">Source: ${escapeHtml(s.source)}</p>
    </div>`
  ).join('');

  const steps = [
    { title: 'Preparation', text: 'A standardised dossier — verified numbers, assets, suppliers and staff — so buyers can trust what they see.' },
    { title: 'Matching', text: 'Screened buyers browse anonymised listings in a social-style feed and get vetted before any confidential detail is shared.' },
    { title: 'Support', text: 'An adviser and partner professionals — lawyer, accountant, lender — guide negotiation, documents and a structured handover.' },
  ].map(
    (s, i) => `
    <div class="bg-white border border-gray-200 rounded-xl p-6">
      <div class="w-9 h-9 rounded-full bg-brand-dark text-white flex items-center justify-center font-display font-bold mb-3">${i + 1}</div>
      <h3 class="font-display text-lg font-semibold text-brand-dark">${s.title}</h3>
      <p class="text-sm text-gray-600 mt-2">${s.text}</p>
    </div>`
  ).join('');

  app().innerHTML = `
    <section class="bg-brand-mint">
      ${sectionWrap(`
        <div class="text-center max-w-3xl mx-auto">
          <h1 class="font-display text-4xl sm:text-5xl font-bold text-brand-dark leading-tight">Existing options list businesses.<br>RELEVO manages the handover.</h1>
          <p class="text-gray-700 mt-4 text-base sm:text-lg">A guided marketplace for small business transfers: standardised dossiers, screened buyers, an assigned adviser and a structured knowledge transfer plan.</p>
          <div class="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <a href="#/sell" class="btn-primary rounded-lg px-6 py-3 font-semibold text-center">Sell your business</a>
            <a href="#/browse" class="btn-secondary rounded-lg px-6 py-3 font-semibold text-center">Find a business to take over</a>
          </div>
        </div>
      `, 'py-14')}
    </section>

    <section>${sectionWrap(`
      <h2 class="font-display text-2xl font-bold text-brand-dark text-center">How it works</h2>
      <div class="grid sm:grid-cols-3 gap-5 mt-8">${steps}</div>
    `)}</section>

    <section class="bg-gray-50">${sectionWrap(`
      <h2 class="font-display text-2xl font-bold text-brand-dark text-center">Why this matters now</h2>
      <div class="grid sm:grid-cols-3 gap-5 mt-8">${stats}</div>
    `)}</section>

    <section>${sectionWrap(`
      <div class="bg-white border border-gray-200 rounded-xl p-6 sm:p-8">
        <h2 class="font-display text-2xl font-bold text-brand-dark text-center">Simple, success-based pricing</h2>
        <div class="grid sm:grid-cols-3 gap-4 mt-6 text-center">
          <div class="p-4"><p class="font-display text-2xl font-bold text-brand-dark">Free</p><p class="text-sm text-gray-600 mt-1">Register, browse and a first interview</p></div>
          <div class="p-4"><p class="font-display text-2xl font-bold text-brand-dark">${fmtEUR(PRICING.prepFee)}</p><p class="text-sm text-gray-600 mt-1">Preparation package: dossier, verification, listing</p></div>
          <div class="p-4"><p class="font-display text-2xl font-bold text-brand-dark">6%</p><p class="text-sm text-gray-600 mt-1">Success fee — only if the sale closes</p></div>
        </div>
        <div class="text-center mt-6">
          <a href="#/how" class="text-brand-dark font-medium hover:underline text-sm">See full pricing and FAQ &rarr;</a>
        </div>
      </div>
    `)}</section>
  `;
}

/* ================= S2 Seller onboarding wizard ================= */

function ensureCarmenPrefill() {
  if (state.role === 'carmen' && !state.carmen.prefilled) {
    state.carmen.basics = Object.assign({}, CARMEN_PREFILL.basics);
    state.carmen.numbers = Object.assign({}, CARMEN_PREFILL.numbers);
    state.carmen.assetsStaff = Object.assign({}, CARMEN_PREFILL.assetsStaff);
    state.carmen.prefilled = true;
    saveState();
  }
}

function computeCompleteness(carmen) {
  const textFields = [
    ...Object.values(carmen.basics),
    ...Object.values(carmen.numbers),
    carmen.assetsStaff.assets, carmen.assetsStaff.suppliers, carmen.assetsStaff.staffCount,
    carmen.assetsStaff.staffRoles, carmen.assetsStaff.staffStay, carmen.assetsStaff.dependence, carmen.assetsStaff.dependenceNotes,
  ];
  const filled = textFields.filter((v) => String(v || '').trim().length > 0).length;
  const verifiedDocs = carmen.documents.filter((d) => d.status === 'verified').length;
  const total = textFields.length + carmen.documents.length;
  return Math.round(((filled + verifiedDocs) / total) * 100);
}

function updateCarmenField(section, field, value) {
  state.carmen[section][field] = value;
  saveState();
  refreshCompletenessMeter();
}
window.updateCarmenField = updateCarmenField;

function refreshCompletenessMeter() {
  const pct = computeCompleteness(state.carmen);
  const bar = document.getElementById('completeness-bar');
  const label = document.getElementById('completeness-label');
  if (bar) bar.style.width = pct + '%';
  if (label) label.textContent = pct + '% complete';
}

function carmenGoStep(step) {
  state.carmen.step = step;
  saveState();
  renderSellOnboarding();
}
window.carmenGoStep = carmenGoStep;

function carmenUploadDoc(docId) {
  const doc = state.carmen.documents.find((d) => d.id === docId);
  if (doc) doc.status = 'verified';
  saveState();
  renderSellOnboarding();
  toast(`${doc.label} verified.`);
}
window.carmenUploadDoc = carmenUploadDoc;

let helpCallPanelOpen = false;

function toggleHelpCallPanel() {
  helpCallPanelOpen = !helpCallPanelOpen;
  renderSellOnboarding();
}
window.toggleHelpCallPanel = toggleHelpCallPanel;

function pickHelpCallSlot(slotId) {
  state.carmen.helpCall.slot = slotId;
  saveState();
  renderSellOnboarding();
}
window.pickHelpCallSlot = pickHelpCallSlot;

function bookHelpCall() {
  if (!state.carmen.helpCall.slot) {
    toast('Please choose a time first.');
    return;
  }
  state.carmen.helpCall.booked = true;
  helpCallPanelOpen = false;
  saveState();
  renderSellOnboarding();
  toast('Your call is booked.');
}
window.bookHelpCall = bookHelpCall;

function changeHelpCall() {
  state.carmen.helpCall.booked = false;
  helpCallPanelOpen = true;
  saveState();
  renderSellOnboarding();
}
window.changeHelpCall = changeHelpCall;

function renderHelpCallCard() {
  const hc = state.carmen.helpCall;
  if (hc.booked) {
    const slotLabel = HELP_CALL_SLOTS.find((s) => s.id === hc.slot)?.label;
    return `
      <div class="bg-brand-mint border-2 border-brand-mid rounded-xl p-6 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p class="text-lg font-semibold text-brand-dark">📞 Call booked with ${ADVISER.name}</p>
          <p class="text-base text-gray-700 mt-1">${ADVISER.name} will call you ${escapeHtml(slotLabel || '')} to help fill in your profile together.</p>
        </div>
        <button onclick="changeHelpCall()" class="btn-secondary rounded-lg px-5 py-3 text-base font-semibold whitespace-nowrap">Change time</button>
      </div>`;
  }

  if (helpCallPanelOpen) {
    const s = hc.slot;
    return `
      <div class="bg-white border-2 border-brand-dark rounded-xl p-6 mb-6">
        <p class="text-lg font-semibold text-brand-dark mb-1">Pick a time for ${ADVISER.name} to call you</p>
        <p class="text-base text-gray-600 mb-4">We'll go through your profile together on the phone, step by step.</p>
        <div class="space-y-2 mb-5">
          ${HELP_CALL_SLOTS.map((slot) => `
            <label class="flex items-center gap-3 border-2 ${s === slot.id ? 'border-brand-dark bg-brand-mint/40' : 'border-gray-200'} rounded-lg px-4 py-3 text-base cursor-pointer">
              <input type="radio" name="help-slot" ${s === slot.id ? 'checked' : ''} onchange="pickHelpCallSlot('${slot.id}')" class="w-5 h-5" /> ${escapeHtml(slot.label)}
            </label>`).join('')}
        </div>
        <div class="flex flex-wrap gap-3">
          <button onclick="bookHelpCall()" class="btn-primary rounded-lg px-6 py-3.5 text-base font-semibold">Confirm call</button>
          <button onclick="toggleHelpCallPanel()" class="btn-secondary rounded-lg px-6 py-3.5 text-base font-semibold">Cancel</button>
        </div>
      </div>`;
  }

  return `
    <div class="bg-brand-mint border-2 border-brand-mid rounded-xl p-6 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <p class="text-lg font-semibold text-brand-dark">Prefer to talk to someone?</p>
        <p class="text-base text-gray-700 mt-1">Book a free call with ${ADVISER.name} and we'll help you fill in your profile together. Or just phone us: <strong>${HELP_PHONE}</strong> (Mon&ndash;Fri, 9am&ndash;6pm).</p>
      </div>
      <button onclick="toggleHelpCallPanel()" class="btn-primary rounded-lg px-6 py-3.5 text-base font-semibold whitespace-nowrap">Book a free call</button>
    </div>`;
}

function renderSellOnboarding() {
  ensureCarmenPrefill();
  const c = state.carmen;
  const step = c.step;
  const pct = computeCompleteness(c);

  const stepLabels = ['Business basics', 'The numbers', 'Assets, suppliers and staff', 'Owner dependence and documents'];
  const progressSteps = stepLabels.map((label, i) => {
    const n = i + 1;
    const stateCls = n < step ? 'bg-brand-mid text-white' : n === step ? 'bg-brand-dark text-white' : 'bg-gray-200 text-gray-500';
    return `
      <div class="flex-1 flex flex-col items-center gap-2 min-w-[80px]">
        <div class="w-11 h-11 rounded-full flex items-center justify-center text-lg font-semibold ${stateCls}">${n}</div>
        <p class="text-sm text-center text-gray-700 leading-tight font-medium">${label}</p>
      </div>`;
  }).join('<div class="h-px bg-gray-200 flex-1 mt-5"></div>');

  const sv = (v) => (v && String(v).trim() ? v : 'not filled in yet');
  let stepHtml = '';
  let speakSummary = '';
  if (step === 1) {
    stepHtml = `
      <h3 class="font-display text-2xl font-semibold text-brand-dark mb-5">Business basics</h3>
      <div class="space-y-5">
        ${field('Business name', c.basics.name, "updateCarmenField('basics','name',this.value)")}
        ${field('Sector', c.basics.sector, "updateCarmenField('basics','sector',this.value)")}
        ${field('City', c.basics.city, "updateCarmenField('basics','city',this.value)")}
        ${field('Years trading', c.basics.yearsTrading, "updateCarmenField('basics','yearsTrading',this.value)")}
        ${field('Reason for sale', c.basics.reasonForSale, "updateCarmenField('basics','reasonForSale',this.value)")}
      </div>
    `;
    speakSummary = `Step 1 of 4: Business basics. Business name: ${sv(c.basics.name)}. Sector: ${sv(c.basics.sector)}. City: ${sv(c.basics.city)}. Years trading: ${sv(c.basics.yearsTrading)}. Reason for sale: ${sv(c.basics.reasonForSale)}. When you are ready, press Next to continue.`;
  } else if (step === 2) {
    stepHtml = `
      <h3 class="font-display text-2xl font-semibold text-brand-dark mb-5">The numbers</h3>
      <div class="space-y-5">
        ${field('Annual revenue, last 3 years', c.numbers.revenue3y, "updateCarmenField('numbers','revenue3y',this.value)")}
        ${field('Net result', c.numbers.netResult, "updateCarmenField('numbers','netResult',this.value)")}
        ${field('Rent cost', c.numbers.rentCost, "updateCarmenField('numbers','rentCost',this.value)")}
        ${field('Staff cost', c.numbers.staffCost, "updateCarmenField('numbers','staffCost',this.value)")}
        ${field('Supplies cost', c.numbers.suppliesCost, "updateCarmenField('numbers','suppliesCost',this.value)")}
      </div>
    `;
    speakSummary = `Step 2 of 4: The numbers. Annual revenue, last 3 years: ${sv(c.numbers.revenue3y)}. Net result: ${sv(c.numbers.netResult)}. Rent cost: ${sv(c.numbers.rentCost)}. Staff cost: ${sv(c.numbers.staffCost)}. Supplies cost: ${sv(c.numbers.suppliesCost)}. When you are ready, press Next to continue.`;
  } else if (step === 3) {
    stepHtml = `
      <h3 class="font-display text-2xl font-semibold text-brand-dark mb-5">Assets, suppliers and staff</h3>
      <div class="space-y-5">
        ${field('Assets included', c.assetsStaff.assets, "updateCarmenField('assetsStaff','assets',this.value)")}
        ${field('Key suppliers', c.assetsStaff.suppliers, "updateCarmenField('assetsStaff','suppliers',this.value)")}
        ${field('Staff count', c.assetsStaff.staffCount, "updateCarmenField('assetsStaff','staffCount',this.value)")}
        ${field('Staff roles', c.assetsStaff.staffRoles, "updateCarmenField('assetsStaff','staffRoles',this.value)")}
        ${field('Will staff stay?', c.assetsStaff.staffStay, "updateCarmenField('assetsStaff','staffStay',this.value)")}
      </div>
    `;
    speakSummary = `Step 3 of 4: Assets, suppliers and staff. Assets included: ${sv(c.assetsStaff.assets)}. Key suppliers: ${sv(c.assetsStaff.suppliers)}. Staff count: ${sv(c.assetsStaff.staffCount)}. Staff roles: ${sv(c.assetsStaff.staffRoles)}. Will staff stay: ${sv(c.assetsStaff.staffStay)}. When you are ready, press Next to continue.`;
  } else {
    const docRows = c.documents.map((d) => `
      <div class="flex items-center justify-between gap-3 border border-gray-200 rounded-lg px-4 py-4">
        <span class="text-base text-gray-700">${escapeHtml(d.label)}</span>
        ${d.status === 'verified'
          ? `<span class="badge-verified text-sm font-medium px-3 py-1.5 rounded-full">Verified</span>`
          : `<button onclick="carmenUploadDoc('${d.id}')" class="btn-secondary text-base px-5 py-3 rounded-md font-semibold">Upload</button>`}
      </div>`).join('');
    stepHtml = `
      <h3 class="font-display text-2xl font-semibold text-brand-dark mb-5">Owner dependence and documents</h3>
      <div class="space-y-5 mb-6">
        <div>
          <label class="text-base font-semibold text-gray-700 block mb-2">Owner dependence</label>
          <select onchange="updateCarmenField('assetsStaff','dependence',this.value)" class="w-full border-2 border-gray-300 rounded-md px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-brand-mid">
            <option value="" ${!c.assetsStaff.dependence ? 'selected' : ''}>Select...</option>
            <option value="low" ${c.assetsStaff.dependence === 'low' ? 'selected' : ''}>Low</option>
            <option value="medium" ${c.assetsStaff.dependence === 'medium' ? 'selected' : ''}>Medium</option>
            <option value="high" ${c.assetsStaff.dependence === 'high' ? 'selected' : ''}>High</option>
          </select>
        </div>
        ${field('What only you know', c.assetsStaff.dependenceNotes, "updateCarmenField('assetsStaff','dependenceNotes',this.value)")}
      </div>
      <h4 class="text-lg font-semibold text-gray-800 mb-3">Documents checklist</h4>
      <div class="space-y-3">${docRows}</div>
    `;
    const docsSpoken = c.documents.map((d) => `${d.label}: ${d.status === 'verified' ? 'Verified' : 'Pending, press Upload to verify it'}.`).join(' ');
    speakSummary = `Step 4 of 4: Owner dependence and documents. Owner dependence: ${sv(c.assetsStaff.dependence)}. What only you know: ${sv(c.assetsStaff.dependenceNotes)}. Documents checklist: ${docsSpoken} When you are ready, press Continue to checkout to finish.`;
  }

  const backBtn = step > 1 ? `<button onclick="carmenGoStep(${step - 1})" class="btn-secondary rounded-lg px-7 py-4 text-lg font-semibold">Back</button>` : '<span></span>';
  const nextBtn = step < 4
    ? `<button onclick="carmenGoStep(${step + 1})" class="btn-primary rounded-lg px-7 py-4 text-lg font-semibold">Next</button>`
    : `<a href="#/sell/checkout" class="btn-primary rounded-lg px-7 py-4 text-lg font-semibold inline-block">Continue to checkout</a>`;

  const hc = state.carmen.helpCall;
  const helpCallSpoken = hc.booked
    ? `You have a call booked with ${ADVISER.name} ${HELP_CALL_SLOTS.find((s) => s.id === hc.slot)?.label || ''} to help with your profile. `
    : `If you'd rather talk to someone, there's a button near the top of this page to book a free call with ${ADVISER.name}, or you can phone us directly on ${HELP_PHONE}. `;
  setSpeakText(helpCallSpoken + speakSummary);

  app().innerHTML = sectionWrap(`
    <h1 class="font-display text-2xl sm:text-3xl font-bold text-brand-dark mb-1">List your business</h1>
    <p class="text-base text-gray-600 mb-6">${state.role === 'carmen' ? 'Fill in a few details about your business. You can come back and change anything later.' : 'Switch "Viewing as" to Carmen (seller) to see this prefilled with demo data.'}</p>

    ${renderHelpCallCard()}

    <div class="flex gap-0 items-start mb-8">${progressSteps}</div>

    <div class="grid lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6 sm:p-8">
        ${stepHtml}
        <div class="flex justify-between mt-10">${backBtn}${nextBtn}</div>
      </div>
      <div class="bg-white border border-gray-200 rounded-xl p-6 h-fit">
        <h4 class="font-display text-lg font-semibold text-brand-dark mb-3">Profile completeness</h4>
        <div class="progress-track h-3 rounded-full overflow-hidden">
          <div id="completeness-bar" class="progress-fill h-full rounded-full" style="width:${pct}%"></div>
        </div>
        <p id="completeness-label" class="text-base text-gray-700 mt-2 font-medium">${pct}% complete</p>
        <p class="text-sm text-gray-500 mt-3">Verified documents and filled fields raise this score. Buyers see higher-completeness dossiers as more trustworthy.</p>
      </div>
    </div>
  `);
}

function field(label, value, onInput, full) {
  return `
    <div class="${full ? 'sm:col-span-2' : ''}">
      <label class="text-base font-semibold text-gray-700 block mb-2">${escapeHtml(label)}</label>
      <input type="text" value="${escapeHtml(value || '')}" oninput="${onInput}" class="w-full border-2 border-gray-300 rounded-md px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-brand-mid" />
    </div>`;
}

/* ================= S3 Pricing and checkout ================= */

function payNow() {
  state.carmen.paid = true;
  state.listingStatus.horno = 'live';
  saveState();
  renderCheckout();
  toast('Payment received (demo). Your listing is now live.');
}
window.payNow = payNow;

function renderCheckout() {
  const paid = state.carmen.paid;

  setSpeakText(paid
    ? `Payment confirmed. Horno San Lorenzo is now live in the marketplace feed. You can view the marketplace or view your live listing.`
    : `Pricing and checkout. Choose a plan to prepare and list your business. Free plan: no cost. Includes registering and browsing the marketplace, and a first interview with a RELEVO adviser. Preparation package: ${fmtEUR(PRICING.prepFee)}. Includes an assigned adviser, ${ADVISER.name}, a standardised verified dossier, document verification, a listing in the marketplace feed, and confidential mode until screening. There is also a success fee of 6 percent of the sale price, only charged if your business is transferred. Enter your card details below — this is a demo, no real payment will be taken — and press Pay ${fmtEUR(PRICING.prepFee)} when you are ready.`
  );

  app().innerHTML = sectionWrap(`
    <h1 class="font-display text-2xl sm:text-3xl font-bold text-brand-dark mb-1">Pricing and checkout</h1>
    <p class="text-lg text-gray-700 mb-8">Choose a plan to prepare and list your business.</p>

    <div class="grid sm:grid-cols-2 gap-5 mb-6">
      <div class="border-2 border-gray-200 rounded-xl p-6">
        <h3 class="font-display text-2xl font-semibold text-brand-dark">Free</h3>
        <p class="text-3xl font-bold mt-2">€0</p>
        <ul class="text-base text-gray-700 mt-4 space-y-3 leading-relaxed">
          <li>&bull; Register and browse the marketplace</li>
          <li>&bull; First interview with a RELEVO adviser</li>
        </ul>
      </div>
      <div class="border-2 border-brand-dark rounded-xl p-6 relative">
        <span class="absolute -top-3 left-6 bg-brand-dark text-white text-sm px-3 py-1 rounded-full">Recommended</span>
        <h3 class="font-display text-2xl font-semibold text-brand-dark">Preparation package</h3>
        <p class="text-3xl font-bold mt-2">${fmtEUR(PRICING.prepFee)}</p>
        <ul class="text-base text-gray-700 mt-4 space-y-3 leading-relaxed">
          <li>&bull; Assigned adviser (${ADVISER.name})</li>
          <li>&bull; Standardised, verified dossier</li>
          <li>&bull; Document verification</li>
          <li>&bull; Listing in the marketplace feed</li>
          <li>&bull; Confidential mode until screening</li>
        </ul>
      </div>
    </div>

    <p class="text-base text-gray-600 mb-8">Success fee: <strong>6% of the sale price</strong>, only charged if your business is transferred.</p>

    ${paid ? `
      <div class="bg-brand-mint border border-brand-mid rounded-xl p-6 text-center">
        <p class="font-display text-2xl font-bold text-brand-dark">Payment confirmed</p>
        <p class="text-base text-gray-700 mt-2">Horno San Lorenzo is now live in the marketplace feed.</p>
        <div class="flex flex-col sm:flex-row gap-3 justify-center mt-5">
          <a href="#/browse" class="btn-primary rounded-lg px-6 py-3.5 text-base font-semibold">View the marketplace</a>
          <a href="#/listing/horno" class="btn-secondary rounded-lg px-6 py-3.5 text-base font-semibold">View your live listing</a>
        </div>
      </div>
    ` : `
      <div class="bg-white border border-gray-200 rounded-xl p-6 max-w-md">
        <div class="flex items-center justify-between mb-4">
          <h4 class="font-display text-lg font-semibold text-brand-dark">Card details</h4>
          <span class="text-sm bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium">Demo: no real payment</span>
        </div>
        <div class="space-y-4">
          <input type="text" placeholder="Card holder name" class="w-full border-2 border-gray-300 rounded-md px-4 py-3 text-base" />
          <input type="text" placeholder="4242 4242 4242 4242" class="w-full border-2 border-gray-300 rounded-md px-4 py-3 text-base" />
          <div class="flex gap-3">
            <input type="text" placeholder="MM/YY" class="w-1/2 border-2 border-gray-300 rounded-md px-4 py-3 text-base" />
            <input type="text" placeholder="CVC" class="w-1/2 border-2 border-gray-300 rounded-md px-4 py-3 text-base" />
          </div>
        </div>
        <button onclick="payNow()" class="btn-primary w-full rounded-lg px-5 py-4 text-lg font-semibold mt-5">Pay ${fmtEUR(PRICING.prepFee)}</button>
      </div>
    `}
  `);
}

/* ================= S4 Marketplace feed ================= */

function renderBrowse() {
  const cities = [...new Set(LISTINGS.map((l) => l.city))].sort();
  const sectors = [...new Set(LISTINGS.map((l) => l.sector))].sort();
  const ranges = [...new Set(LISTINGS.map((l) => l.investmentRange))];
  const exps = [...new Set(LISTINGS.map((l) => l.experienceRequired))];

  app().innerHTML = sectionWrap(`
    <h1 class="font-display text-2xl sm:text-3xl font-bold text-brand-dark mb-1">Marketplace</h1>
    <p class="text-gray-600 mb-6">Browse anonymised listings. Confidential details unlock after a screening interview.</p>

    <div class="grid sm:grid-cols-4 gap-3 mb-6">
      <select id="f-city" onchange="applyFilters()" class="border border-gray-300 rounded-md px-3 py-2 text-sm"><option value="">All locations</option>${cities.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}</select>
      <select id="f-sector" onchange="applyFilters()" class="border border-gray-300 rounded-md px-3 py-2 text-sm"><option value="">All sectors</option>${sectors.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}</select>
      <select id="f-range" onchange="applyFilters()" class="border border-gray-300 rounded-md px-3 py-2 text-sm"><option value="">All investment ranges</option>${ranges.map((r) => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join('')}</select>
      <select id="f-exp" onchange="applyFilters()" class="border border-gray-300 rounded-md px-3 py-2 text-sm"><option value="">Any experience</option>${exps.map((e) => `<option value="${escapeHtml(e)}">${escapeHtml(e)}</option>`).join('')}</select>
    </div>

    <div id="feed-grid" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"></div>
  `);
  applyFilters();
}

function applyFilters() {
  const city = document.getElementById('f-city')?.value || '';
  const sector = document.getElementById('f-sector')?.value || '';
  const range = document.getElementById('f-range')?.value || '';
  const exp = document.getElementById('f-exp')?.value || '';

  const items = LISTINGS.filter((l) => isListingLive(l.id))
    .filter((l) => !city || l.city === city)
    .filter((l) => !sector || l.sector === sector)
    .filter((l) => !range || l.investmentRange === range)
    .filter((l) => !exp || l.experienceRequired === exp);

  const grid = document.getElementById('feed-grid');
  if (!grid) return;
  if (items.length === 0) {
    grid.innerHTML = `<p class="text-gray-500 col-span-full text-center py-10">No listings match these filters.</p>`;
    return;
  }
  grid.innerHTML = items.map((l) => `
    <a href="#/listing/${l.id}" class="card-hover bg-white border border-gray-200 rounded-xl p-5 block">
      <div class="flex gap-2 mb-3">${badge(l.verification, l.verification === 'Verified dossier' ? 'verified' : 'pending')}${l.adviserBacked ? badge('Adviser-backed', 'adviser') : ''}</div>
      <h3 class="font-display text-lg font-semibold text-brand-dark">${escapeHtml(l.sector)} in ${escapeHtml(l.city)}, ${l.yearsTrading} years, ${fmtEUR(l.askingPrice)}</h3>
      <p class="text-sm text-gray-500 mt-2">Revenue ${escapeHtml(l.revenueBand)} &middot; ${l.staffCount} staff</p>
      <p class="text-xs text-gray-400 mt-2">${escapeHtml(l.investmentRange)} &middot; ${escapeHtml(l.experienceRequired)}</p>
    </a>
  `).join('');
}
window.applyFilters = applyFilters;

/* ================= S5 Listing detail ================= */

function buildGenericDossier(l) {
  return {
    activity: { label: 'Activity and years trading', value: `${l.sector} trading ${l.yearsTrading} years in ${l.city}.`, status: 'verified' },
    revenue: { label: 'Annual revenue (last 3 years) and net result', value: `Revenue band ${l.revenueBand}.`, status: 'pending' },
    costs: { label: 'Main costs', value: 'Rent, staff and supplies, in line with sector norms.', status: 'pending' },
    assets: { label: 'Assets included', value: 'Equipment, fixtures and lease — detail shared after screening.', status: 'pending' },
    suppliers: { label: 'Key suppliers', value: 'Shared after screening.', status: 'pending' },
    staff: { label: 'Staff (number, roles, whether they stay)', value: `${l.staffCount} staff. Stay status shared after screening.`, status: 'pending' },
    dependence: { label: 'Owner dependence and what only the owner knows', value: 'Shared after screening.', status: 'pending' },
    reason: { label: 'Reason for sale', value: l.reasonForSale, status: 'verified' },
  };
}

function toggleSaveListing(id) {
  const i = state.savedListings.indexOf(id);
  if (i >= 0) { state.savedListings.splice(i, 1); toast('Removed from saved.'); }
  else { state.savedListings.push(id); toast('Listing saved.'); }
  saveState();
  renderListingDetail(id);
}
window.toggleSaveListing = toggleSaveListing;

function shareListing() {
  const url = location.href;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(() => toast('Link copied to clipboard.')).catch(() => toast('Could not copy automatically — link: ' + url));
  } else {
    toast('Link: ' + url);
  }
}
window.shareListing = shareListing;

function showCompareInfo() {
  toast('All listings use the same standardised criteria, so you can compare them fairly.');
}
window.showCompareInfo = showCompareInfo;

function renderListingDetail(id) {
  const l = getListing(id);
  if (!l) {
    app().innerHTML = sectionWrap(`<p class="text-gray-600">Listing not found. <a href="#/browse" class="text-brand-dark underline">Back to marketplace</a></p>`);
    return;
  }
  const dossier = l.dossier || buildGenericDossier(l);
  const unlocked = isConfidentialUnlocked();
  const saved = state.savedListings.includes(id);

  const dossierRows = Object.values(dossier).map((d) => `
    <div class="border border-gray-200 rounded-lg p-4">
      <div class="flex items-start justify-between gap-3">
        <h4 class="text-sm font-semibold text-gray-800">${escapeHtml(d.label)}</h4>
        ${badge(d.status === 'verified' ? 'Verified' : 'Pending review', d.status === 'verified' ? 'verified' : 'pending')}
      </div>
      <p class="text-sm text-gray-600 mt-2">${escapeHtml(d.value)}</p>
    </div>
  `).join('');

  app().innerHTML = sectionWrap(`
    <a href="#/browse" class="text-sm text-brand-dark hover:underline">&larr; Back to marketplace</a>
    <div class="grid lg:grid-cols-3 gap-6 mt-4">
      <div class="lg:col-span-2">
        <div class="flex gap-2 mb-3">${badge(l.verification, l.verification === 'Verified dossier' ? 'verified' : 'pending')}${l.adviserBacked ? badge('Adviser-backed', 'adviser') : ''}</div>
        <h1 class="font-display text-2xl sm:text-3xl font-bold text-brand-dark">${escapeHtml(l.sector)} in ${escapeHtml(l.city)}, ${l.yearsTrading} years, ${fmtEUR(l.askingPrice)}</h1>
        <p class="text-sm text-gray-500 mt-1">Revenue band ${escapeHtml(l.revenueBand)} &middot; ${l.staffCount} staff &middot; ${escapeHtml(l.investmentRange)} &middot; ${escapeHtml(l.experienceRequired)}</p>

        <div class="mt-5 bg-gray-50 border border-gray-200 rounded-lg p-4 relative">
          <h4 class="text-sm font-semibold text-gray-800 mb-2">Confidential details</h4>
          <div class="${unlocked ? '' : 'confidential-blur'} text-sm text-gray-700 space-y-1">
            <p><strong>Name:</strong> ${escapeHtml(l.confidential.name)}</p>
            <p><strong>Address:</strong> ${escapeHtml(l.confidential.address)}</p>
            <p><strong>Staff:</strong> ${escapeHtml(l.confidential.staffNames)}</p>
          </div>
          ${!unlocked ? `
            <div class="absolute inset-0 flex items-center justify-center">
              <span class="bg-white border border-gray-300 rounded-full px-4 py-1.5 text-xs font-medium text-gray-600 shadow-sm">&#128274; Unlocks after your screening interview</span>
            </div>
          ` : ''}
        </div>

        <h3 class="font-display text-xl font-semibold text-brand-dark mt-8 mb-3">Standardised profile</h3>
        <div class="space-y-3">${dossierRows}</div>
      </div>

      <div class="bg-white border border-gray-200 rounded-xl p-6 h-fit space-y-3">
        <a href="#/screening/${l.id}" class="btn-primary w-full rounded-lg px-5 py-3 font-semibold block text-center">Request screening interview</a>
        <button onclick="toggleSaveListing('${l.id}')" class="btn-secondary w-full rounded-lg px-5 py-2.5 font-medium">${saved ? 'Saved ✓' : 'Save'}</button>
        <button onclick="shareListing()" class="btn-secondary w-full rounded-lg px-5 py-2.5 font-medium">Share</button>
        <button onclick="showCompareInfo()" class="w-full text-xs text-gray-500 hover:text-brand-dark underline mt-1">Compare &mdash; same criteria for every listing</button>
      </div>
    </div>
  `);
}

/* ================= S6 Buyer screening ================= */

function updateScreeningField(field, value) {
  state.lucia.screening[field] = value;
  saveState();
}
window.updateScreeningField = updateScreeningField;

function updateScreeningFieldAndRender(id, field, value) {
  state.lucia.screening[field] = value;
  saveState();
  renderScreening(id);
}
window.updateScreeningFieldAndRender = updateScreeningFieldAndRender;

function pickSlot(id, slotId) {
  state.lucia.screening.slot = slotId;
  saveState();
  renderScreening(id);
}
window.pickSlot = pickSlot;

function bookScreening(id) {
  if (!state.lucia.screening.slot) {
    toast('Please select a time slot first.');
    return;
  }
  state.lucia.screening.booked = true;
  saveState();
  renderScreening(id);
}
window.bookScreening = bookScreening;

function approveLucia(id) {
  state.lucia.approved = true;
  saveState();
  renderScreening(id);
  toast('Adviser approved Lucía — the full listing is now unlocked.');
}
window.approveLucia = approveLucia;

function renderScreening(id) {
  const l = getListing(id);
  const s = state.lucia.screening;
  const slotLabel = s.slot ? SLOTS_SEED.find((sl) => sl.id === s.slot)?.label : null;

  app().innerHTML = sectionWrap(`
    <a href="#/listing/${id}" class="text-sm text-brand-dark hover:underline">&larr; Back to listing</a>
    <h1 class="font-display text-2xl sm:text-3xl font-bold text-brand-dark mt-3 mb-1">Buyer screening</h1>
    <p class="text-gray-600 mb-6">Tell us about yourself so ${ADVISER.name} can prepare for your interview about ${l ? escapeHtml(l.sector.toLowerCase()) + ' in ' + escapeHtml(l.city) : 'this business'}.</p>

    <div class="grid lg:grid-cols-2 gap-6">
      <div class="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <div>
          <label class="text-sm font-medium text-gray-700 block mb-1">Available capital</label>
          <input type="text" value="${escapeHtml(s.capital)}" oninput="updateScreeningField('capital', this.value)" placeholder="e.g. €30,000" class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="text-sm font-medium text-gray-700 block mb-2">Do you need financing?</label>
          <div class="flex gap-4 text-sm">
            <label class="flex items-center gap-1.5"><input type="radio" name="fin" value="yes" ${s.financingNeeded === 'yes' ? 'checked' : ''} onchange="updateScreeningFieldAndRender('${id}','financingNeeded','yes')" /> Yes</label>
            <label class="flex items-center gap-1.5"><input type="radio" name="fin" value="no" ${s.financingNeeded === 'no' ? 'checked' : ''} onchange="updateScreeningFieldAndRender('${id}','financingNeeded','no')" /> No</label>
          </div>
          ${s.financingNeeded === 'yes' ? `
            <label class="flex items-center gap-2 text-sm mt-2 text-gray-600">
              <input type="checkbox" ${s.connectLender ? 'checked' : ''} onchange="updateScreeningField('connectLender', this.checked)" /> Connect me with a partner lender
            </label>` : ''}
        </div>
        <div>
          <label class="text-sm font-medium text-gray-700 block mb-1">Sector experience</label>
          <select onchange="updateScreeningFieldAndRender('${id}','experience', this.value)" class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm">
            <option value="" ${!s.experience ? 'selected' : ''}>Select...</option>
            <option value="none" ${s.experience === 'none' ? 'selected' : ''}>No experience</option>
            <option value="some" ${s.experience === 'some' ? 'selected' : ''}>Some experience</option>
            <option value="significant" ${s.experience === 'significant' ? 'selected' : ''}>Significant experience</option>
          </select>
        </div>
        <div>
          <label class="text-sm font-medium text-gray-700 block mb-1">Availability to run the business</label>
          <select onchange="updateScreeningFieldAndRender('${id}','availability', this.value)" class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm">
            <option value="" ${!s.availability ? 'selected' : ''}>Select...</option>
            <option value="immediate" ${s.availability === 'immediate' ? 'selected' : ''}>Full-time, immediately</option>
            <option value="3months" ${s.availability === '3months' ? 'selected' : ''}>Full-time within 3 months</option>
            <option value="parttime" ${s.availability === 'parttime' ? 'selected' : ''}>Part-time to start</option>
          </select>
        </div>
      </div>

      <div class="bg-white border border-gray-200 rounded-xl p-6">
        <h4 class="font-display font-semibold text-brand-dark mb-3">Pick an interview slot</h4>
        <div class="space-y-2 mb-5">
          ${SLOTS_SEED.map((slot) => `
            <label class="flex items-center gap-2 border border-gray-200 rounded-md px-3 py-2 text-sm cursor-pointer ${s.slot === slot.id ? 'border-brand-dark bg-brand-mint/40' : ''}">
              <input type="radio" name="slot" ${s.slot === slot.id ? 'checked' : ''} onchange="pickSlot('${id}','${slot.id}')" /> ${escapeHtml(slot.label)}
            </label>
          `).join('')}
        </div>
        ${s.booked ? `
          <div class="bg-brand-mint border border-brand-mid rounded-lg p-4 text-sm text-brand-dark">
            Your screening interview with ${ADVISER.name} is booked${slotLabel ? ` for ${escapeHtml(slotLabel)}` : ''}.
          </div>
        ` : `
          <button onclick="bookScreening('${id}')" class="btn-primary w-full rounded-lg px-5 py-2.5 font-semibold">Book interview</button>
        `}
      </div>
    </div>

    <div class="border-2 border-dashed border-gray-300 rounded-xl p-5 mt-6">
      <p class="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Demo controls (normally adviser-only)</p>
      ${state.lucia.approved ? `
        <div class="bg-brand-mint border border-brand-mid rounded-lg p-4 text-sm text-brand-dark flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>Match created — the full listing is unlocked for Lucía.</span>
          <div class="flex gap-2">
            <a href="#/listing/${id}" class="btn-secondary rounded-md px-4 py-2 text-xs font-medium">View listing</a>
            <a href="#/deal/${id}" class="btn-primary rounded-md px-4 py-2 text-xs font-medium">Go to deal room</a>
          </div>
        </div>
      ` : `
        <button onclick="approveLucia('${id}')" class="btn-primary rounded-lg px-5 py-2.5 font-medium text-sm">Adviser approves Lucía</button>
      `}
    </div>
  `);
}

/* ================= S7 Deal room ================= */

function computeStageIndex() {
  if (state.deal.signed) return 6;
  if (!state.lucia.approved) return 0;
  const docsAllDone = state.deal.documents.every((d) => d.status !== 'Pending');
  const ktDone = state.deal.knowledgeTransfer.every((t) => t.done);
  if (docsAllDone && ktDone) return 4;
  if (docsAllDone) return 3;
  if (state.deal.messages.length > MESSAGES_SEED.length) return 2;
  return 1;
}

function sendMessage(id) {
  const input = document.getElementById('message-input');
  const text = input.value.trim();
  if (!text) return;
  const sender = ['carmen', 'lucia', 'adviser'].includes(state.role) ? (state.role === 'adviser' ? 'javier' : state.role) : 'lucia';
  state.deal.messages.push({ from: sender, text, time: 'Just now' });
  saveState();
  renderDealRoom(id);
}
window.sendMessage = sendMessage;

function toggleKT(id, taskId) {
  const t = state.deal.knowledgeTransfer.find((k) => k.id === taskId);
  if (t) t.done = !t.done;
  saveState();
  renderDealRoom(id);
}
window.toggleKT = toggleKT;

function advanceDealDoc(id, docId) {
  const d = state.deal.documents.find((x) => x.id === docId);
  if (!d) return;
  if (d.status === 'Pending') d.status = 'Uploaded';
  else if (d.status === 'Uploaded') d.status = 'Signed';
  saveState();
  renderDealRoom(id);
}
window.advanceDealDoc = advanceDealDoc;

function signDeal(id) {
  state.deal.signed = true;
  saveState();
  navigate(`#/deal/${id}/complete`);
}
window.signDeal = signDeal;

function senderInfo(from) {
  if (from === 'carmen') return { name: CARMEN.name, initials: CARMEN.initials };
  if (from === 'lucia') return { name: LUCIA.name, initials: LUCIA.initials };
  return { name: ADVISER.name, initials: ADVISER.initials };
}

function renderDealRoom(id) {
  const l = getListing(id);
  const stageIdx = computeStageIndex();

  const pills = STAGES.map((st, i) => {
    const cls = i === stageIdx ? 'active' : i < stageIdx ? 'done' : '';
    return `<span class="stage-pill ${cls} text-xs font-medium px-3 py-1.5 rounded-full whitespace-nowrap">${st}</span>`;
  }).join('<span class="text-gray-300">&rarr;</span>');

  const messages = state.deal.messages.map((m) => {
    const info = senderInfo(m.from);
    return `
      <div class="flex gap-3">
        ${avatar(info.initials)}
        <div>
          <p class="text-sm"><span class="font-semibold text-gray-800">${escapeHtml(info.name)}</span> <span class="text-xs text-gray-400">${escapeHtml(m.time)}</span></p>
          <p class="text-sm text-gray-700 mt-0.5">${escapeHtml(m.text)}</p>
        </div>
      </div>`;
  }).join('');

  const canMessage = ['carmen', 'lucia', 'adviser'].includes(state.role);

  const docRows = state.deal.documents.map((d) => `
    <div class="flex items-center justify-between gap-3 border border-gray-200 rounded-lg px-4 py-3">
      <div>
        <p class="text-sm text-gray-800">${escapeHtml(d.label)}</p>
        <p class="text-xs text-gray-400">${escapeHtml(d.partner)}</p>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-xs font-medium px-2 py-1 rounded-full ${d.status === 'Signed' ? 'badge-verified' : d.status === 'Uploaded' ? 'badge-adviser' : 'badge-pending'}">${d.status}</span>
        ${d.status !== 'Signed' ? `<button onclick="advanceDealDoc('${id}','${d.id}')" class="text-xs text-brand-dark underline">${d.status === 'Pending' ? 'Mark uploaded' : 'Mark signed'}</button>` : ''}
      </div>
    </div>
  `).join('');

  const groups = ['Production routines', 'Supplier introductions', 'Order planning', 'Customers'];
  const ktTotal = state.deal.knowledgeTransfer.length;
  const ktDone = state.deal.knowledgeTransfer.filter((t) => t.done).length;
  const ktPct = Math.round((ktDone / ktTotal) * 100);
  const ktGroupsHtml = groups.map((g) => {
    const tasks = state.deal.knowledgeTransfer.filter((t) => t.group === g);
    return `
      <div>
        <h5 class="text-sm font-semibold text-gray-800 mb-2">${g}</h5>
        <div class="space-y-1.5">
          ${tasks.map((t) => `
            <label class="flex items-start gap-2 text-sm text-gray-700 cursor-pointer">
              <input type="checkbox" ${t.done ? 'checked' : ''} onchange="toggleKT('${id}','${t.id}')" class="mt-0.5" />
              <span class="${t.done ? 'line-through text-gray-400' : ''}">${escapeHtml(t.task)} <span class="text-xs text-gray-400">(week ${t.week})</span></span>
            </label>
          `).join('')}
        </div>
      </div>`;
  }).join('');

  app().innerHTML = sectionWrap(`
    <h1 class="font-display text-2xl sm:text-3xl font-bold text-brand-dark mb-1">Deal room</h1>
    <p class="text-gray-500 mb-6">${l ? escapeHtml(l.sector) + ' in ' + escapeHtml(l.city) : ''} &middot; Carmen, Lucía and ${ADVISER.name} all see this space.</p>

    <div class="flex gap-2 overflow-x-auto pb-2 mb-6">${pills}</div>

    <div class="grid lg:grid-cols-2 gap-6">
      <div class="bg-white border border-gray-200 rounded-xl p-6">
        <h3 class="font-display font-semibold text-brand-dark mb-4">Messages</h3>
        <div class="space-y-4 max-h-80 overflow-y-auto pr-1">${messages}</div>
        <div class="flex gap-2 mt-4">
          <input id="message-input" type="text" ${canMessage ? '' : 'disabled'} placeholder="${canMessage ? 'Write a message...' : 'Switch role to Carmen, Lucía or Adviser to message'}" class="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm disabled:bg-gray-50" onkeydown="if(event.key==='Enter'){sendMessage('${id}')}" />
          <button onclick="sendMessage('${id}')" ${canMessage ? '' : 'disabled'} class="btn-primary rounded-md px-4 py-2 text-sm font-medium disabled:opacity-40">Send</button>
        </div>
      </div>

      <div class="bg-white border border-gray-200 rounded-xl p-6">
        <h3 class="font-display font-semibold text-brand-dark mb-4">Documents (cloud storage)</h3>
        <div class="space-y-2">${docRows}</div>
      </div>

      <div class="bg-white border border-gray-200 rounded-xl p-6 lg:col-span-2">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-display font-semibold text-brand-dark">Knowledge transfer plan &mdash; 3 month handover</h3>
          <span class="text-sm font-medium text-brand-dark">${ktPct}% complete</span>
        </div>
        <div class="progress-track h-2.5 rounded-full overflow-hidden mb-5">
          <div class="progress-fill h-full rounded-full" style="width:${ktPct}%"></div>
        </div>
        <div class="grid sm:grid-cols-2 gap-6">${ktGroupsHtml}</div>
      </div>
    </div>

    <div class="mt-6 text-right">
      <button onclick="signDeal('${id}')" class="btn-primary rounded-lg px-6 py-3 font-semibold">Sign and complete transfer</button>
    </div>
  `);
}

/* ================= S8 Transfer complete ================= */

function renderTransferComplete(id) {
  const l = getListing(id);
  if (!state.deal.signed) {
    app().innerHTML = sectionWrap(`
      <div class="text-center py-10">
        <p class="text-gray-600 mb-4">This deal hasn't been signed yet.</p>
        <a href="#/deal/${id}" class="btn-primary rounded-lg px-5 py-2.5 font-medium inline-block">Go to the deal room</a>
      </div>
    `);
    return;
  }
  const price = l.askingPrice;
  const successFee = Math.round(price * PRICING.successRate);
  const total = successFee + PRICING.prepFee;

  app().innerHTML = sectionWrap(`
    <div class="text-center max-w-2xl mx-auto">
      <p class="text-5xl mb-3">🎉</p>
      <h1 class="font-display text-3xl font-bold text-brand-dark">${escapeHtml(l.confidential.name)} stays open.</h1>
      <p class="text-lg text-gray-700 mt-1">Carmen retires. Lucía takes over.</p>
    </div>

    <div class="bg-white border border-gray-200 rounded-xl p-6 max-w-md mx-auto mt-8">
      <h3 class="font-display font-semibold text-brand-dark mb-4 text-center">Fee summary</h3>
      <div class="text-sm space-y-2">
        <div class="flex justify-between"><span class="text-gray-600">Sale price</span><span class="font-medium">${fmtEUR(price)}</span></div>
        <div class="flex justify-between"><span class="text-gray-600">Success fee (6%)</span><span class="font-medium">${fmtEUR(successFee)}</span></div>
        <div class="flex justify-between"><span class="text-gray-600">Preparation fee (already paid)</span><span class="font-medium">${fmtEUR(PRICING.prepFee)}</span></div>
        <div class="border-t border-gray-200 mt-2 pt-2 flex justify-between font-semibold text-brand-dark"><span>RELEVO revenue from this deal</span><span>${fmtEUR(total)}</span></div>
      </div>
    </div>

    <div class="bg-brand-mint border border-brand-mid rounded-xl p-6 max-w-md mx-auto mt-5">
      <h3 class="font-display font-semibold text-brand-dark mb-3 text-center">Post-transfer follow-up scheduled</h3>
      <div class="flex justify-between text-sm text-gray-700">
        <span>30-day check-in</span><span>Scheduled</span>
      </div>
      <div class="flex justify-between text-sm text-gray-700 mt-1">
        <span>90-day check-in</span><span>Scheduled</span>
      </div>
      <div class="flex justify-between text-sm text-gray-700 mt-1">
        <span>180-day check-in</span><span>Scheduled</span>
      </div>
      <p class="text-xs text-gray-500 mt-3 text-center">RELEVO keeps the relationship after the handover, supporting both sides.</p>
    </div>

    <div class="text-center mt-8">
      <a href="#/browse" class="btn-secondary rounded-lg px-5 py-2.5 font-medium inline-block">Back to marketplace</a>
    </div>
  `);
}

/* ================= P1: How it works ================= */

function renderHow() {
  const faqs = [
    { q: 'How confidential is my listing?', a: 'Your business name, address and staff names stay hidden until a buyer passes screening and your adviser approves the match.' },
    { q: 'What does "Verified" mean?', a: 'A document (tax return, lease, P&L, etc.) has been uploaded and checked against the figures in your dossier.' },
    { q: 'Is this GDPR-compliant?', a: 'This is a university mock-up with fictional data only. A production version would need a documented legal basis, data retention policy and buyer/seller consent flows.' },
  ];
  app().innerHTML = sectionWrap(`
    <h1 class="font-display text-2xl sm:text-3xl font-bold text-brand-dark mb-6 text-center">How it works</h1>
    <div class="grid sm:grid-cols-3 gap-5 mb-10">
      ${['Preparation', 'Matching', 'Support'].map((t, i) => `
        <div class="bg-white border border-gray-200 rounded-xl p-6">
          <div class="w-9 h-9 rounded-full bg-brand-dark text-white flex items-center justify-center font-display font-bold mb-3">${i + 1}</div>
          <h3 class="font-display text-lg font-semibold text-brand-dark">${t}</h3>
        </div>
      `).join('')}
    </div>
    <div class="max-w-2xl mx-auto">
      <h2 class="font-display text-xl font-bold text-brand-dark mb-4">FAQ</h2>
      <div class="space-y-3">
        ${faqs.map((f) => `
          <details class="bg-white border border-gray-200 rounded-lg p-4">
            <summary class="font-medium text-gray-800 cursor-pointer">${escapeHtml(f.q)}</summary>
            <p class="text-sm text-gray-600 mt-2">${escapeHtml(f.a)}</p>
          </details>
        `).join('')}
      </div>
      <div class="text-center mt-8">
        <a href="#/sell/checkout" class="btn-primary rounded-lg px-5 py-2.5 font-medium inline-block">See pricing &amp; checkout</a>
      </div>
    </div>
  `);
}

/* ================= P1: Seller dashboard ================= */

function renderSellerDashboard() {
  const live = state.listingStatus.horno === 'live';
  const views = [12, 18, 25, 20, 31, 28, 35];
  const max = Math.max(...views);
  const bars = views.map((v, i) => `<rect x="${i * 32}" y="${80 - (v / max) * 70}" width="22" height="${(v / max) * 70}" fill="#4A8564" rx="3"></rect>`).join('');

  setSpeakText(`Seller dashboard for Horno San Lorenzo. Status: ${live ? 'Live' : 'Draft'}. Views this week: 169. Saves: 14. Screened buyers: ${state.lucia.approved ? 1 : 0}. Confidential mode is currently ${state.carmen.confidentialMode ? 'on' : 'off'}; only screened buyers see your full details.`);

  app().innerHTML = sectionWrap(`
    <h1 class="font-display text-2xl sm:text-3xl font-bold text-brand-dark mb-1">Seller dashboard</h1>
    <p class="text-lg text-gray-600 mb-6">Horno San Lorenzo</p>

    <div class="grid sm:grid-cols-4 gap-4 mb-6">
      <div class="bg-white border border-gray-200 rounded-xl p-5"><p class="text-sm text-gray-600">Status</p><p class="font-display text-2xl font-bold text-brand-dark mt-1">${live ? 'Live' : 'Draft'}</p></div>
      <div class="bg-white border border-gray-200 rounded-xl p-5"><p class="text-sm text-gray-600">Views this week</p><p class="font-display text-2xl font-bold text-brand-dark mt-1">169</p></div>
      <div class="bg-white border border-gray-200 rounded-xl p-5"><p class="text-sm text-gray-600">Saves</p><p class="font-display text-2xl font-bold text-brand-dark mt-1">14</p></div>
      <div class="bg-white border border-gray-200 rounded-xl p-5"><p class="text-sm text-gray-600">Screened buyers</p><p class="font-display text-2xl font-bold text-brand-dark mt-1">${state.lucia.approved ? 1 : 0}</p></div>
    </div>

    <div class="bg-white border border-gray-200 rounded-xl p-6 mb-6">
      <h3 class="font-display text-lg font-semibold text-brand-dark mb-4">Views, last 7 days</h3>
      <svg viewBox="0 0 224 90" class="w-full max-w-md h-28">${bars}</svg>
    </div>

    <div class="bg-white border border-gray-200 rounded-xl p-6 flex items-center justify-between max-w-md">
      <div>
        <p class="text-base font-semibold text-gray-800">Confidential mode</p>
        <p class="text-sm text-gray-500 mt-0.5">Only screened buyers see your full details.</p>
      </div>
      <input type="checkbox" ${state.carmen.confidentialMode ? 'checked' : ''} onchange="toggleConfidentialMode()" class="w-7 h-7" />
    </div>
  `);
}

function toggleConfidentialMode() {
  state.carmen.confidentialMode = !state.carmen.confidentialMode;
  saveState();
  renderSellerDashboard();
}
window.toggleConfidentialMode = toggleConfidentialMode;

/* ================= P1: Adviser dashboard ================= */

function renderAdviserDashboard() {
  const stageIdx = computeStageIndex();
  const pipeline = STAGES.map((st, i) => ({ stage: st, count: i === stageIdx ? 1 : 0 }));
  const dealsClosedThisMonth = state.deal.signed ? 1 : 0;
  const monthlyTarget = Math.round(23 / 12 * 10) / 10;

  app().innerHTML = sectionWrap(`
    <h1 class="font-display text-2xl sm:text-3xl font-bold text-brand-dark mb-1">Adviser dashboard</h1>
    <p class="text-gray-500 mb-6">${ADVISER.name}</p>

    <div class="bg-white border border-gray-200 rounded-xl p-6 mb-6">
      <h3 class="font-display font-semibold text-brand-dark mb-4">Pipeline by stage</h3>
      <div class="grid grid-cols-7 gap-2 text-center">
        ${pipeline.map((p) => `
          <div>
            <div class="h-16 flex items-end justify-center"><div class="w-full bg-brand-mid rounded-t" style="height:${p.count ? 100 : 6}%"></div></div>
            <p class="text-[10px] text-gray-500 mt-1 leading-tight">${p.stage}</p>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="grid sm:grid-cols-2 gap-4">
      <div class="bg-white border border-gray-200 rounded-xl p-6">
        <p class="text-xs text-gray-500">Buyers awaiting screening</p>
        <p class="font-display text-2xl font-bold text-brand-dark mt-1">${state.lucia.approved ? 0 : 1}</p>
      </div>
      <div class="bg-white border border-gray-200 rounded-xl p-6">
        <p class="text-xs text-gray-500">Deals closed this month vs break-even target (${monthlyTarget}/mo &middot; 23/yr)</p>
        <p class="font-display text-2xl font-bold text-brand-dark mt-1">${dealsClosedThisMonth} / ${monthlyTarget}</p>
      </div>
    </div>
  `);
}

/* ---------- init ---------- */

function init() {
  state = loadState();
  wireHeader();
  wireSpeakButton();
  route();
  window.addEventListener('hashchange', route);
}

init();
