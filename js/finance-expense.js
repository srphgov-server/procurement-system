// ============================================================================
// Finance Income & Expenditure Module (របាយការណ៍ចំណូល-ចំណាយ ហិរញ្ញប្បទាន)
// Siem Reap Provincial Referral Hospital - Auto-Revenue Sync, Statutory 60%/Treasury & 39% Spending
// ============================================================================

const FINANCE_EXPENSE_39_CATEGORIES = [
  { no: 1, key: 'medicine',         nameKh: 'ចំណាយទិញឱសថ-សំភារៈបរិក្ខារពេទ្យ', nameEn: 'Medicine & Medical Supplies' },
  { no: 2, key: 'labReagents',      nameKh: 'ចំណាយទិញប្រតិករមន្ទីរពិសោធន៍',   nameEn: 'Lab Reagents' },
  { no: 3, key: 'officeSupplies',   nameKh: 'ចំណាយទិញសំភារៈការិយាល័យ',       nameEn: 'Office Supplies' },
  { no: 4, key: 'printing',         nameKh: 'ចំណាយបោះពុម្ពឯកសារ',            nameEn: 'Document Printing' },
  { no: 5, key: 'vehicleRepair',    nameKh: 'ចំណាយជួសជុលរថយន្ត-ឧបករណ៍',       nameEn: 'Vehicle & Equipment Repair' },
  { no: 6, key: 'cleaningSupplies', nameKh: 'ចំណាយទិញសំភារៈសំអាត',            nameEn: 'Cleaning Supplies' },
  { no: 7, key: 'otherOps',         nameKh: 'ចំណាយផ្សេងៗ',                     nameEn: 'Other Operational Expenses' },
  { no: 8, key: 'fuel',             nameKh: 'ចំណាយទិញប្រេងឥន្ធនៈ',             nameEn: 'Fuel & Lubricants' },
  { no: 9, key: 'contractSalary',   nameKh: 'ចំណាយបៀវត្សមន្ត្រីកិច្ចសន្យា',    nameEn: 'Contract Staff Salaries' }
];

// Authentic Q2 2026 Hospital Expenditure Seed matching the official scanned statement
const DEFAULT_FINANCE_EXPENSES = {
  'quarter:2026-Q2': {
    openingBalanceOverride: 3041000,
    revChecks: { direct: true, nssf: true, hef: true, other: true },
    expenses39: {
      medicine: 841790000,
      labReagents: 409965000,
      officeSupplies: 59923500,
      printing: 59549000,
      vehicleRepair: 261509200,
      cleaningSupplies: 60863700,
      otherOps: 185255900,
      fuel: 28720000,
      contractSalary: 162000000
    },
    note: 'Q2 2026 Official Income & Expenditure Statement Sample',
    updatedBy: 'Chenda Mom (Finance & Accounting)',
    updatedAt: '2026-07-05T09:00:00Z'
  }
};

function createEmptyExpense39Map() {
  const map = {};
  FINANCE_EXPENSE_39_CATEGORIES.forEach(c => { map[c.key] = 0; });
  return map;
}

function createEmptyRevChecks() {
  return { direct: false, nssf: false, hef: false, other: false };
}

// LocalStorage Data Layer for Income & Expenditure Records
const FinanceExpenseData = {
  getAll() {
    const storageKey = (typeof FINANCE_STORAGE_KEYS !== 'undefined' && FINANCE_STORAGE_KEYS.EXPENSES)
      ? FINANCE_STORAGE_KEYS.EXPENSES
      : 'procureflow_finance_expenses_v1';
    const raw = localStorage.getItem(storageKey);
    if (!raw) {
      this.saveAll(DEFAULT_FINANCE_EXPENSES);
      return JSON.parse(JSON.stringify(DEFAULT_FINANCE_EXPENSES));
    }
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed;
      }
      this.saveAll(DEFAULT_FINANCE_EXPENSES);
      return JSON.parse(JSON.stringify(DEFAULT_FINANCE_EXPENSES));
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_FINANCE_EXPENSES));
    }
  },

  saveAll(data) {
    const storageKey = (typeof FINANCE_STORAGE_KEYS !== 'undefined' && FINANCE_STORAGE_KEYS.EXPENSES)
      ? FINANCE_STORAGE_KEYS.EXPENSES
      : 'procureflow_finance_expenses_v1';
    localStorage.setItem(storageKey, JSON.stringify(data));
  },

  getRecord(periodKey) {
    const all = this.getAll();
    return all[periodKey] || null;
  },

  saveRecord(periodKey, record) {
    const all = this.getAll();
    all[periodKey] = record;
    this.saveAll(all);
  },

  resetToDefault() {
    this.saveAll(DEFAULT_FINANCE_EXPENSES);
  }
};

// Runtime State for Income & Expenditure View
const FinanceExpenseState = {
  periodType: 'quarter', // 'month' | 'quarter' | 'semester' | 'year'
  monthYear: '2026',
  monthNum: '09',
  quarterYear: '2026',
  quarterNum: 2,
  semesterYear: '2026',
  semesterNum: 1,
  yearVal: '2026',

  // Live uncommitted draft inputs for current period
  draftOpeningOverride: null, // null = auto carry-over, number = manual override
  draftRevChecks: createEmptyRevChecks(),
  draftExpenses39: createEmptyExpense39Map(),
  hasUnsavedDraft: false,
  includeRevenueAnnexInPrint: false,
  revenueRateTab: 'all', // 'all' | 'direct' | 'nssf' | 'hef' | 'other'
  loadedPeriodKey: null,
  entryModalOpen: false,
  modalSnapshot: null,
  initialized: false
};

// Global modal preview router ('revenue' | 'expenditure')
window.FinanceA4PreviewContext = 'revenue';

// ============================================================================
// Period Key & Label Helpers
// ============================================================================
function getActiveExpensePeriodKey() {
  const st = FinanceExpenseState;
  if (st.periodType === 'month') return `month:${st.monthYear}-${String(st.monthNum).padStart(2, '0')}`;
  if (st.periodType === 'quarter') return `quarter:${st.quarterYear}-Q${st.quarterNum}`;
  if (st.periodType === 'semester') return `semester:${st.semesterYear}-H${st.semesterNum}`;
  return `year:${st.yearVal}`;
}

function parseExpensePeriodKey(periodKey) {
  const [type, val = ''] = String(periodKey || '').split(':');
  if (type === 'month') {
    const [y, m] = val.split('-');
    return { periodType: 'month', year: String(y || '2026'), month: `${y || '2026'}-${String(m || '01').padStart(2, '0')}`, monthNum: parseInt(m || '1', 10) };
  }
  if (type === 'quarter') {
    const [y, qPart] = val.split('-Q');
    return { periodType: 'quarter', year: String(y || '2026'), quarter: parseInt(qPart || '1', 10) };
  }
  if (type === 'semester') {
    const [y, hPart] = val.split('-H');
    return { periodType: 'semester', year: String(y || '2026'), semester: parseInt(hPart || '1', 10) };
  }
  return { periodType: 'year', year: String(val || '2026') };
}

function getPreviousExpensePeriodKey(periodKey) {
  const p = parseExpensePeriodKey(periodKey);
  const yNum = parseInt(p.year, 10) || 2026;
  if (p.periodType === 'month') {
    if (p.monthNum <= 1) return `month:${yNum - 1}-12`;
    return `month:${yNum}-${String(p.monthNum - 1).padStart(2, '0')}`;
  }
  if (p.periodType === 'quarter') {
    if (p.quarter <= 1) return `quarter:${yNum - 1}-Q4`;
    return `quarter:${yNum}-Q${p.quarter - 1}`;
  }
  if (p.periodType === 'semester') {
    if (p.semester <= 1) return `semester:${yNum - 1}-H2`;
    return `semester:${yNum}-H1`;
  }
  return `year:${yNum - 1}`;
}

function getChildExpensePeriodKeys(periodKey) {
  const p = parseExpensePeriodKey(periodKey);
  if (p.periodType === 'quarter') {
    const startM = (p.quarter - 1) * 3 + 1;
    return [0, 1, 2].map(offset => `month:${p.year}-${String(startM + offset).padStart(2, '0')}`);
  }
  if (p.periodType === 'semester') {
    const q1 = p.semester === 1 ? 1 : 3;
    return [`quarter:${p.year}-Q${q1}`, `quarter:${p.year}-Q${q1 + 1}`];
  }
  if (p.periodType === 'year') {
    return [`semester:${p.year}-H1`, `semester:${p.year}-H2`];
  }
  return [];
}

function getExpensePeriodLabels(periodKey, useKhmerDigits = false) {
  const p = parseExpensePeriodKey(periodKey);
  const fmt = (s) => (useKhmerDigits && typeof toKhmerDigits === 'function') ? toKhmerDigits(s) : String(s);
  if (p.periodType === 'month') {
    const mm = String(p.monthNum).padStart(2, '0');
    return {
      kh: `ប្រចាំខែ ${fmt(mm)} ឆ្នាំ ${fmt(p.year)}`,
      en: `Monthly (${mm}/${p.year})`,
      shortEn: `${mm}/${p.year}`
    };
  }
  if (p.periodType === 'quarter') {
    return {
      kh: `ប្រចាំត្រីមាសទី ${fmt(p.quarter)} ឆ្នាំ ${fmt(p.year)}`,
      en: `Quarterly (Q${p.quarter} ${p.year})`,
      shortEn: `Q${p.quarter} ${p.year}`
    };
  }
  if (p.periodType === 'semester') {
    const rangeEn = p.semester === 1 ? 'Jan–Jun' : 'Jul–Dec';
    return {
      kh: `ប្រចាំឆមាសទី ${fmt(p.semester)} ឆ្នាំ ${fmt(p.year)}`,
      en: `Semester ${p.semester} (${rangeEn} ${p.year})`,
      shortEn: `H${p.semester} ${p.year}`
    };
  }
  return {
    kh: `ប្រចាំឆ្នាំ ${fmt(p.year)}`,
    en: `Annual (${p.year})`,
    shortEn: `${p.year}`
  };
}

// ============================================================================
// Revenue Pull, Statutory Allocation & Balance Calculation Engine
// ============================================================================
function computeSyncedRevenueForPeriod(periodKey) {
  const p = parseExpensePeriodKey(periodKey);
  const allEntries = (typeof FinanceData !== 'undefined') ? FinanceData.getEntries() : [];
  const matching = (typeof filterFinanceEntriesByPeriod === 'function')
    ? filterFinanceEntriesByPeriod(allEntries, p.periodType, {
        month: p.month,
        quarter: p.quarter,
        semester: p.semester,
        year: p.year
      })
    : [];

  let directAcleda = 0;
  let nssf = 0;
  let hef = 0;
  let otherRevenue = 0;
  let exempted = 0;

  matching.forEach(entry => {
    const f1 = parseKHRInput(entry.nssf);
    const f2 = parseKHRInput(entry.hef);
    const f3 = parseKHRInput(entry.directCash);
    const f4 = parseKHRInput(entry.acleda);
    const f5 = parseKHRInput(entry.exempted);
    exempted += f5;

    // Row 36 (Other Revenue) is itemized separately as Item 4 so it is never double-counted in Items 1–3
    if (Number(entry.serviceNo) === 36) {
      otherRevenue += (f1 + f2 + f3 + f4);
    } else {
      directAcleda += (f3 + f4);
      nssf += f1;
      hef += f2;
    }
  });

  return {
    directAcleda,
    nssf,
    hef,
    otherRevenue,
    totalRevenue: directAcleda + nssf + hef + otherRevenue,
    exempted,
    entryCount: matching.length
  };
}

function computeStatutoryAllocations(rev) {
  const direct = rev.directAcleda;
  const nssf = rev.nssf;
  const hef = rev.hef;
  const other = rev.otherRevenue;

  // Separated rates per revenue category (exact integer KHR reconciliation per category):
  // 1. Direct Patient + ACLEDA (Col 3 + Col 4): 60%, 39%, 1%
  const direct60 = Math.round(direct * 0.60);
  const direct1 = Math.round(direct * 0.01);
  const direct39 = direct - direct60 - direct1;

  // 2. Expected NSSF (Col 1): 60%, 40%
  const nssf60 = Math.round(nssf * 0.60);
  const nssf40 = nssf - nssf60;

  // 3. Expected HEF (Col 2): 60%, 39%, 1%
  const hef60 = Math.round(hef * 0.60);
  const hef1 = Math.round(hef * 0.01);
  const hef39 = hef - hef60 - hef1;

  // 4. Other Revenue (Row 36): 75%, 25%
  const other75 = Math.round(other * 0.75);
  const other25 = other - other75;

  // 60% Allocation Block = Direct 60% + NSSF 60% + HEF 60% + Other 25%
  const pool60 = direct60 + nssf60 + hef60;
  const phd2 = Math.round(pool60 * 0.02);
  const staff60 = pool60 - phd2;
  const other25Share = other25;
  const block60Total = staff60 + phd2 + other25Share;

  // National Treasury Contribution = Direct 1% + HEF 1% + Other 75%
  const treasury1 = direct1 + hef1;
  const treasury75 = other75;
  const treasuryTotal = treasury1 + treasury75;

  const statutoryTotal = block60Total + treasuryTotal;

  // Operational Service Quality Ceiling = Direct 39% + NSSF 40% + HEF 39%
  const ceiling39Pct = direct39 + nssf40 + hef39;
  const residualAfterStatutory = rev.totalRevenue - statutoryTotal;

  return {
    rates: {
      direct: { total: direct, r60: direct60, r39: direct39, r1: direct1 },
      nssf:   { total: nssf,   r60: nssf60,   r40: nssf40 },
      hef:    { total: hef,    r60: hef60,    r39: hef39,    r1: hef1 },
      other:  { total: other,  r75: other75,  r25: other25 }
    },
    pool60,
    staff60,
    phd2,
    other25Share,
    block60Total,
    treasury1,
    treasury75,
    treasuryTotal,
    statutoryTotal,
    ceiling39Pct,
    residualAfterStatutory
  };
}

// Resolves direct record or child roll-up (Months -> Quarter -> Semester -> Year)
function resolveExpenseInputsForPeriod(periodKey, allSavedMap, useDraftIfActive = false) {
  const activeKey = getActiveExpensePeriodKey();
  if (useDraftIfActive && periodKey === activeKey) {
    return {
      openingBalanceOverride: FinanceExpenseState.draftOpeningOverride,
      revChecks: { ...FinanceExpenseState.draftRevChecks },
      expenses39: { ...FinanceExpenseState.draftExpenses39 },
      sourceMode: allSavedMap[periodKey] ? 'saved' : 'draft',
      rolledUpFrom: []
    };
  }

  const direct = allSavedMap[periodKey];
  if (direct) {
    const clean39 = createEmptyExpense39Map();
    FINANCE_EXPENSE_39_CATEGORIES.forEach(c => {
      clean39[c.key] = parseKHRInput(direct.expenses39?.[c.key]);
    });
    return {
      openingBalanceOverride: direct.openingBalanceOverride !== undefined ? direct.openingBalanceOverride : null,
      revChecks: { ...createEmptyRevChecks(), ...(direct.revChecks || {}) },
      expenses39: clean39,
      sourceMode: 'saved',
      rolledUpFrom: []
    };
  }

  // Roll up child periods if no explicit sheet was saved for this Quarter / Semester / Year
  const children = getChildExpensePeriodKeys(periodKey);
  if (children.length > 0) {
    const summed39 = createEmptyExpense39Map();
    let rolledCount = 0;
    let firstChildOpening = null;
    const childLabels = [];

    children.forEach((childKey, idx) => {
      const childRes = resolveExpenseInputsForPeriod(childKey, allSavedMap, false);
      const childSum = Object.values(childRes.expenses39).reduce((a, b) => a + b, 0);
      if (childRes.sourceMode !== 'empty' || childSum > 0 || childRes.openingBalanceOverride !== null) {
        rolledCount += 1;
        childLabels.push(getExpensePeriodLabels(childKey, false).shortEn);
        FINANCE_EXPENSE_39_CATEGORIES.forEach(c => {
          summed39[c.key] += parseKHRInput(childRes.expenses39[c.key]);
        });
        if (idx === 0 && childRes.openingBalanceOverride !== null && firstChildOpening === null) {
          firstChildOpening = childRes.openingBalanceOverride;
        } else if (firstChildOpening === null && childRes.openingBalanceOverride !== null) {
          // If first child (e.g., Q1) has no record, inherit initial opening from first active child (e.g., Q2 for H1)
          const prevHasData = checkPeriodHasActivity(children[0], allSavedMap);
          if (!prevHasData) {
            firstChildOpening = childRes.openingBalanceOverride;
          }
        }
      }
    });

    if (rolledCount > 0) {
      return {
        openingBalanceOverride: firstChildOpening,
        revChecks: { direct: true, nssf: true, hef: true, other: true },
        expenses39: summed39,
        sourceMode: 'rolled_up',
        rolledUpFrom: childLabels
      };
    }
  }

  return {
    openingBalanceOverride: null,
    revChecks: createEmptyRevChecks(),
    expenses39: createEmptyExpense39Map(),
    sourceMode: 'empty',
    rolledUpFrom: []
  };
}

function checkPeriodHasActivity(periodKey, allSavedMap) {
  if (allSavedMap[periodKey]) return true;
  const rev = computeSyncedRevenueForPeriod(periodKey);
  if (rev.totalRevenue > 0) return true;
  const children = getChildExpensePeriodKeys(periodKey);
  return children.some(k => checkPeriodHasActivity(k, allSavedMap));
}

function computeFinanceExpenseReport(periodKey = getActiveExpensePeriodKey(), depth = 0, useDraftIfActive = true) {
  const allSaved = FinanceExpenseData.getAll();
  const revenue = computeSyncedRevenueForPeriod(periodKey);
  const statutory = computeStatutoryAllocations(revenue);
  const resolved = resolveExpenseInputsForPeriod(periodKey, allSaved, useDraftIfActive);

  let openingBalance = 0;
  let openingSource = 'none';
  let carriedFromLabel = '';

  if (resolved.openingBalanceOverride !== null && resolved.openingBalanceOverride !== undefined && !isNaN(Number(resolved.openingBalanceOverride))) {
    openingBalance = parseKHRInput(resolved.openingBalanceOverride);
    openingSource = 'override';
  } else if (depth < 12) {
    const prevKey = getPreviousExpensePeriodKey(periodKey);
    if (checkPeriodHasActivity(prevKey, allSaved)) {
      const prevReport = computeFinanceExpenseReport(prevKey, depth + 1, false);
      openingBalance = prevReport.closingBalance;
      openingSource = 'carry_over';
      carriedFromLabel = prevReport.labels.shortEn;
    }
  }

  let subtotal39 = 0;
  const lines39 = FINANCE_EXPENSE_39_CATEGORIES.map(cat => {
    const amount = parseKHRInput(resolved.expenses39[cat.key]);
    subtotal39 += amount;
    return { ...cat, amount };
  });

  const totalExpenditure = statutory.block60Total + statutory.treasuryTotal + subtotal39;
  const closingBalance = openingBalance + revenue.totalRevenue - totalExpenditure;
  const remaining39Budget = statutory.ceiling39Pct - subtotal39;
  const availableWithOpening39 = openingBalance + statutory.residualAfterStatutory;

  return {
    periodKey,
    labels: getExpensePeriodLabels(periodKey, false),
    labelsKhDigits: getExpensePeriodLabels(periodKey, true),
    openingBalance,
    openingSource,
    carriedFromLabel,
    revenue,
    revChecks: resolved.revChecks,
    statutory,
    lines39,
    subtotal39,
    totalExpenditure,
    closingBalance,
    remaining39Budget,
    availableWithOpening39,
    sourceMode: resolved.sourceMode,
    rolledUpFrom: resolved.rolledUpFrom
  };
}

// ============================================================================
// Initialization & Form Synchronization
// ============================================================================
function initFinanceExpenseModule() {
  if (FinanceExpenseState.initialized) return;
  FinanceExpenseState.initialized = true;

  FinanceExpenseData.getAll();
  bindFinanceExpenseListeners();
  loadCurrentPeriodDraftIntoState(true);
}

function bindFinanceExpenseListeners() {
  const monthYearEl = document.getElementById('finExpMonthYearSelect');
  const monthNumEl = document.getElementById('finExpMonthNumSelect');
  const qYearEl = document.getElementById('finExpQuarterYearSelect');
  const qNumEl = document.getElementById('finExpQuarterNumSelect');
  const semYearEl = document.getElementById('finExpSemesterYearSelect');
  const semNumEl = document.getElementById('finExpSemesterNumSelect');
  const yearEl = document.getElementById('finExpYearOnlySelect');

  if (monthYearEl) {
    monthYearEl.value = FinanceExpenseState.monthYear;
    monthYearEl.addEventListener('change', (e) => {
      FinanceExpenseState.monthYear = e.target.value;
      switchExpensePeriodReload();
    });
  }
  if (monthNumEl) {
    monthNumEl.value = FinanceExpenseState.monthNum;
    monthNumEl.addEventListener('change', (e) => {
      FinanceExpenseState.monthNum = e.target.value;
      switchExpensePeriodReload();
    });
  }
  if (qYearEl) {
    qYearEl.value = FinanceExpenseState.quarterYear;
    qYearEl.addEventListener('change', (e) => {
      FinanceExpenseState.quarterYear = e.target.value;
      switchExpensePeriodReload();
    });
  }
  if (qNumEl) {
    qNumEl.value = String(FinanceExpenseState.quarterNum);
    qNumEl.addEventListener('change', (e) => {
      FinanceExpenseState.quarterNum = parseInt(e.target.value, 10) || 1;
      switchExpensePeriodReload();
    });
  }
  if (semYearEl) {
    semYearEl.value = FinanceExpenseState.semesterYear;
    semYearEl.addEventListener('change', (e) => {
      FinanceExpenseState.semesterYear = e.target.value;
      switchExpensePeriodReload();
    });
  }
  if (semNumEl) {
    semNumEl.value = String(FinanceExpenseState.semesterNum);
    semNumEl.addEventListener('change', (e) => {
      FinanceExpenseState.semesterNum = parseInt(e.target.value, 10) || 1;
      switchExpensePeriodReload();
    });
  }
  if (yearEl) {
    yearEl.value = FinanceExpenseState.yearVal;
    yearEl.addEventListener('change', (e) => {
      FinanceExpenseState.yearVal = e.target.value;
      switchExpensePeriodReload();
    });
  }

  // Opening Balance override input
  const openingEl = document.getElementById('finExpOpeningInput');
  if (openingEl) {
    openingEl.addEventListener('focus', () => {
      const val = parseKHRInput(openingEl.value);
      openingEl.value = val === 0 ? '' : String(val);
      openingEl.select();
    });
    openingEl.addEventListener('input', () => {
      FinanceExpenseState.draftOpeningOverride = parseKHRInput(openingEl.value);
      FinanceExpenseState.hasUnsavedDraft = true;
      recalcFinanceExpenseUIOnly();
    });
    openingEl.addEventListener('blur', () => {
      const val = parseKHRInput(openingEl.value);
      openingEl.value = formatKHR(val);
      recalcFinanceExpenseUIOnly();
    });
  }

  // 9 Operational Expense currency fields
  FINANCE_EXPENSE_39_CATEGORIES.forEach(cat => {
    const el = document.getElementById(`finExpInput_${cat.key}`);
    if (!el) return;
    el.addEventListener('focus', () => {
      const val = parseKHRInput(el.value);
      el.value = val === 0 ? '' : String(val);
      el.select();
    });
    el.addEventListener('input', () => {
      FinanceExpenseState.draftExpenses39[cat.key] = parseKHRInput(el.value);
      FinanceExpenseState.hasUnsavedDraft = true;
      recalcFinanceExpenseUIOnly();
    });
    el.addEventListener('blur', () => {
      const val = parseKHRInput(el.value);
      FinanceExpenseState.draftExpenses39[cat.key] = val;
      el.value = formatKHR(val);
      recalcFinanceExpenseUIOnly();
    });
  });

  // Revenue audit checkmarks 1..4
  ['direct', 'nssf', 'hef', 'other'].forEach(k => {
    const cb = document.getElementById(`finExpRevCheck_${k}`);
    if (!cb) return;
    cb.addEventListener('change', (e) => {
      FinanceExpenseState.draftRevChecks[k] = Boolean(e.target.checked);
      const periodKey = getActiveExpensePeriodKey();
      const existing = FinanceExpenseData.getRecord(periodKey);
      if (existing) {
        existing.revChecks = { ...FinanceExpenseState.draftRevChecks };
        FinanceExpenseData.saveRecord(periodKey, existing);
      }
      renderFinanceExpenseRevenueSync(computeFinanceExpenseReport(periodKey, 0, true));
    });
  });

  // Popup Modal Period Controls
  const mType = document.getElementById('finExpModalPeriodTypeSelect');
  const mVal = document.getElementById('finExpModalPeriodValSelect');
  const mYear = document.getElementById('finExpModalYearSelect');

  if (mType) {
    mType.addEventListener('change', (e) => {
      FinanceExpenseState.periodType = e.target.value || 'quarter';
      populateExpenseModalPeriodDropdowns();
      syncToolbarSelectorsFromExpenseState();
      switchExpensePeriodReload();
    });
  }
  if (mVal) {
    mVal.addEventListener('change', (e) => {
      const pt = FinanceExpenseState.periodType;
      if (pt === 'month') FinanceExpenseState.monthNum = e.target.value;
      else if (pt === 'quarter') FinanceExpenseState.quarterNum = parseInt(e.target.value, 10) || 1;
      else if (pt === 'semester') FinanceExpenseState.semesterNum = parseInt(e.target.value, 10) || 1;
      syncToolbarSelectorsFromExpenseState();
      switchExpensePeriodReload();
    });
  }
  if (mYear) {
    mYear.addEventListener('change', (e) => {
      const y = e.target.value || '2026';
      const pt = FinanceExpenseState.periodType;
      if (pt === 'month') FinanceExpenseState.monthYear = y;
      else if (pt === 'quarter') FinanceExpenseState.quarterYear = y;
      else if (pt === 'semester') FinanceExpenseState.semesterYear = y;
      else FinanceExpenseState.yearVal = y;
      syncToolbarSelectorsFromExpenseState();
      switchExpensePeriodReload();
    });
  }

  // Click backdrop or press Escape to close 39% Entry Popup Modal
  document.addEventListener('click', (e) => {
    const expModal = document.getElementById('financeExpenseEntryModal');
    if (expModal && e.target === expModal) {
      closeFinanceExpenseEntryModal(true);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const expModal = document.getElementById('financeExpenseEntryModal');
    if (expModal && expModal.classList.contains('open')) {
      closeFinanceExpenseEntryModal(true);
    }
  });
}

function syncToolbarSelectorsFromExpenseState() {
  const mapPairs = [
    ['finExpMonthYearSelect', FinanceExpenseState.monthYear],
    ['finExpMonthNumSelect', FinanceExpenseState.monthNum],
    ['finExpQuarterYearSelect', FinanceExpenseState.quarterYear],
    ['finExpQuarterNumSelect', String(FinanceExpenseState.quarterNum)],
    ['finExpSemesterYearSelect', FinanceExpenseState.semesterYear],
    ['finExpSemesterNumSelect', String(FinanceExpenseState.semesterNum)],
    ['finExpYearOnlySelect', FinanceExpenseState.yearVal]
  ];
  mapPairs.forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  });
}

function populateExpenseModalPeriodDropdowns() {
  const mType = document.getElementById('finExpModalPeriodTypeSelect');
  const mVal = document.getElementById('finExpModalPeriodValSelect');
  const mYear = document.getElementById('finExpModalYearSelect');
  const st = FinanceExpenseState;

  if (mType) mType.value = st.periodType;

  if (mVal) {
    if (st.periodType === 'month') {
      mVal.style.display = 'inline-block';
      const monthsKh = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
      const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      mVal.innerHTML = monthsEn.map((en, i) => {
        const mm = String(i + 1).padStart(2, '0');
        return `<option value="${mm}">${mm} - ${en} (${monthsKh[i]})</option>`;
      }).join('');
      mVal.value = st.monthNum;
    } else if (st.periodType === 'quarter') {
      mVal.style.display = 'inline-block';
      mVal.innerHTML = [1, 2, 3, 4].map(q => `<option value="${q}">Q${q} - ត្រីមាសទី ${toKhmerDigits(q)}</option>`).join('');
      mVal.value = String(st.quarterNum);
    } else if (st.periodType === 'semester') {
      mVal.style.display = 'inline-block';
      mVal.innerHTML = `
        <option value="1">Semester 1 (ឆមាសទី ១ Jan–Jun)</option>
        <option value="2">Semester 2 (ឆមាសទី ២ Jul–Dec)</option>
      `;
      mVal.value = String(st.semesterNum);
    } else {
      mVal.style.display = 'none';
      mVal.innerHTML = '';
    }
  }

  if (mYear) {
    if (st.periodType === 'month') mYear.value = st.monthYear;
    else if (st.periodType === 'quarter') mYear.value = st.quarterYear;
    else if (st.periodType === 'semester') mYear.value = st.semesterYear;
    else mYear.value = st.yearVal;
  }
}

function captureExpenseModalSnapshot() {
  return {
    periodType: FinanceExpenseState.periodType,
    monthYear: FinanceExpenseState.monthYear,
    monthNum: FinanceExpenseState.monthNum,
    quarterYear: FinanceExpenseState.quarterYear,
    quarterNum: FinanceExpenseState.quarterNum,
    semesterYear: FinanceExpenseState.semesterYear,
    semesterNum: FinanceExpenseState.semesterNum,
    yearVal: FinanceExpenseState.yearVal,
    draftOpeningOverride: FinanceExpenseState.draftOpeningOverride,
    draftRevChecks: { ...FinanceExpenseState.draftRevChecks },
    draftExpenses39: { ...FinanceExpenseState.draftExpenses39 },
    hasUnsavedDraft: FinanceExpenseState.hasUnsavedDraft,
    loadedPeriodKey: FinanceExpenseState.loadedPeriodKey
  };
}

window.openFinanceExpenseEntryModal = function(focusKey = null) {
  initFinanceExpenseModule();
  loadCurrentPeriodDraftIntoState(false);

  if (!FinanceExpenseState.entryModalOpen) {
    FinanceExpenseState.modalSnapshot = captureExpenseModalSnapshot();
  }
  FinanceExpenseState.entryModalOpen = true;

  populateExpenseModalPeriodDropdowns();
  const periodKey = getActiveExpensePeriodKey();
  const report = computeFinanceExpenseReport(periodKey, 0, true);
  renderFinanceExpenseModalUI(report, true);

  const modal = document.getElementById('financeExpenseEntryModal');
  if (modal) modal.classList.add('open');

  const targetId = `finExpInput_${focusKey || 'medicine'}`;
  const focusEl = document.getElementById(targetId);
  if (focusEl) {
    setTimeout(() => focusEl.focus(), 160);
  }
};

window.openFinanceExpenseNewEntry = function() {
  openFinanceExpenseEntryModal('medicine');
};

window.closeFinanceExpenseEntryModal = function(discardChanges = true) {
  const modal = document.getElementById('financeExpenseEntryModal');
  if (modal) modal.classList.remove('open');
  FinanceExpenseState.entryModalOpen = false;

  if (discardChanges && FinanceExpenseState.modalSnapshot && (FinanceExpenseState.hasUnsavedDraft || getActiveExpensePeriodKey() !== FinanceExpenseState.modalSnapshot.loadedPeriodKey)) {
    const snap = FinanceExpenseState.modalSnapshot;
    FinanceExpenseState.periodType = snap.periodType;
    FinanceExpenseState.monthYear = snap.monthYear;
    FinanceExpenseState.monthNum = snap.monthNum;
    FinanceExpenseState.quarterYear = snap.quarterYear;
    FinanceExpenseState.quarterNum = snap.quarterNum;
    FinanceExpenseState.semesterYear = snap.semesterYear;
    FinanceExpenseState.semesterNum = snap.semesterNum;
    FinanceExpenseState.yearVal = snap.yearVal;
    FinanceExpenseState.draftOpeningOverride = snap.draftOpeningOverride;
    FinanceExpenseState.draftRevChecks = { ...snap.draftRevChecks };
    FinanceExpenseState.draftExpenses39 = { ...snap.draftExpenses39 };
    FinanceExpenseState.hasUnsavedDraft = snap.hasUnsavedDraft;
    FinanceExpenseState.loadedPeriodKey = snap.loadedPeriodKey;
    syncToolbarSelectorsFromExpenseState();
    renderFinanceExpenseView();
  }
  FinanceExpenseState.modalSnapshot = null;
};

window.saveAndCloseFinanceExpenseEntry = function() {
  FinanceExpenseState.modalSnapshot = null;
  saveFinanceExpenseRecord();
  closeFinanceExpenseEntryModal(false);
};

function loadCurrentPeriodDraftIntoState(force = false) {
  const periodKey = getActiveExpensePeriodKey();
  if (!force && FinanceExpenseState.loadedPeriodKey === periodKey) return;

  const all = FinanceExpenseData.getAll();
  const resolved = resolveExpenseInputsForPeriod(periodKey, all, false);
  FinanceExpenseState.draftOpeningOverride = resolved.openingBalanceOverride;
  FinanceExpenseState.draftRevChecks = { ...resolved.revChecks };
  FinanceExpenseState.draftExpenses39 = { ...resolved.expenses39 };
  FinanceExpenseState.loadedPeriodKey = periodKey;
  FinanceExpenseState.hasUnsavedDraft = false;
}

function switchExpensePeriodReload() {
  loadCurrentPeriodDraftIntoState(true);
  renderFinanceExpenseView();
}

window.setFinanceExpensePeriodType = function(periodType) {
  FinanceExpenseState.periodType = periodType;
  loadCurrentPeriodDraftIntoState(true);
  renderFinanceExpenseView();
};

window.jumpFinanceExpenseToQ2Sample = function() {
  FinanceExpenseState.periodType = 'quarter';
  FinanceExpenseState.quarterYear = '2026';
  FinanceExpenseState.quarterNum = 2;
  const qYearEl = document.getElementById('finExpQuarterYearSelect');
  const qNumEl = document.getElementById('finExpQuarterNumSelect');
  if (qYearEl) qYearEl.value = '2026';
  if (qNumEl) qNumEl.value = '2';
  loadCurrentPeriodDraftIntoState(true);
  renderFinanceExpenseView();
};

window.jumpFinanceExpenseToSep2026 = function() {
  FinanceExpenseState.periodType = 'month';
  FinanceExpenseState.monthYear = '2026';
  FinanceExpenseState.monthNum = '09';
  const myEl = document.getElementById('finExpMonthYearSelect');
  const mnEl = document.getElementById('finExpMonthNumSelect');
  if (myEl) myEl.value = '2026';
  if (mnEl) mnEl.value = '09';
  loadCurrentPeriodDraftIntoState(true);
  renderFinanceExpenseView();
};

window.resetOpeningBalanceToCarryOver = function() {
  FinanceExpenseState.draftOpeningOverride = null;
  FinanceExpenseState.hasUnsavedDraft = true;
  const periodKey = getActiveExpensePeriodKey();
  const existing = FinanceExpenseData.getRecord(periodKey);
  if (existing) {
    existing.openingBalanceOverride = null;
    FinanceExpenseData.saveRecord(periodKey, existing);
  }
  renderFinanceExpenseView();
  showToast('Opening balance restored to auto carry-over from previous period.', 'info');
};

window.saveFinanceExpenseRecord = function() {
  const periodKey = getActiveExpensePeriodKey();
  const report = computeFinanceExpenseReport(periodKey, 0, true);
  const record = {
    openingBalanceOverride: FinanceExpenseState.draftOpeningOverride,
    revChecks: { ...FinanceExpenseState.draftRevChecks },
    expenses39: { ...FinanceExpenseState.draftExpenses39 },
    updatedBy: typeof getFinanceActiveUserLabel === 'function' ? getFinanceActiveUserLabel() : 'Chenda Mom',
    updatedAt: new Date().toISOString()
  };
  FinanceExpenseData.saveRecord(periodKey, record);
  FinanceExpenseState.hasUnsavedDraft = false;
  FinanceExpenseState.loadedPeriodKey = periodKey;
  renderFinanceExpenseView();
  showToast(`Saved ${report.labels.en} — Closing Balance: ${formatKHR(report.closingBalance)} KHR`, 'success');
};

window.clearFinanceExpense39Inputs = function() {
  FINANCE_EXPENSE_39_CATEGORIES.forEach(c => {
    FinanceExpenseState.draftExpenses39[c.key] = 0;
  });
  FinanceExpenseState.hasUnsavedDraft = true;
  renderFinanceExpenseView();
};

window.openSyncedRevenueInReport1 = function() {
  const periodKey = getActiveExpensePeriodKey();
  const p = parseExpensePeriodKey(periodKey);
  if (typeof FinanceState !== 'undefined') {
    if (p.periodType === 'month') {
      FinanceState.reportPeriod = 'month';
      FinanceState.reportMonth = p.month;
      const mEl = document.getElementById('finReportMonthInput');
      if (mEl) mEl.value = p.month;
    } else if (p.periodType === 'quarter') {
      FinanceState.reportPeriod = 'quarter';
      FinanceState.reportQuarterYear = p.year;
      FinanceState.reportQuarter = p.quarter;
      const qyEl = document.getElementById('finReportQuarterYearSelect');
      const qEl = document.getElementById('finReportQuarterSelect');
      if (qyEl) qyEl.value = p.year;
      if (qEl) qEl.value = String(p.quarter);
    } else if (p.periodType === 'semester') {
      FinanceState.reportPeriod = 'year';
      FinanceState.reportYear = p.year;
      const yEl = document.getElementById('finReportYearSelect');
      if (yEl) yEl.value = p.year;
    } else {
      FinanceState.reportPeriod = 'year';
      FinanceState.reportYear = p.year;
      const yEl = document.getElementById('finReportYearSelect');
      if (yEl) yEl.value = p.year;
    }
  }
  if (typeof switchTab === 'function') {
    switchTab('finance-revenue');
  }
};

window.refreshFinanceExpenseFromRevenue = function() {
  if (typeof AppState !== 'undefined' && AppState.currentTab === 'finance-expenditure') {
    renderFinanceExpenseView();
  }
};

// ============================================================================
// Rendering Functions
// ============================================================================
function renderFinanceExpenseView() {
  initFinanceExpenseModule();
  loadCurrentPeriodDraftIntoState(false);

  // Sync Period Segmented Buttons & Dynamic Pickers
  document.querySelectorAll('.fin-exp-period-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-exp-period') === FinanceExpenseState.periodType);
  });
  ['month', 'quarter', 'semester', 'year'].forEach(p => {
    const wrap = document.getElementById(`finExpFilterWrap-${p}`);
    if (wrap) wrap.style.display = p === FinanceExpenseState.periodType ? 'inline-flex' : 'none';
  });

  const periodKey = getActiveExpensePeriodKey();
  const report = computeFinanceExpenseReport(periodKey, 0, true);

  populateExpenseModalPeriodDropdowns();
  renderFinanceExpenseHeaderAndKPIs(report);
  renderFinanceExpenseOpeningBar(report);
  renderFinanceExpenseRevenueSync(report);
  renderFinanceExpenseStatutoryBlock(report);
  renderFinanceExpense39Inputs(report, true);
  renderFinanceExpenseTotalsFooter(report);
  renderFinanceExpenseSignOff(report);
}

// Fast live recalculation during typing (avoids touching focused input values)
function recalcFinanceExpenseUIOnly() {
  const periodKey = getActiveExpensePeriodKey();
  const report = computeFinanceExpenseReport(periodKey, 0, true);
  renderFinanceExpenseHeaderAndKPIs(report);
  renderFinanceExpenseOpeningBadgeOnly(report);
  renderFinanceExpense39Inputs(report, false);
  renderFinanceExpenseTotalsFooter(report);
}

function renderFinanceExpenseHeaderAndKPIs(report) {
  const headingEl = document.getElementById('finExpPeriodHeading');
  if (headingEl) {
    let sourceTag = '';
    if (report.sourceMode === 'rolled_up' && report.rolledUpFrom.length) {
      sourceTag = ` <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle ms-2">Rolled up from ${report.rolledUpFrom.join(', ')}</span>`;
    } else if (FinanceExpenseState.hasUnsavedDraft) {
      sourceTag = ` <span class="badge bg-warning-subtle text-warning-emphasis border border-warning ms-2">Unsaved Changes</span>`;
    } else if (report.sourceMode === 'saved') {
      sourceTag = ` <span class="badge bg-success-subtle text-success border border-success-subtle ms-2">Saved</span>`;
    }
    headingEl.innerHTML = `${report.labelsKhDigits.kh} (${report.labels.en})${sourceTag}`;
  }

  const kpiOpenEl = document.getElementById('finExpKpiOpening');
  if (kpiOpenEl) kpiOpenEl.textContent = `${formatKHR(report.openingBalance)} ៛`;
  const kpiOpenSub = document.getElementById('finExpKpiOpeningSub');
  if (kpiOpenSub) {
    if (report.openingSource === 'carry_over') kpiOpenSub.textContent = `Auto-carried from ${report.carriedFromLabel}`;
    else if (report.openingSource === 'override') kpiOpenSub.textContent = 'Initial balance override';
    else kpiOpenSub.textContent = 'No prior closing balance';
  }

  const kpiRevEl = document.getElementById('finExpKpiRevenue');
  if (kpiRevEl) kpiRevEl.textContent = `${formatKHR(report.revenue.totalRevenue)} ៛`;
  const kpiRevSub = document.getElementById('finExpKpiRevenueSub');
  if (kpiRevSub) kpiRevSub.textContent = `Synced (${report.revenue.entryCount} Report 1 entries)`;

  const kpiStatEl = document.getElementById('finExpKpiStatutory');
  if (kpiStatEl) kpiStatEl.textContent = `${formatKHR(report.statutory.statutoryTotal)} ៛`;
  const kpiStatSub = document.getElementById('finExpKpiStatutorySub');
  if (kpiStatSub) kpiStatSub.textContent = `60%: ${formatKHR(report.statutory.block60Total)} | Tax: ${formatKHR(report.statutory.treasuryTotal)}`;

  const kpi39El = document.getElementById('finExpKpi39Spend');
  if (kpi39El) kpi39El.textContent = `${formatKHR(report.subtotal39)} ៛`;
  const kpi39Sub = document.getElementById('finExpKpi39Sub');
  if (kpi39Sub) {
    const pct = report.revenue.totalRevenue > 0 ? ((report.subtotal39 / report.revenue.totalRevenue) * 100).toFixed(1) : '0.0';
    kpi39Sub.textContent = `${pct}% of revenue (39%/40% Cap: ${formatKHR(report.statutory.ceiling39Pct)})`;
  }

  const kpiBalEl = document.getElementById('finExpKpiBalance');
  if (kpiBalEl) {
    kpiBalEl.textContent = `${formatKHR(report.closingBalance)} ៛`;
    kpiBalEl.className = `d365-kpi-value ${report.closingBalance >= 0 ? 'text-success' : 'text-danger'}`;
  }
  const kpiBalSub = document.getElementById('finExpKpiBalanceSub');
  if (kpiBalSub) kpiBalSub.textContent = `Total Expense: ${formatKHR(report.totalExpenditure)} ៛`;
}

function renderFinanceExpenseOpeningBar(report) {
  const input = document.getElementById('finExpOpeningInput');
  if (input && document.activeElement !== input) {
    input.value = formatKHR(report.openingBalance);
  }
  renderFinanceExpenseOpeningBadgeOnly(report);
}

function renderFinanceExpenseOpeningBadgeOnly(report) {
  const metaEl = document.getElementById('finExpOpeningMeta');
  const resetBtn = document.getElementById('finExpOpeningAutoBtn');
  if (metaEl) {
    if (report.openingSource === 'override') {
      metaEl.innerHTML = `<span class="badge bg-warning-subtle text-warning-emphasis border border-warning">Manual Override</span>`;
    } else if (report.openingSource === 'carry_over') {
      metaEl.innerHTML = `<span class="badge bg-info-subtle text-info-emphasis border border-info">Auto-Carried from ${report.carriedFromLabel}</span>`;
    } else {
      metaEl.innerHTML = `<span class="badge bg-light text-secondary border">Initial 0 KHR</span>`;
    }
  }
  if (resetBtn) {
    resetBtn.style.display = report.openingSource === 'override' ? 'inline-flex' : 'none';
  }
}

function applyFinanceExpenseRevenueTabUI() {
  const validTabs = ['all', 'direct', 'nssf', 'hef', 'other'];
  const activeTab = validTabs.includes(FinanceExpenseState.revenueRateTab) ? FinanceExpenseState.revenueRateTab : 'all';
  FinanceExpenseState.revenueRateTab = activeTab;

  document.querySelectorAll('.fin-exp-rev-tab').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-rev-tab') === activeTab);
  });

  validTabs.forEach(tabKey => {
    const pane = document.getElementById(`finExpRevPane_${tabKey}`);
    if (pane) pane.style.display = tabKey === activeTab ? 'block' : 'none';
  });
}

window.setFinanceExpenseRevenueTab = function(tabKey) {
  FinanceExpenseState.revenueRateTab = tabKey || 'all';
  applyFinanceExpenseRevenueTabUI();
};

function renderFinanceExpenseRevenueSync(report) {
  applyFinanceExpenseRevenueTabUI();

  const map = {
    direct: report.revenue.directAcleda,
    nssf: report.revenue.nssf,
    hef: report.revenue.hef,
    other: report.revenue.otherRevenue
  };
  Object.entries(map).forEach(([k, val]) => {
    const valEl = document.getElementById(`finExpRevVal_${k}`);
    if (valEl) valEl.textContent = formatKHR(val);
    const cb = document.getElementById(`finExpRevCheck_${k}`);
    if (cb) cb.checked = Boolean(report.revChecks[k]);
    const verifiedBadgeHtml = report.revChecks[k]
      ? '<span class="text-success fw-bold" title="Verified by accountant">✓</span>'
      : '<span class="text-muted small">Verify</span>';
    const badgeEl = document.getElementById(`finExpRevVerifiedBadge_${k}`);
    if (badgeEl) badgeEl.innerHTML = verifiedBadgeHtml;

    const formattedTotal = `${formatKHR(val)} KHR`;
    const tabTopTotal = document.getElementById(`finExpRevTabTotal_${k}`);
    if (tabTopTotal) tabTopTotal.textContent = formattedTotal;
    const tabFootTotal = document.getElementById(`finExpRevTabFooterTotal_${k}`);
    if (tabFootTotal) tabFootTotal.textContent = formattedTotal;
    const tabStatus = document.getElementById(`finExpRevTabStatus_${k}`);
    if (tabStatus) {
      tabStatus.innerHTML = report.revChecks[k]
        ? '<span class="badge bg-success-subtle text-success border border-success-subtle">✓ Verified</span>'
        : '<span class="badge bg-light text-secondary border">Unverified</span>';
    }
  });

  const s = report.statutory;
  const r = s.rates;
  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = typeof val === 'number' ? formatKHR(val) : val;
  };
  setTxt('finExpRevRate_direct_60', r.direct.r60);
  setTxt('finExpRevRate_direct_39', r.direct.r39);
  setTxt('finExpRevRate_direct_1', r.direct.r1);
  setTxt('finExpRevRate_nssf_60', r.nssf.r60);
  setTxt('finExpRevRate_nssf_40', r.nssf.r40);
  setTxt('finExpRevRate_hef_60', r.hef.r60);
  setTxt('finExpRevRate_hef_39', r.hef.r39);
  setTxt('finExpRevRate_hef_1', r.hef.r1);
  setTxt('finExpRevRate_other_75', r.other.r75);
  setTxt('finExpRevRate_other_25', r.other.r25);
  setTxt(
    'finExpRevPoolSummary',
    `60%+25%: ${formatKHR(s.block60Total)} | 39%+40%: ${formatKHR(s.ceiling39Pct)} | 1%+75%: ${formatKHR(s.treasuryTotal)}`
  );

  const totalEl = document.getElementById('finExpRevTotal');
  if (totalEl) totalEl.textContent = `${formatKHR(report.revenue.totalRevenue)} KHR`;
}

function renderFinanceExpenseStatutoryBlock(report) {
  const s = report.statutory;
  const r = s.rates;
  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = typeof val === 'number' ? formatKHR(val) : val;
  };
  setTxt('finExpStat60Total', s.block60Total);
  setTxt('finExpStat60Formula', `Direct 60% (${formatKHR(r.direct.r60)}) + NSSF 60% (${formatKHR(r.nssf.r60)}) + HEF 60% (${formatKHR(r.hef.r60)}) + Other 25% (${formatKHR(r.other.r25)})`);
  setTxt('finExpStatStaff60', s.staff60);
  setTxt('finExpStatStaff60Hint', `98% of 60% Pool (${formatKHR(s.pool60)})`);
  setTxt('finExpStatPhd2', s.phd2);
  setTxt('finExpStatPhd2Hint', `2% of 60% Pool (${formatKHR(s.pool60)})`);
  setTxt('finExpStatOther25', s.other25Share);
  setTxt('finExpStatOther25Hint', `From Category 4 Other 25% (${formatKHR(r.other.r25)})`);

  setTxt('finExpStatTreasTotal', s.treasuryTotal);
  setTxt('finExpStatTreasFormula', `Direct 1% (${formatKHR(r.direct.r1)}) + HEF 1% (${formatKHR(r.hef.r1)}) + Other 75% (${formatKHR(r.other.r75)})`);
  setTxt('finExpStatTreas1', s.treasury1);
  setTxt('finExpStatTreas1Formula', `${formatKHR(r.direct.r1)} + ${formatKHR(r.hef.r1)}`);
  setTxt('finExpStatTreas75', s.treasury75);
  setTxt('finExpStatTreas75Formula', `From Category 4 Other 75% (${formatKHR(r.other.r75)})`);
  setTxt('finExpStatCombinedTotal', `${formatKHR(s.statutoryTotal)} KHR`);
  setTxt('finExpStatCombinedHint', `60% Block (${formatKHR(s.block60Total)}) + Treasury (${formatKHR(s.treasuryTotal)})`);
}

function render39CapIndicators(report, ids) {
  const subEl = document.getElementById(ids.subtotalElId);
  if (subEl) subEl.textContent = `${formatKHR(report.subtotal39)} KHR`;

  const ceilingEl = document.getElementById(ids.ceilingElId);
  const barEl = document.getElementById(ids.barElId);
  const statusEl = document.getElementById(ids.statusElId);

  const s = report.statutory;
  const r = s.rates;
  const cap = s.ceiling39Pct;
  const utilPct = cap > 0 ? Math.min(100, (report.subtotal39 / cap) * 100) : (report.subtotal39 > 0 ? 100 : 0);

  if (ids.breakdownElId) {
    const bdEl = document.getElementById(ids.breakdownElId);
    if (bdEl) {
      bdEl.textContent = `Operational Pool = Direct 39% (${formatKHR(r.direct.r39)}) + NSSF 40% (${formatKHR(r.nssf.r40)}) + HEF 39% (${formatKHR(r.hef.r39)}) = ${formatKHR(cap)} KHR`;
    }
  }

  if (ceilingEl) {
    ceilingEl.textContent = `${ids.ceilingPrefix || '39%/40% Op. Ceiling'}: ${formatKHR(cap)} KHR`;
  }
  if (barEl) {
    barEl.style.width = `${utilPct.toFixed(1)}%`;
    if (report.subtotal39 <= cap) {
      barEl.className = 'progress-bar bg-success';
    } else if (report.closingBalance >= 0) {
      barEl.className = 'progress-bar bg-warning';
    } else {
      barEl.className = 'progress-bar bg-danger';
    }
  }
  if (statusEl) {
    if (report.revenue.totalRevenue === 0 && report.subtotal39 === 0) {
      statusEl.innerHTML = `<span class="badge bg-secondary-subtle text-secondary border">No revenue recorded for ${report.labels.shortEn} yet</span>`;
    } else if (report.remaining39Budget >= 0) {
      statusEl.innerHTML = `<span class="badge bg-success-subtle text-success border border-success-subtle">Within 39%/40% Cap • Remaining: ${formatKHR(report.remaining39Budget)} KHR</span>`;
    } else if (report.closingBalance >= 0) {
      statusEl.innerHTML = `<span class="badge bg-warning-subtle text-warning-emphasis border border-warning">+${formatKHR(Math.abs(report.remaining39Budget))} over 39%/40% ceiling (Covered by Opening Balance)</span>`;
    } else {
      statusEl.innerHTML = `<span class="badge bg-danger-subtle text-danger border border-danger">Over Budget by ${formatKHR(Math.abs(report.closingBalance))} KHR</span>`;
    }
  }
}

function renderFinanceExpense39PreviewTable(report) {
  const tbody = document.getElementById('finExp39PreviewBody');
  const periodBadge = document.getElementById('finExp39PeriodBadge');
  if (periodBadge) {
    periodBadge.innerHTML = `<span class="badge bg-light text-primary border">${report.labels.shortEn}</span>`;
  }
  if (!tbody) return;

  const editTitle = typeof t === 'function' ? t('actionEdit') : 'Edit';
  tbody.innerHTML = report.lines39.map(line => {
    const hasVal = line.amount > 0;
    const sharePct = report.subtotal39 > 0 && hasVal
      ? `${((line.amount / report.subtotal39) * 100).toFixed(1)}%`
      : '-';
    return `
      <tr class="${hasVal ? 'fin-row-active' : 'fin-row-empty'}">
        <td class="text-center fw-semibold">${line.no}</td>
        <td>
          <div class="fw-semibold text-dark" style="line-height:1.3;">${line.nameKh}</div>
          <div class="text-muted" style="font-size:11px;">${line.nameEn}</div>
        </td>
        <td class="text-end font-monospace small">${sharePct}</td>
        <td class="text-end font-monospace ${hasVal ? 'fw-bold text-dark' : ''}">${formatKHRCell(line.amount)}</td>
        <td class="text-center">
          <button type="button" class="btn btn-sm btn-outline-primary py-0 px-2" onclick="openFinanceExpenseEntryModal('${line.key}')" title="${editTitle} ${line.nameEn}">
            <span class="material-symbols-outlined" style="font-size:14px;">edit</span>
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

function renderFinanceExpenseModalUI(report, syncInputValues = false) {
  if (syncInputValues) {
    report.lines39.forEach(line => {
      const el = document.getElementById(`finExpInput_${line.key}`);
      if (el && document.activeElement !== el) {
        el.value = formatKHR(line.amount);
      }
    });
  }

  const badgeEl = document.getElementById('finExpModalStatusBadge');
  if (badgeEl) {
    if (report.sourceMode === 'saved') {
      badgeEl.innerHTML = `<span class="badge bg-warning-subtle text-warning-emphasis border border-warning">Updating (${report.labels.shortEn})</span>`;
    } else if (report.sourceMode === 'rolled_up') {
      badgeEl.innerHTML = `<span class="badge bg-info-subtle text-info-emphasis border border-info">Rolled Up (${report.labels.shortEn})</span>`;
    } else {
      badgeEl.innerHTML = `<span class="badge bg-success-subtle text-success border border-success">New Entry (${report.labels.shortEn})</span>`;
    }
  }

  render39CapIndicators(report, {
    ceilingElId: 'finExpModalCeilingDisplay',
    barElId: 'finExpModalProgressBar',
    statusElId: 'finExpModalBudgetStatus',
    subtotalElId: 'finExpModal39Subtotal',
    ceilingPrefix: '39%/40% Cap'
  });

  const mTotExp = document.getElementById('finExpModalTotalExpense');
  if (mTotExp) mTotExp.textContent = `${formatKHR(report.totalExpenditure)} KHR`;

  const mBal = document.getElementById('finExpModalClosingBalance');
  if (mBal) {
    mBal.textContent = `${formatKHR(report.closingBalance)} KHR`;
    mBal.className = `fin-exp-balance-amount ${report.closingBalance >= 0 ? 'text-success' : 'text-danger'}`;
  }

  const mHint = document.getElementById('finExpModalFormulaHint');
  if (mHint) {
    mHint.textContent = `Opening (${formatKHR(report.openingBalance)}) + Revenue (${formatKHR(report.revenue.totalRevenue)}) − Expense (${formatKHR(report.totalExpenditure)}) = ${formatKHR(report.closingBalance)} KHR`;
  }
}

function renderFinanceExpense39Inputs(report, syncInputValues = false) {
  renderFinanceExpense39PreviewTable(report);
  render39CapIndicators(report, {
    breakdownElId: 'finExp39CeilingBreakdown',
    ceilingElId: 'finExp39CeilingDisplay',
    barElId: 'finExp39ProgressBar',
    statusElId: 'finExp39BudgetStatus',
    subtotalElId: 'finExp39Subtotal',
    ceilingPrefix: '39%/40% Op. Ceiling'
  });
  renderFinanceExpenseModalUI(report, syncInputValues);
}

function renderFinanceExpenseTotalsFooter(report) {
  const totExpEl = document.getElementById('finExpFooterTotalExpense');
  if (totExpEl) totExpEl.textContent = `${formatKHR(report.totalExpenditure)} KHR`;

  const balEl = document.getElementById('finExpFooterClosingBalance');
  if (balEl) {
    balEl.textContent = `${formatKHR(report.closingBalance)} KHR`;
    balEl.className = `fin-exp-balance-amount ${report.closingBalance >= 0 ? 'text-success' : 'text-danger'}`;
  }

  const formulaHintEl = document.getElementById('finExpFooterFormulaHint');
  if (formulaHintEl) {
    formulaHintEl.textContent = `Opening (${formatKHR(report.openingBalance)}) + Revenue (${formatKHR(report.revenue.totalRevenue)}) − Expense (${formatKHR(report.totalExpenditure)}) = ${formatKHR(report.closingBalance)} KHR`;
  }
}

// ============================================================================
// Approval & Sign-Off Metadata (Reuses FinanceData Approvals keyed `expense:<periodKey>`)
// ============================================================================
function getCurrentExpenseApprovalRecord(periodKey = getActiveExpensePeriodKey()) {
  const approvalKey = `expense:${periodKey}`;
  const approvals = (typeof FinanceData !== 'undefined') ? FinanceData.getApprovals() : {};
  if (!approvals[approvalKey]) {
    return {
      preparedBy: typeof getFinanceActiveUserLabel === 'function' ? getFinanceActiveUserLabel() : 'Chenda Mom',
      reportDateIso: typeof getFinanceTodayISO === 'function' ? getFinanceTodayISO() : '2026-07-05',
      verifiedStatus: 'pending',
      verifiedBy: '',
      verifiedAt: '',
      approvedStatus: 'pending',
      approvedBy: '',
      approvedAt: ''
    };
  }
  return approvals[approvalKey];
}

function renderFinanceExpenseSignOff(report) {
  const rec = getCurrentExpenseApprovalRecord(report.periodKey);
  const meta = typeof deriveFinanceDateMeta === 'function'
    ? deriveFinanceDateMeta(rec.reportDateIso || getFinanceTodayISO())
    : { day: '05', month: '07', year: '2026', ddmmyyyy: '05/07/2026' };

  const locEl = document.getElementById('finExpSignLocationDate');
  if (locEl) {
    locEl.textContent = `សៀមរាប, ថ្ងៃទី ${toKhmerDigits(meta.day)} ខែ ${toKhmerDigits(meta.month)} ឆ្នាំ ${toKhmerDigits(meta.year)} (${meta.ddmmyyyy})`;
  }

  const prepEl = document.getElementById('finExpSignPreparedBy');
  if (prepEl) {
    prepEl.textContent = typeof getFinanceActiveUserLabel === 'function' ? getFinanceActiveUserLabel() : rec.preparedBy;
  }

  const verBadge = document.getElementById('finExpSignVerifiedStatus');
  const verMeta = document.getElementById('finExpSignVerifiedMeta');
  const verBtn = document.getElementById('finExpBtnVerify');
  const isVerified = rec.verifiedStatus === 'verified';
  if (verBadge) {
    verBadge.className = `badge ${isVerified ? 'bg-success' : 'bg-warning text-dark'}`;
    verBadge.textContent = isVerified ? t('financeStatusVerified') : t('financeStatusPending');
  }
  if (verMeta) {
    verMeta.textContent = isVerified ? `${rec.verifiedBy} (${rec.verifiedAt})` : 'Awaiting Chief Accountant verification';
  }

  const appBadge = document.getElementById('finExpSignApprovedStatus');
  const appMeta = document.getElementById('finExpSignApprovedMeta');
  const appBtn = document.getElementById('finExpBtnApprove');
  const isApproved = rec.approvedStatus === 'approved';
  if (appBadge) {
    appBadge.className = `badge ${isApproved ? 'bg-success' : 'bg-secondary-subtle text-secondary border'}`;
    appBadge.textContent = isApproved ? t('financeStatusApproved') : t('financeStatusPending');
  }
  if (appMeta) {
    appMeta.textContent = isApproved ? `${rec.approvedBy} (${rec.approvedAt})` : 'Awaiting Hospital Director sign-off';
  }

  const role = typeof AppState !== 'undefined' ? AppState.role : 'admin';
  const canVerify = role === 'management' || role === 'admin';
  const canApprove = role === 'admin';

  if (verBtn) {
    verBtn.style.display = canVerify ? 'inline-flex' : 'none';
    verBtn.textContent = isVerified ? t('financeBtnUnverify') : t('financeBtnVerify');
    verBtn.className = `btn btn-sm ${isVerified ? 'btn-outline-secondary' : 'btn-outline-primary'}`;
  }
  if (appBtn) {
    appBtn.style.display = canApprove ? 'inline-flex' : 'none';
    appBtn.textContent = isApproved ? t('financeBtnUnapprove') : t('financeBtnApprove');
    appBtn.className = `btn btn-sm ${isApproved ? 'btn-outline-secondary' : 'btn-success'}`;
  }
}

window.toggleFinanceExpenseVerify = function() {
  const role = typeof AppState !== 'undefined' ? AppState.role : 'admin';
  if (role !== 'management' && role !== 'admin') {
    showToast('Switch role to Management or Administrator to verify financial reports.', 'warning');
    return;
  }
  const periodKey = getActiveExpensePeriodKey();
  const approvalKey = `expense:${periodKey}`;
  const approvals = FinanceData.getApprovals();
  const rec = getCurrentExpenseApprovalRecord(periodKey);

  if (rec.verifiedStatus === 'verified') {
    rec.verifiedStatus = 'pending';
    rec.verifiedBy = '';
    rec.verifiedAt = '';
  } else {
    rec.verifiedStatus = 'verified';
    rec.verifiedBy = role === 'admin' ? 'Sokha Chan (Chief Accountant / Admin)' : 'Vireak Vong (Chief Accountant)';
    rec.verifiedAt = new Date().toLocaleDateString('en-GB');
    rec.preparedBy = getFinanceActiveUserLabel();
  }
  approvals[approvalKey] = rec;
  FinanceData.saveApprovals(approvals);
  renderFinanceExpenseView();
  showToast(rec.verifiedStatus === 'verified' ? 'Income & Expenditure report verified!' : 'Verification removed.', 'success');
};

window.toggleFinanceExpenseApprove = function() {
  const role = typeof AppState !== 'undefined' ? AppState.role : 'admin';
  if (role !== 'admin') {
    showToast('Switch role to Administrator to perform Hospital Director approval.', 'warning');
    return;
  }
  const periodKey = getActiveExpensePeriodKey();
  const approvalKey = `expense:${periodKey}`;
  const approvals = FinanceData.getApprovals();
  const rec = getCurrentExpenseApprovalRecord(periodKey);

  if (rec.approvedStatus === 'approved') {
    rec.approvedStatus = 'pending';
    rec.approvedBy = '';
    rec.approvedAt = '';
  } else {
    rec.approvedStatus = 'approved';
    rec.approvedBy = 'Sokha Chan (Hospital Director)';
    rec.approvedAt = new Date().toLocaleDateString('en-GB');
    rec.preparedBy = getFinanceActiveUserLabel();
  }
  approvals[approvalKey] = rec;
  FinanceData.saveApprovals(approvals);
  renderFinanceExpenseView();
  showToast(rec.approvedStatus === 'approved' ? 'Income & Expenditure report officially approved!' : 'Approval removed.', 'success');
};

// ============================================================================
// CSV Export & Official A4 Combined Income & Expenditure Print Preview
// ============================================================================
window.exportFinanceExpenseToCSV = function() {
  const periodKey = getActiveExpensePeriodKey();
  const r = computeFinanceExpenseReport(periodKey, 0, true);
  const s = r.statutory;

  let csv = '\uFEFF';
  csv += `"Siem Reap Provincial Referral Hospital - ${r.labels.en} Income & Expenditure Report"\n`;
  csv += 'No.,Description (Khmer),Description (English),Revenue (KHR),Expenditure (KHR),Balance (KHR)\n';

  const row = (no, kh, en, rev, exp, bal) => [
    `"${no}"`,
    `"${kh}"`,
    `"${en}"`,
    rev === '' ? '' : rev,
    exp === '' ? '' : exp,
    bal === '' ? '' : bal
  ].join(',') + '\n';

  csv += row('', 'សមតុល្យដើមគ្រា', 'Opening Balance', '', '', r.openingBalance);
  csv += row('1', 'ចំណូលពីសេវាបង់ផ្ទាល់', `Direct Patient + ACLEDA (60%: ${s.rates.direct.r60} | 39%: ${s.rates.direct.r39} | 1%: ${s.rates.direct.r1})`, r.revenue.directAcleda, '', '');
  csv += row('2', 'ចំណូលរំពឹងទុកពី បសស', `Expected NSSF (60%: ${s.rates.nssf.r60} | 40%: ${s.rates.nssf.r40})`, r.revenue.nssf, '', '');
  csv += row('3', 'ចំណូលរំពឹងទុកពី មូលនិធិសមធម៌', `Expected HEF (60%: ${s.rates.hef.r60} | 39%: ${s.rates.hef.r39} | 1%: ${s.rates.hef.r1})`, r.revenue.hef, '', '');
  csv += row('4', 'ចំណូលផ្សេងៗ', `Other Revenue (75%: ${s.rates.other.r75} | 25%: ${s.rates.other.r25})`, r.revenue.otherRevenue, '', '');
  csv += row('', 'សរុបចំណូល', 'Total Revenue', r.revenue.totalRevenue, '', '');
  csv += row('', 'ការចំណាយខ្ទង់ ៦០%', '60% Allocation Block', '', s.block60Total, '');
  csv += row('', '៦០% សម្រាប់ឧបត្ថម្ភបុគ្គលិក', '60% Staff Incentive (98% of 60% Pool)', '', s.staff60, '');
  csv += row('', '២% សម្រាប់មន្ទីរសុខាភិបាល', '2% Provincial Health Dept (2% of 60% Pool)', '', s.phd2, '');
  csv += row('', '25% ពីចំណូលផ្សេងៗ', '25% of Other Revenue', '', s.other25Share, '');
  csv += row('', 'ការបង់ចូលថវិកាជាតិ', 'National Treasury Contribution', '', s.treasuryTotal, '');
  csv += row('1', '១% សម្រាប់បង់ចូលថវិកាជាតិ', '1% National Treasury (Direct 1% + HEF 1%)', '', s.treasury1, '');
  csv += row('2', '៧៥% សម្រាប់បង់ចូលថវិកាជាតិ', '75% National Treasury (Other Rev 75%)', '', s.treasury75, '');
  csv += row('', '៣៩% សម្រាប់ជំនួយបង្កើនគុណភាពសេវា', '39% Service Quality Improvement', '', r.subtotal39, '');
  r.lines39.forEach(line => {
    csv += row(line.no, line.nameKh, line.nameEn, '', line.amount, '');
  });
  csv += row('', 'សរុបចំណាយ', 'Total Expenditure', '', r.totalExpenditure, '');
  csv += row('', 'សមតុល្យ', 'Closing Balance', '', '', r.closingBalance);

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SRPH_Income_Expenditure_${periodKey.replace(':', '_')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Exported ${r.labels.en} Income & Expenditure CSV!`, 'success');
};

function buildCombinedRevenueAnnexHtml(periodKey) {
  const p = parseExpensePeriodKey(periodKey);
  const allEntries = (typeof FinanceData !== 'undefined') ? FinanceData.getEntries() : [];
  const matching = (typeof filterFinanceEntriesByPeriod === 'function')
    ? filterFinanceEntriesByPeriod(allEntries, p.periodType, {
        month: p.month,
        quarter: p.quarter,
        semester: p.semester,
        year: p.year
      })
    : [];

  const byService = new Map();
  (typeof FINANCE_SERVICES !== 'undefined' ? FINANCE_SERVICES : []).forEach(svc => {
    byService.set(svc.no, { ...svc, nssf: 0, hef: 0, directCash: 0, acleda: 0, exempted: 0, total1to5: 0 });
  });
  const totals = { nssf: 0, hef: 0, directCash: 0, acleda: 0, exempted: 0, total1to5: 0 };
  matching.forEach(e => {
    const b = byService.get(Number(e.serviceNo));
    if (!b) return;
    const f1 = parseKHRInput(e.nssf);
    const f2 = parseKHRInput(e.hef);
    const f3 = parseKHRInput(e.directCash);
    const f4 = parseKHRInput(e.acleda);
    const f5 = parseKHRInput(e.exempted);
    b.nssf += f1; b.hef += f2; b.directCash += f3; b.acleda += f4; b.exempted += f5;
    b.total1to5 += f1 + f2 + f3 + f4 + f5;
    totals.nssf += f1; totals.hef += f2; totals.directCash += f3; totals.acleda += f4; totals.exempted += f5;
    totals.total1to5 += f1 + f2 + f3 + f4 + f5;
  });

  const rowsHtml = Array.from(byService.values()).map(r => `
    <tr>
      <td class="a4-col-no">${r.no}</td>
      <td class="a4-col-svc">${r.nameKh}</td>
      <td class="a4-col-num">${formatKHRCell(r.nssf)}</td>
      <td class="a4-col-num">${formatKHRCell(r.hef)}</td>
      <td class="a4-col-num">${formatKHRCell(r.directCash)}</td>
      <td class="a4-col-num">${formatKHRCell(r.acleda)}</td>
      <td class="a4-col-num">${formatKHRCell(r.exempted)}</td>
      <td class="a4-col-total">${formatKHRCell(r.total1to5)}</td>
    </tr>
  `).join('');

  const labels = getExpensePeriodLabels(periodKey, true);
  return `
    <div class="a4-sheet-paper fin-exp-a4-page-break">
      <div class="a4-header-kingdom">
        <div class="a4-kh-bold">ព្រះរាជាណាចក្រកម្ពុជា</div>
        <div class="a4-kh-sub">ជាតិ &nbsp;&nbsp; សាសនា &nbsp;&nbsp; ព្រះមហាក្សត្រ</div>
      </div>
      <div class="a4-header-org">
        <div class="a4-org-left">
          <div class="a4-emblem">
            <span class="material-symbols-outlined" style="font-size:32px; color:#1e293b;">account_balance</span>
          </div>
          <div>
            <div class="a4-kh-bold-sm">មន្ទីរសុខាភិបាលនៃរដ្ឋបាលខេត្តសៀមរាប</div>
            <div class="a4-kh-bold-sm">មន្ទីរពេទ្យបង្អែកខេត្តសៀមរាប</div>
          </div>
        </div>
        <div class="a4-report-title-center">
          <div class="a4-report-main-title">របាយការណ៍ ចំណូលថវិកាហិរញ្ញប្បទាន (ឧបសម្ព័ន្ធ ៣៦ ផ្នែក)</div>
          <div class="a4-report-period">${labels.kh}</div>
        </div>
        <div class="a4-org-right"></div>
      </div>
      <table class="a4-revenue-table">
        <thead>
          <tr>
            <th style="width:32px;">ល.រ</th>
            <th style="min-width:170px;">ប្រភេទសេវា</th>
            <th>ចំណូលរំពឹងទុក<br>ពី ប.ស.ស</th>
            <th>ចំណូលរំពឹងទុក<br>ពី ម.និធិសមធម៌</th>
            <th>ចំណូលពីអ្នកជំងឺផ្ទាល់</th>
            <th>ចំណូលពីជំងឺបង់<br>ផ្ទាល់តាមអេស៊ីលីដា</th>
            <th>ចំណូលពីអ្នកជំងឺ<br>លើកលែង</th>
            <th class="a4-col-total-th">ចំណូលសរុប</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
        <tfoot>
          <tr class="a4-total-row">
            <td colspan="2" style="text-align:right; font-weight:700; padding-right:10px;">Total</td>
            <td class="a4-col-num">${formatKHR(totals.nssf)}</td>
            <td class="a4-col-num">${formatKHR(totals.hef)}</td>
            <td class="a4-col-num">${formatKHR(totals.directCash)}</td>
            <td class="a4-col-num">${formatKHR(totals.acleda)}</td>
            <td class="a4-col-num">${formatKHR(totals.exempted)}</td>
            <td class="a4-col-total">${formatKHR(totals.total1to5)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  `;
}

window.toggleExpenseA4Annex = function(checked) {
  FinanceExpenseState.includeRevenueAnnexInPrint = Boolean(checked);
  openFinanceExpenseA4Preview();
};

window.openFinanceExpenseA4Preview = function() {
  const modal = document.getElementById('financeA4Modal');
  const sheet = document.getElementById('financeA4SheetContent');
  if (!modal || !sheet) return;

  window.FinanceA4PreviewContext = 'expenditure';
  const periodKey = getActiveExpensePeriodKey();
  const r = computeFinanceExpenseReport(periodKey, 0, true);
  const s = r.statutory;
  const approval = getCurrentExpenseApprovalRecord(periodKey);
  const signDateMeta = deriveFinanceDateMeta(getFinanceTodayISO());

  const verifiedStamp = approval.verifiedStatus === 'verified'
    ? `<div class="a4-stamp a4-stamp-verified">✓ បានពិនិត្យត្រឹមត្រូវ<br><small>${approval.verifiedBy} (${approval.verifiedAt})</small></div>`
    : `<div class="a4-sig-space"></div>`;

  const approvedStamp = approval.approvedStatus === 'approved'
    ? `<div class="a4-stamp a4-stamp-approved">✓ បានឃើញ និង ឯកភាព<br><small>${approval.approvedBy} (${approval.approvedAt})</small></div>`
    : `<div class="a4-sig-space"></div>`;

  const rows39Html = r.lines39.map(line => `
    <tr>
      <td class="a4-col-no">${line.no}</td>
      <td class="a4-col-desc fin-exp-indent">${line.nameKh}</td>
      <td class="a4-col-num"></td>
      <td class="a4-col-num">${formatKHRCell(line.amount)}</td>
      <td class="a4-col-num"></td>
    </tr>
  `).join('');

  const annexToggleBar = `
    <div class="d-print-none d-flex align-items-center justify-content-between mb-2 px-2 py-1 bg-white border rounded" style="max-width:900px; margin:0 auto 10px auto;">
      <span class="small fw-semibold text-secondary">Combined Income &amp; Expenditure Official A4 Sheet (${r.labels.en})</span>
      <label class="form-check form-switch mb-0 small d-flex align-items-center gap-2">
        <input class="form-check-input" type="checkbox" ${FinanceExpenseState.includeRevenueAnnexInPrint ? 'checked' : ''} onchange="toggleExpenseA4Annex(this.checked)">
        <span class="fw-semibold">Include 36-Service Revenue Breakdown (Page 2)</span>
      </label>
    </div>
  `;

  sheet.innerHTML = `
    ${annexToggleBar}
    <div class="a4-sheet-paper" id="financeA4PrintablePaper">
      <div class="a4-header-kingdom">
        <div class="a4-kh-bold">ព្រះរាជាណាចក្រកម្ពុជា</div>
        <div class="a4-kh-sub">ជាតិ &nbsp;&nbsp; សាសនា &nbsp;&nbsp; ព្រះមហាក្សត្រ</div>
      </div>

      <div class="a4-header-org">
        <div class="a4-org-left">
          <div class="a4-emblem">
            <span class="material-symbols-outlined" style="font-size:32px; color:#1e293b;">account_balance</span>
          </div>
          <div>
            <div class="a4-kh-bold-sm">មន្ទីរសុខាភិបាលនៃរដ្ឋបាលខេត្តសៀមរាប</div>
            <div class="a4-kh-bold-sm">មន្ទីរពេទ្យបង្អែកខេត្តសៀមរាប</div>
          </div>
        </div>
        <div class="a4-report-title-center">
          <div class="a4-report-main-title">របាយការណ៍ចំណូល-ចំណាយ ហិរញ្ញប្បទាន</div>
          <div class="a4-report-period">${r.labelsKhDigits.kh}</div>
        </div>
        <div class="a4-org-right"></div>
      </div>

      <table class="a4-revenue-table a4-expense-table">
        <thead>
          <tr>
            <th style="width:36px;">ល.រ</th>
            <th style="min-width:250px;">បរិយាយ</th>
            <th style="width:130px;">ចំណូល</th>
            <th style="width:130px;">ចំណាយ</th>
            <th style="width:130px;">សមតុល្យ</th>
          </tr>
        </thead>
        <tbody>
          <tr class="a4-exp-opening-row">
            <td class="a4-col-no"></td>
            <td class="a4-col-desc fw-bold">សមតុល្យដើមគ្រា</td>
            <td class="a4-col-num"></td>
            <td class="a4-col-num"></td>
            <td class="a4-col-num fw-bold">${formatKHR(r.openingBalance)}</td>
          </tr>
          <tr>
            <td class="a4-col-no">1</td>
            <td class="a4-col-desc">
              <div>ចំណូលពីសេវាបង់ផ្ទាល់</div>
              <div class="a4-rate-sub">៦០%: ${formatKHR(s.rates.direct.r60)} | ៣៩%: ${formatKHR(s.rates.direct.r39)} | ១%: ${formatKHR(s.rates.direct.r1)}</div>
            </td>
            <td class="a4-col-num">${formatKHRCell(r.revenue.directAcleda)}</td>
            <td class="a4-col-num"></td>
            <td class="a4-col-num"></td>
          </tr>
          <tr>
            <td class="a4-col-no">2</td>
            <td class="a4-col-desc">
              <div>ចំណូលរំពឹងទុកពី បសស</div>
              <div class="a4-rate-sub">៦០%: ${formatKHR(s.rates.nssf.r60)} | ៤០%: ${formatKHR(s.rates.nssf.r40)}</div>
            </td>
            <td class="a4-col-num">${formatKHRCell(r.revenue.nssf)}</td>
            <td class="a4-col-num"></td>
            <td class="a4-col-num"></td>
          </tr>
          <tr>
            <td class="a4-col-no">3</td>
            <td class="a4-col-desc">
              <div>ចំណូលរំពឹងទុកពី មូលនិធិសមធម៌</div>
              <div class="a4-rate-sub">៦០%: ${formatKHR(s.rates.hef.r60)} | ៣៩%: ${formatKHR(s.rates.hef.r39)} | ១%: ${formatKHR(s.rates.hef.r1)}</div>
            </td>
            <td class="a4-col-num">${formatKHRCell(r.revenue.hef)}</td>
            <td class="a4-col-num"></td>
            <td class="a4-col-num"></td>
          </tr>
          <tr>
            <td class="a4-col-no">4</td>
            <td class="a4-col-desc">
              <div>ចំណូលផ្សេងៗ</div>
              <div class="a4-rate-sub">៧៥%: ${formatKHR(s.rates.other.r75)} | ២៥%: ${formatKHR(s.rates.other.r25)}</div>
            </td>
            <td class="a4-col-num">${formatKHRCell(r.revenue.otherRevenue)}</td>
            <td class="a4-col-num"></td>
            <td class="a4-col-num"></td>
          </tr>
          <tr class="a4-exp-rev-total-row">
            <td class="a4-col-no"></td>
            <td class="a4-col-desc text-center fw-bold">សរុបចំណូល</td>
            <td class="a4-col-num fw-bold">${formatKHR(r.revenue.totalRevenue)}</td>
            <td class="a4-col-num"></td>
            <td class="a4-col-num"></td>
          </tr>

          <!-- 60% Allocation Block -->
          <tr class="a4-exp-group-row">
            <td class="a4-col-no"></td>
            <td class="a4-col-desc fw-bold">ការចំណាយខ្ទង់ ៦០%</td>
            <td class="a4-col-num"></td>
            <td class="a4-col-num a4-exp-highlight-cell">${formatKHR(s.block60Total)}</td>
            <td class="a4-col-num"></td>
          </tr>
          <tr>
            <td class="a4-col-no"></td>
            <td class="a4-col-desc fin-exp-indent">៦០% សម្រាប់ឧបត្ថម្ភបុគ្គលិក</td>
            <td class="a4-col-num"></td>
            <td class="a4-col-num">${formatKHRCell(s.staff60)}</td>
            <td class="a4-col-num"></td>
          </tr>
          <tr>
            <td class="a4-col-no"></td>
            <td class="a4-col-desc fin-exp-indent">២% សម្រាប់មន្ទីរសុខាភិបាល</td>
            <td class="a4-col-num"></td>
            <td class="a4-col-num">${formatKHRCell(s.phd2)}</td>
            <td class="a4-col-num"></td>
          </tr>
          <tr>
            <td class="a4-col-no"></td>
            <td class="a4-col-desc fin-exp-indent">25% ពីចំណូលផ្សេងៗ</td>
            <td class="a4-col-num"></td>
            <td class="a4-col-num">${formatKHRCell(s.other25Share)}</td>
            <td class="a4-col-num"></td>
          </tr>

          <!-- National Treasury Block -->
          <tr class="a4-exp-group-row">
            <td class="a4-col-no"></td>
            <td class="a4-col-desc fw-bold">ការបង់ចូលថវិកាជាតិ</td>
            <td class="a4-col-num"></td>
            <td class="a4-col-num a4-exp-highlight-cell">${formatKHR(s.treasuryTotal)}</td>
            <td class="a4-col-num"></td>
          </tr>
          <tr>
            <td class="a4-col-no">1</td>
            <td class="a4-col-desc fin-exp-indent">១% សម្រាប់បង់ចូលថវិកាជាតិ</td>
            <td class="a4-col-num"></td>
            <td class="a4-col-num">${formatKHRCell(s.treasury1)}</td>
            <td class="a4-col-num"></td>
          </tr>
          <tr>
            <td class="a4-col-no">2</td>
            <td class="a4-col-desc fin-exp-indent">៧៥% សម្រាប់បង់ចូលថវិកាជាតិ</td>
            <td class="a4-col-num"></td>
            <td class="a4-col-num">${formatKHRCell(s.treasury75)}</td>
            <td class="a4-col-num"></td>
          </tr>

          <!-- 39% Operational Spending Block -->
          <tr class="a4-exp-group-row">
            <td class="a4-col-no"></td>
            <td class="a4-col-desc fw-bold">៣៩% សម្រាប់ជំនួយបង្កើនគុណភាពសេវា</td>
            <td class="a4-col-num"></td>
            <td class="a4-col-num a4-exp-highlight-cell">${formatKHR(r.subtotal39)}</td>
            <td class="a4-col-num"></td>
          </tr>
          ${rows39Html}

          <!-- Totals & Closing Balance -->
          <tr class="a4-exp-grand-row">
            <td class="a4-col-no"></td>
            <td class="a4-col-desc text-center fw-bold">សរុបចំណាយ</td>
            <td class="a4-col-num"></td>
            <td class="a4-col-num a4-exp-highlight-cell fw-bold">${formatKHR(r.totalExpenditure)}</td>
            <td class="a4-col-num"></td>
          </tr>
          <tr class="a4-total-row">
            <td colspan="4" style="text-align:center; font-weight:800;">សមតុល្យ</td>
            <td class="a4-col-total">${formatKHR(r.closingBalance)}</td>
          </tr>
        </tbody>
      </table>

      <div class="a4-auto-note">
        * កំណត់សម្គាល់ស្វ័យប្រវត្តិ៖ សមតុល្យចុងគ្រា = សមតុល្យដើមគ្រា (${formatKHR(r.openingBalance)}) + ចំណូល (${formatKHR(r.revenue.totalRevenue)}) − ចំណាយ (${formatKHR(r.totalExpenditure)}) = ${formatKHR(r.closingBalance)} រៀល
      </div>

      <div class="a4-signoff-grid">
        <div class="a4-sign-col">
          <div class="a4-sign-phrase">បានឃើញ និង ឯកភាព</div>
          <div class="a4-sign-role">ប្រធានមន្ទីរពេទ្យបង្អែកខេត្តសៀមរាប</div>
          ${approvedStamp}
        </div>
        <div class="a4-sign-col">
          <div class="a4-sign-phrase">បានពិនិត្យត្រឹមត្រូវ</div>
          <div class="a4-sign-role">ប្រធានគណនេយ្យ</div>
          ${verifiedStamp}
        </div>
        <div class="a4-sign-col">
          <div class="a4-sign-phrase">សៀមរាបថ្ងៃទី ${toKhmerDigits(signDateMeta.day)} &nbsp; ខែ ${toKhmerDigits(signDateMeta.month)} &nbsp; ឆ្នាំ ${toKhmerDigits(signDateMeta.year)}</div>
          <div class="a4-sign-role">អ្នកធ្វើរបាយការណ៍</div>
          <div class="a4-preparer-name">${getFinanceActiveUserLabel()}</div>
        </div>
      </div>
    </div>
    ${FinanceExpenseState.includeRevenueAnnexInPrint ? buildCombinedRevenueAnnexHtml(periodKey) : ''}
  `;

  modal.classList.add('open');
};

window.printFinanceExpenseA4 = function() {
  const modal = document.getElementById('financeA4Modal');
  if (!modal || !modal.classList.contains('open') || window.FinanceA4PreviewContext !== 'expenditure') {
    openFinanceExpenseA4Preview();
  }
  document.body.classList.add('printing-finance-a4');
  setTimeout(() => {
    window.print();
    setTimeout(() => {
      document.body.classList.remove('printing-finance-a4');
    }, 300);
  }, 150);
};

// Context-aware Modal Footer Dispatchers (so Export & Print inside #financeA4Modal work for BOTH tabs)
window.exportActiveFinanceA4CSV = function() {
  if (window.FinanceA4PreviewContext === 'expenditure') {
    exportFinanceExpenseToCSV();
  } else if (typeof exportFinanceToCSV === 'function') {
    exportFinanceToCSV();
  }
};

window.printActiveFinanceA4 = function() {
  if (window.FinanceA4PreviewContext === 'expenditure') {
    printFinanceExpenseA4();
  } else if (typeof printFinanceA4 === 'function') {
    printFinanceA4();
  }
};
