/* RELEVO mock-up seed data. All names, numbers and people are fictional. */

const PRICING = {
  prepFee: 400,
  successRate: 0.06,
};

const ADVISER = {
  name: 'Javier Molina',
  role: 'RELEVO adviser',
  initials: 'JM',
};

const CARMEN = {
  name: 'Carmen Ruiz',
  role: 'Seller',
  initials: 'CR',
  business: 'Horno San Lorenzo',
};

const LUCIA = {
  name: 'Lucía Ferrer',
  role: 'Buyer',
  initials: 'LF',
  age: 34,
  summary: 'Has worked in bakeries for 12 years. Savings plus some financing needed.',
};

/* Listings. "horno" is Carmen's bakery and carries the full demo journey.
   The rest exist to make the marketplace feed feel real. */
const LISTINGS = [
  {
    id: 'horno',
    sector: 'Bakery',
    city: 'Madrid',
    yearsTrading: 32,
    askingPrice: 65000,
    revenueBand: '€180k-€220k/yr',
    staffCount: 4,
    verification: 'Verified dossier',
    adviserBacked: true,
    investmentRange: '€50k-€100k',
    experienceRequired: 'Some experience',
    confidential: {
      name: 'Horno San Lorenzo',
      address: 'Calle de la Montera 14, Madrid',
      staffNames: 'María (baker, 8 yrs), Tomás (counter, 5 yrs), Ana (counter, 2 yrs), Iker (delivery, 1 yr)',
    },
    reasonForSale: 'Owner retiring next year, no family successor.',
    dossier: {
      activity: { label: 'Activity and years trading', value: 'Traditional bakery and pastry shop, trading 32 years.', status: 'verified' },
      revenue: { label: 'Annual revenue (last 3 years) and net result', value: '2023: €205,000 (net €38,000) · 2024: €198,000 (net €35,000) · 2025: €212,000 (net €41,000)', status: 'verified' },
      costs: { label: 'Main costs', value: 'Rent €1,400/mo · Staff €6,200/mo · Supplies (flour, dairy, packaging) €4,100/mo', status: 'verified' },
      assets: { label: 'Assets included', value: '2 deck ovens, proofing cabinet, display counters, delivery van, 8-year lease at current terms', status: 'verified' },
      suppliers: { label: 'Key suppliers', value: 'Molinos Castilla (flour, 15-year relationship), Lácteos Duero (dairy), Hermanos Vega (packaging)', status: 'verified' },
      staff: { label: 'Staff (number, roles, whether they stay)', value: '4 staff: 1 baker, 2 counter, 1 delivery. All four have confirmed they will stay through the handover.', status: 'verified' },
      dependence: { label: 'Owner dependence and what only Carmen knows', value: 'Medium. Carmen holds the sourdough starter schedule and the supplier pricing relationships; both are covered in the knowledge transfer plan.', status: 'pending' },
      reason: { label: 'Reason for sale', value: 'Carmen is retiring next year and has no family successor.', status: 'verified' },
    },
  },
  {
    id: 'cafe-valencia',
    sector: 'Café',
    city: 'Valencia',
    yearsTrading: 11,
    askingPrice: 48000,
    revenueBand: '€120k-€150k/yr',
    staffCount: 3,
    verification: 'Verified dossier',
    adviserBacked: true,
    investmentRange: '€25k-€50k',
    experienceRequired: 'No experience needed',
    confidential: { name: 'Cafetería Las Arenas', address: 'Paseo Neptuno 22, Valencia', staffNames: 'Reyes (barista), Noa (barista), Fran (kitchen)' },
    reasonForSale: 'Owner relocating abroad.',
  },
  {
    id: 'ferreteria-sevilla',
    sector: 'Hardware store',
    city: 'Seville',
    yearsTrading: 45,
    askingPrice: 72000,
    revenueBand: '€160k-€190k/yr',
    staffCount: 2,
    verification: 'Pending review',
    adviserBacked: true,
    investmentRange: '€50k-€100k',
    experienceRequired: 'Some experience',
    confidential: { name: 'Ferretería Hermanos Lago', address: 'Calle Feria 58, Seville', staffNames: 'Pepe (counter), Rocío (stock)' },
    reasonForSale: 'Owner retiring, family not interested in continuing.',
  },
  {
    id: 'peluqueria-bilbao',
    sector: 'Hair salon',
    city: 'Bilbao',
    yearsTrading: 9,
    askingPrice: 29000,
    revenueBand: '€70k-€90k/yr',
    staffCount: 2,
    verification: 'Verified dossier',
    adviserBacked: false,
    investmentRange: 'Under €25k',
    experienceRequired: 'Significant experience',
    confidential: { name: 'Peluquería Casco Viejo', address: 'Calle Somera 9, Bilbao', staffNames: 'Idoia (stylist), June (stylist)' },
    reasonForSale: 'Owner moving to a different career.',
  },
  {
    id: 'libreria-zaragoza',
    sector: 'Bookshop',
    city: 'Zaragoza',
    yearsTrading: 22,
    askingPrice: 38000,
    revenueBand: '€60k-€80k/yr',
    staffCount: 1,
    verification: 'Pending review',
    adviserBacked: false,
    investmentRange: 'Under €25k',
    experienceRequired: 'No experience needed',
    confidential: { name: 'Librería El Tintero', address: 'Calle Alfonso I 31, Zaragoza', staffNames: 'Clara (shop assistant)' },
    reasonForSale: 'Owner retiring.',
  },
  {
    id: 'restaurante-malaga',
    sector: 'Family restaurant',
    city: 'Málaga',
    yearsTrading: 18,
    askingPrice: 95000,
    revenueBand: '€280k-€320k/yr',
    staffCount: 7,
    verification: 'Verified dossier',
    adviserBacked: true,
    investmentRange: 'Over €100k',
    experienceRequired: 'Significant experience',
    confidential: { name: 'Restaurante La Caleta', address: 'Paseo Marítimo 12, Málaga', staffNames: 'Six kitchen and floor staff plus a head chef' },
    reasonForSale: 'Owners retiring after running it since 2008.',
  },
  {
    id: 'imprenta-barcelona',
    sector: 'Print shop',
    city: 'Barcelona',
    yearsTrading: 27,
    askingPrice: 54000,
    revenueBand: '€100k-€130k/yr',
    staffCount: 2,
    verification: 'Verified dossier',
    adviserBacked: true,
    investmentRange: '€50k-€100k',
    experienceRequired: 'Some experience',
    confidential: { name: 'Imprenta Gràcia', address: 'Carrer de Verdi 44, Barcelona', staffNames: 'Oriol (press operator), Marta (design and counter)' },
    reasonForSale: 'Owner retiring, no successor in the family.',
  },
  {
    id: 'floristeria-granada',
    sector: 'Florist',
    city: 'Granada',
    yearsTrading: 14,
    askingPrice: 21000,
    revenueBand: '€45k-€60k/yr',
    staffCount: 1,
    verification: 'Pending review',
    adviserBacked: false,
    investmentRange: 'Under €25k',
    experienceRequired: 'No experience needed',
    confidential: { name: 'Floristería Albaicín', address: 'Calle Elvira 7, Granada', staffNames: 'Soraya (part-time helper)' },
    reasonForSale: 'Owner reducing hours for health reasons.',
  },
];

const DOCUMENTS_CHECKLIST_SEED = [
  { id: 'tax-returns', label: 'Last 3 years of tax returns', status: 'verified' },
  { id: 'pnl', label: 'Profit & loss statements', status: 'verified' },
  { id: 'lease', label: 'Lease agreement', status: 'verified' },
  { id: 'equipment', label: 'Equipment and assets list', status: 'pending' },
];

const DEAL_DOCUMENTS_SEED = [
  { id: 'dossier', label: 'Standardised dossier', partner: 'RELEVO', status: 'Uploaded' },
  { id: 'nda', label: 'Confidentiality agreement', partner: 'Lawyer / notary', status: 'Signed' },
  { id: 'purchase-agreement', label: 'Purchase agreement draft', partner: 'Lawyer / notary', status: 'Pending' },
  { id: 'financing', label: 'Financing approval letter', partner: 'Lender', status: 'Pending' },
  { id: 'tax-clearance', label: 'Tax clearance certificate', partner: 'Accountant', status: 'Pending' },
  { id: 'transfer-deed', label: 'Transfer deed', partner: 'Lawyer / notary', status: 'Pending' },
];

const MESSAGES_SEED = [
  { from: 'carmen', text: 'Hola Lucía, thank you for your interest in Horno San Lorenzo. Happy to answer any questions before we meet.', time: 'Mon 09:12' },
  { from: 'lucia', text: 'Thank you Carmen! I would love to understand the morning routine and the supplier relationships better.', time: 'Mon 10:40' },
  { from: 'javier', text: 'I will join the call on Thursday to walk through the dossier and the handover plan together.', time: 'Mon 11:05' },
  { from: 'carmen', text: 'Sounds good. I will bring the supplier contact list too.', time: 'Mon 11:20' },
];

const KNOWLEDGE_TRANSFER_SEED = [
  { id: 'kt-1', group: 'Production routines', task: 'Shadow the morning bake (dough timing, oven rotation)', week: 1, done: false },
  { id: 'kt-2', group: 'Production routines', task: 'Learn the sourdough starter feeding schedule', week: 2, done: false },
  { id: 'kt-3', group: 'Production routines', task: 'Run the morning bake solo with Carmen observing', week: 5, done: false },
  { id: 'kt-4', group: 'Supplier introductions', task: 'Joint call with Molinos Castilla (flour)', week: 2, done: false },
  { id: 'kt-5', group: 'Supplier introductions', task: 'Joint call with Lácteos Duero (dairy)', week: 3, done: false },
  { id: 'kt-6', group: 'Supplier introductions', task: 'Renegotiate packaging terms with Hermanos Vega', week: 6, done: false },
  { id: 'kt-7', group: 'Order planning', task: 'Review 12 months of ordering patterns and seasonality', week: 3, done: false },
  { id: 'kt-8', group: 'Order planning', task: 'Lucía places next month\'s orders with Carmen reviewing', week: 7, done: false },
  { id: 'kt-9', group: 'Customers', task: 'Introduce Lucía to regular customers at the counter', week: 4, done: false },
  { id: 'kt-10', group: 'Customers', task: 'Joint social post announcing the handover', week: 8, done: false },
  { id: 'kt-11', group: 'Customers', task: 'Carmen steps back from the counter, Lucía runs it solo', week: 10, done: false },
  { id: 'kt-12', group: 'Production routines', task: 'Final sign-off: Lucía runs a full week unsupervised', week: 12, done: false },
];

const SLOTS_SEED = [
  { id: 'slot-1', label: 'Thu 4 Dec, 10:00' },
  { id: 'slot-2', label: 'Thu 4 Dec, 15:30' },
  { id: 'slot-3', label: 'Fri 5 Dec, 09:00' },
  { id: 'slot-4', label: 'Mon 8 Dec, 11:00' },
];

const HELP_CALL_SLOTS = [
  { id: 'help-1', label: 'Today, 16:00' },
  { id: 'help-2', label: 'Tomorrow, 10:00' },
  { id: 'help-3', label: 'Tomorrow, 15:00' },
  { id: 'help-4', label: 'Wed 2 Dec, 11:00' },
];

const HELP_PHONE = '900 123 456';

const CARMEN_PREFILL = {
  basics: {
    name: 'Horno San Lorenzo',
    sector: 'Bakery',
    city: 'Madrid',
    yearsTrading: '32',
    reasonForSale: 'Retiring next year, no family successor.',
  },
  numbers: {
    revenue3y: '2023: €205,000 · 2024: €198,000 · 2025: €212,000',
    netResult: '€41,000 (2025)',
    rentCost: '€1,400/month',
    staffCost: '€6,200/month',
    suppliesCost: '€4,100/month',
  },
  assetsStaff: {
    assets: '2 deck ovens, proofing cabinet, display counters, delivery van, 8-year lease',
    suppliers: 'Molinos Castilla (flour), Lácteos Duero (dairy), Hermanos Vega (packaging)',
    staffCount: '4',
    staffRoles: '1 baker, 2 counter, 1 delivery',
    staffStay: 'Yes, all four confirmed',
    dependence: 'medium',
    dependenceNotes: 'Carmen holds the sourdough starter schedule and supplier pricing relationships.',
  },
};

const STAGES = ['Prepared', 'Matched', 'Negotiation', 'Documents', 'Signing', 'Handover', 'Follow-up'];

const STATS_SEED = [
  { value: '224,000', label: 'Self-employed retirements projected in Spain, 2026-2028', source: 'Spanish Ministry of Industry, Trade and Tourism' },
  { value: '630', label: 'Business transfers completed by Reempresa in 2025', source: 'Reempresa annual report 2025' },
  { value: '6%', label: 'RELEVO success fee, only charged if the sale closes', source: 'RELEVO pricing' },
];
