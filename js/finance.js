// ============================================================================
// Finance & Hospital User-Fee Revenue Module (របាយការណ៍ ចំណូលថវិកាហិរញ្ញប្បទាន)
// Siem Reap Provincial Referral Hospital - Digitized Revenue Entry & Rollup
// ============================================================================

const FINANCE_STORAGE_KEYS = {
  ENTRIES: 'procureflow_finance_entries_v1',
  APPROVALS: 'procureflow_finance_approvals_v1',
  Q2_SEED_FLAG: 'procureflow_finance_q2_seeded_v1',
  EXPENSES: 'procureflow_finance_expenses_v1'
};

// Exact 36 Hospital Units / Services from Official Hospital User-Fee Report
const FINANCE_SERVICES = [
  { no: 1,  code: '01', nameKh: 'អគារ សង្គ្រោះដំបូង', nameEn: 'First Aid / Emergency Building' },
  { no: 2,  code: '02', nameKh: 'អគារ វះកាត់ ក ( វះកាត់ឆ្អឹង )', nameEn: 'Surgery A (Orthopedic Surgery)' },
  { no: 3,  code: '03', nameKh: 'អគារ វះកាត់ ខ ( អូអេអិល )', nameEn: 'Surgery B (ORL / ENT)' },
  { no: 4,  code: '04', nameKh: 'អគារ វះកាត់ គ ( វះកាត់ពោះ )', nameEn: 'Surgery C (Abdominal Surgery)' },
  { no: 5,  code: '05', nameKh: 'អគារ វះកាត់ ឃ ( ប្រព័ន្ធប្រសាទ )', nameEn: 'Surgery D (Neurosurgery)' },
  { no: 6,  code: '06', nameKh: 'អគារ វះកាត់ ង (វះកាត់តម្រងនោម)', nameEn: 'Surgery E (Urology / Kidney)' },
  { no: 7,  code: '07', nameKh: 'អគារ ប្រពោធនកម្ម វះកាត់', nameEn: 'Surgical ICU Building' },
  { no: 8,  code: '08', nameKh: 'អគារ ប្រពោធនកម្ម ជំងឺទូទៅ', nameEn: 'Medical ICU Building' },
  { no: 9,  code: '09', nameKh: 'អគារ ជំងឺទូទៅ ក', nameEn: 'General Medicine Building A' },
  { no: 10, code: '10', nameKh: 'អគារ ជំងឺទូទៅ ខ', nameEn: 'General Medicine Building B' },
  { no: 11, code: '11', nameKh: 'អគារ ជំងឺទូទៅ គ', nameEn: 'General Medicine Building C' },
  { no: 12, code: '12', nameKh: 'អគារ ជំងឺបេះដូង', nameEn: 'Cardiology Building' },
  { no: 13, code: '13', nameKh: 'ផ្នែក ទារក-កុមារ', nameEn: 'Neonatology & Pediatrics Unit' },
  { no: 14, code: '14', nameKh: 'អគារ ចក្ខុរោគ ផ្នែកសំរាក', nameEn: 'Ophthalmology Inpatient Building' },
  { no: 15, code: '15', nameKh: 'អគារ សម្ភព', nameEn: 'Maternity Building' },
  { no: 16, code: '16', nameKh: 'អគារ សម្ភព - រោគស្ត្រី', nameEn: 'Maternity & Gynecology Building' },
  { no: 17, code: '17', nameKh: 'អគារ សល្យាគារ', nameEn: 'Operating Theater Block' },
  { no: 18, code: '18', nameKh: 'អគារ លាងឈាម', nameEn: 'Hemodialysis Building' },
  { no: 19, code: '19', nameKh: 'អគារ ពិសោធន៍', nameEn: 'Laboratory Building' },
  { no: 20, code: '20', nameKh: 'ផ្នែក អេកូសាស្ត្រ', nameEn: 'Ultrasound / Sonography Unit' },
  { no: 21, code: '21', nameKh: 'ផ្នែក អេកូបេះដូង', nameEn: 'Echocardiography Unit' },
  { no: 22, code: '22', nameKh: 'ផ្នែក វិទ្យុសាស្ត្រ', nameEn: 'Radiology / X-Ray Unit' },
  { no: 23, code: '23', nameKh: 'ផ្នែក ពិនិត្យចង្វាក់បេះដូង', nameEn: 'ECG / Cardiac Rhythm Unit' },
  { no: 24, code: '24', nameKh: 'ផ្នែក ឆ្លុះទងសួត', nameEn: 'Bronchoscopy Unit' },
  { no: 25, code: '25', nameKh: 'ផ្នែក ស្កែន', nameEn: 'CT Scan / Imaging Unit' },
  { no: 26, code: '26', nameKh: 'ផ្នែក ក្រពះ-ពោះវៀន', nameEn: 'Gastroenterology / Endoscopy Unit' },
  { no: 27, code: '27', nameKh: 'ផ្នែក ទន្តគារ', nameEn: 'Dental Clinic Unit' },
  { no: 28, code: '28', nameKh: 'ផ្នែក អូ អែ អិល', nameEn: 'ORL / ENT Outpatient Unit' },
  { no: 29, code: '29', nameKh: 'ផ្នែក ពិនិត្យក្រៅ ចក្ខុរោគ', nameEn: 'Ophthalmology Outpatient Unit' },
  { no: 30, code: '30', nameKh: 'ផ្នែក ព្យាបាលដោយចលនា', nameEn: 'Physiotherapy Unit' },
  { no: 31, code: '31', nameKh: 'ផ្នែក ផ្លូវចិត្ត', nameEn: 'Psychiatry / Mental Health Unit' },
  { no: 32, code: '32', nameKh: 'ផ្នែក ពិនិត្យក្រៅទឹកនោមផ្អែម', nameEn: 'Diabetes & Hypertension OPD' },
  { no: 33, code: '33', nameKh: 'ផ្នែក ពិនិត្យក្រៅ', nameEn: 'General Outpatient Dept (OPD)' },
  { no: 34, code: '34', nameKh: 'ផ្នែក ពិនិត្យក្រៅ រ៉ាំរ៉ៃ ( អេដស៍ )', nameEn: 'Chronic Care / HIV-AIDS Clinic' },
  { no: 35, code: '35', nameKh: 'ផ្នែក រថយន្តសង្គ្រោះ', nameEn: 'Ambulance Service Unit' },
  { no: 36, code: '36', nameKh: 'ចំណូល ផ្សេង ៗ', nameEn: 'Other Revenue' }
];

// Authentic September 2026 Hospital Revenue Seed Data matching the scanned report
// Distributed across September dates so Day, Month (09/2026), Quarter (Q3 2026), and Year (2026) rollups all demonstrate real aggregation.
const DEFAULT_FINANCE_ENTRIES = [
  { id: 'FIN-20260909-01', date: '2026-09-09', serviceNo: 1,  nssf: 4000000,  hef: 4440000,   directCash: 37443000,  acleda: 35135000,  exempted: 240000,   note: 'Sep 2026 Batch - First Aid', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:00:00Z' },
  { id: 'FIN-20260909-02', date: '2026-09-09', serviceNo: 2,  nssf: 32076000, hef: 11340000,  directCash: 12220000,  acleda: 8080000,   exempted: 1050000,  note: 'Sep 2026 Batch - Ortho', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:05:00Z' },
  { id: 'FIN-20260909-03', date: '2026-09-09', serviceNo: 3,  nssf: 6840000,  hef: 4120000,   directCash: 1800000,   acleda: 930000,    exempted: 300000,   note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:06:00Z' },
  { id: 'FIN-20260909-04', date: '2026-09-09', serviceNo: 4,  nssf: 19820000, hef: 13340000,  directCash: 11140000,  acleda: 5550000,   exempted: 210000,   note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:07:00Z' },
  { id: 'FIN-20260909-05', date: '2026-09-09', serviceNo: 5,  nssf: 7320000,  hef: 4940000,   directCash: 9998000,   acleda: 2040000,   exempted: 0,        note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:08:00Z' },
  { id: 'FIN-20260909-06', date: '2026-09-09', serviceNo: 6,  nssf: 28620000, hef: 9960000,   directCash: 9175000,   acleda: 3590000,   exempted: 760000,   note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:09:00Z' },
  { id: 'FIN-20260909-07', date: '2026-09-09', serviceNo: 7,  nssf: 15240000, hef: 3660000,   directCash: 8784000,   acleda: 6892000,   exempted: 240000,   note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:10:00Z' },
  { id: 'FIN-20260909-08', date: '2026-09-09', serviceNo: 8,  nssf: 6880000,  hef: 10180000,  directCash: 8028000,   acleda: 10060000,  exempted: 1220000,  note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:11:00Z' },
  { id: 'FIN-20260909-09', date: '2026-09-09', serviceNo: 9,  nssf: 18320000, hef: 11560000,  directCash: 14826000,  acleda: 6643000,   exempted: 490000,   note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:12:00Z' },
  { id: 'FIN-20260909-10', date: '2026-09-09', serviceNo: 10, nssf: 12800000, hef: 12880000,  directCash: 13450000,  acleda: 7080000,   exempted: 600000,   note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:13:00Z' },
  { id: 'FIN-20260909-11', date: '2026-09-09', serviceNo: 11, nssf: 10140000, hef: 10680000,  directCash: 18440000,  acleda: 16380000,  exempted: 410000,   note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:14:00Z' },
  { id: 'FIN-20260909-12', date: '2026-09-09', serviceNo: 12, nssf: 16860000, hef: 6400000,   directCash: 45864000,  acleda: 27060000,  exempted: 200000,   note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:15:00Z' },

  { id: 'FIN-20260919-14', date: '2026-09-19', serviceNo: 14, nssf: 3576000,  hef: 10360000,  directCash: 2080000,   acleda: 520000,    exempted: 0,        note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:16:00Z' },
  { id: 'FIN-20260919-15', date: '2026-09-19', serviceNo: 15, nssf: 79450000, hef: 8400000,   directCash: 9700000,   acleda: 9120000,   exempted: 700000,   note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:17:00Z' },
  { id: 'FIN-20260919-16', date: '2026-09-19', serviceNo: 16, nssf: 9496000,  hef: 3920000,   directCash: 8350000,   acleda: 3000000,   exempted: 40000,    note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:18:00Z' },
  { id: 'FIN-20260919-17', date: '2026-09-19', serviceNo: 17, nssf: 29000000, hef: 59800000,  directCash: 99350000,  acleda: 82995000,  exempted: 11220000, note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:19:00Z' },
  { id: 'FIN-20260919-18', date: '2026-09-19', serviceNo: 18, nssf: 4800000,  hef: 0,         directCash: 27852000,  acleda: 2212000,   exempted: 1200000,  note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:20:00Z' },
  { id: 'FIN-20260919-19', date: '2026-09-19', serviceNo: 19, nssf: 0,        hef: 0,         directCash: 130158000, acleda: 85876000,  exempted: 4870000,  note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:21:00Z' },
  { id: 'FIN-20260919-20', date: '2026-09-19', serviceNo: 20, nssf: 0,        hef: 0,         directCash: 15100000,  acleda: 5825000,   exempted: 500000,   note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:22:00Z' },
  { id: 'FIN-20260919-21', date: '2026-09-19', serviceNo: 21, nssf: 0,        hef: 0,         directCash: 12370000,  acleda: 6160000,   exempted: 130000,   note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:23:00Z' },
  { id: 'FIN-20260919-22', date: '2026-09-19', serviceNo: 22, nssf: 0,        hef: 0,         directCash: 26405000,  acleda: 13070000,  exempted: 870000,   note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:24:00Z' },
  { id: 'FIN-20260919-23', date: '2026-09-19', serviceNo: 23, nssf: 0,        hef: 0,         directCash: 5616000,   acleda: 2068000,   exempted: 155000,   note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:25:00Z' },
  { id: 'FIN-20260919-24', date: '2026-09-19', serviceNo: 24, nssf: 0,        hef: 0,         directCash: 370000,    acleda: 730000,    exempted: 0,        note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:26:00Z' },

  { id: 'FIN-20260929-25', date: '2026-09-29', serviceNo: 25, nssf: 95810000, hef: 0,         directCash: 69099000,  acleda: 115696000, exempted: 4320000,  note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:27:00Z' },
  { id: 'FIN-20260929-26', date: '2026-09-29', serviceNo: 26, nssf: 0,        hef: 0,         directCash: 5870000,   acleda: 6560000,   exempted: 0,        note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:28:00Z' },
  { id: 'FIN-20260929-27', date: '2026-09-29', serviceNo: 27, nssf: 4160000,  hef: 1472000,   directCash: 880000,    acleda: 490000,    exempted: 0,        note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:29:00Z' },
  { id: 'FIN-20260929-28', date: '2026-09-29', serviceNo: 28, nssf: 2352000,  hef: 120000,    directCash: 9220000,   acleda: 2860000,   exempted: 220000,   note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:30:00Z' },
  { id: 'FIN-20260929-29', date: '2026-09-29', serviceNo: 29, nssf: 5088000,  hef: 360000,    directCash: 1280000,   acleda: 320000,    exempted: 0,        note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:31:00Z' },
  { id: 'FIN-20260929-30', date: '2026-09-29', serviceNo: 30, nssf: 2288000,  hef: 0,         directCash: 5240000,   acleda: 1340000,   exempted: 40000,    note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:32:00Z' },
  { id: 'FIN-20260929-31', date: '2026-09-29', serviceNo: 31, nssf: 8520000,  hef: 14152000,  directCash: 5769000,   acleda: 2210000,   exempted: 180000,   note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:33:00Z' },
  { id: 'FIN-20260929-32', date: '2026-09-29', serviceNo: 32, nssf: 26880000, hef: 19456000,  directCash: 8346000,   acleda: 4488000,   exempted: 1220000,  note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:34:00Z' },
  { id: 'FIN-20260929-33', date: '2026-09-29', serviceNo: 33, nssf: 67292000, hef: 101552000, directCash: 35257000,  acleda: 9975000,   exempted: 582000,   note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:35:00Z' },
  { id: 'FIN-20260929-34', date: '2026-09-29', serviceNo: 34, nssf: 0,        hef: 44608000,  directCash: 0,         acleda: 0,         exempted: 40000,    note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:36:00Z' },
  { id: 'FIN-20260929-35', date: '2026-09-29', serviceNo: 35, nssf: 21600000, hef: 0,         directCash: 5850000,   acleda: 2800000,   exempted: 0,        note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:37:00Z' },
  { id: 'FIN-20260929-36', date: '2026-09-29', serviceNo: 36, nssf: 0,        hef: 0,         directCash: 3500000,   acleda: 0,         exempted: 0,        note: 'Sep 2026 Batch', createdBy: 'Chenda Mom', updatedAt: '2026-10-08T08:38:00Z' }
];

// Authentic Q2 2026 Hospital Revenue Seed Data (syncs directly to Income & Expenditure Report Q2 2026 without altering Sep 2026 Monthly Sheet)
const DEFAULT_FINANCE_ENTRIES_Q2 = [
  { id: 'FIN-20260430-01', date: '2026-04-30', serviceNo: 1,  nssf: 210000000, hef: 95000000,  directCash: 380000000, acleda: 210000000, exempted: 8500000,  note: 'Q2 2026 Apr Batch - Emergency', createdBy: 'Chenda Mom', updatedAt: '2026-07-05T08:00:00Z' },
  { id: 'FIN-20260430-02', date: '2026-04-30', serviceNo: 2,  nssf: 185000000, hef: 82000000,  directCash: 165000000, acleda: 92000000,  exempted: 6200000,  note: 'Q2 2026 Apr Batch - Ortho', createdBy: 'Chenda Mom', updatedAt: '2026-07-05T08:05:00Z' },
  { id: 'FIN-20260531-15', date: '2026-05-31', serviceNo: 15, nssf: 265000000, hef: 112000000, directCash: 240000000, acleda: 138000000, exempted: 7100000,  note: 'Q2 2026 May Batch - Maternity', createdBy: 'Chenda Mom', updatedAt: '2026-07-05T08:10:00Z' },
  { id: 'FIN-20260531-17', date: '2026-05-31', serviceNo: 17, nssf: 198000000, hef: 124000000, directCash: 315000000, acleda: 265000000, exempted: 19500000, note: 'Q2 2026 May Batch - Operating Theater', createdBy: 'Chenda Mom', updatedAt: '2026-07-05T08:15:00Z' },
  { id: 'FIN-20260531-19', date: '2026-05-31', serviceNo: 19, nssf: 45000000,  hef: 18000000,  directCash: 412000000, acleda: 285000000, exempted: 11000000, note: 'Q2 2026 May Batch - Laboratory', createdBy: 'Chenda Mom', updatedAt: '2026-07-05T08:20:00Z' },
  { id: 'FIN-20260630-25', date: '2026-06-30', serviceNo: 25, nssf: 284000000, hef: 34000000,  directCash: 225000000, acleda: 288000000, exempted: 9800000,  note: 'Q2 2026 Jun Batch - CT Scan', createdBy: 'Chenda Mom', updatedAt: '2026-07-05T08:25:00Z' },
  { id: 'FIN-20260630-33', date: '2026-06-30', serviceNo: 33, nssf: 220835000, hef: 235456000, directCash: 105353500, acleda: 54000000,  exempted: 12400000, note: 'Q2 2026 Jun Batch - General OPD', createdBy: 'Chenda Mom', updatedAt: '2026-07-05T08:30:00Z' },
  { id: 'FIN-20260630-36', date: '2026-06-30', serviceNo: 36, nssf: 0,         hef: 0,         directCash: 10500000,  acleda: 0,         exempted: 0,        note: 'Q2 2026 Other Revenue', createdBy: 'Chenda Mom', updatedAt: '2026-07-05T08:35:00Z' }
];

const DEFAULT_FINANCE_APPROVALS = {
  'month:2026-09': {
    preparedBy: 'Chenda Mom (Finance & Accounting)',
    reportDateIso: '2026-10-08',
    verifiedStatus: 'pending',
    verifiedBy: '',
    verifiedAt: '',
    approvedStatus: 'pending',
    approvedBy: '',
    approvedAt: ''
  }
};

// LocalStorage Data Layer for Finance
const FinanceData = {
  getAllDefaultEntries() {
    return [...DEFAULT_FINANCE_ENTRIES_Q2, ...DEFAULT_FINANCE_ENTRIES];
  },

  getEntries() {
    const raw = localStorage.getItem(FINANCE_STORAGE_KEYS.ENTRIES);
    if (!raw) {
      const seeded = this.getAllDefaultEntries();
      this.saveEntries(seeded);
      localStorage.setItem(FINANCE_STORAGE_KEYS.Q2_SEED_FLAG, '1');
      return JSON.parse(JSON.stringify(seeded));
    }
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        const seeded = this.getAllDefaultEntries();
        this.saveEntries(seeded);
        localStorage.setItem(FINANCE_STORAGE_KEYS.Q2_SEED_FLAG, '1');
        return JSON.parse(JSON.stringify(seeded));
      }
      // One-time non-destructive merge of Q2 2026 entries for existing browsers
      if (!localStorage.getItem(FINANCE_STORAGE_KEYS.Q2_SEED_FLAG)) {
        const hasAnyQ2 = parsed.some(e => e && e.date >= '2026-04-01' && e.date <= '2026-06-30');
        if (!hasAnyQ2) {
          const merged = [...DEFAULT_FINANCE_ENTRIES_Q2, ...parsed];
          this.saveEntries(merged);
          localStorage.setItem(FINANCE_STORAGE_KEYS.Q2_SEED_FLAG, '1');
          return JSON.parse(JSON.stringify(merged));
        }
        localStorage.setItem(FINANCE_STORAGE_KEYS.Q2_SEED_FLAG, '1');
      }
      return parsed;
    } catch (e) {
      return JSON.parse(JSON.stringify(this.getAllDefaultEntries()));
    }
  },

  saveEntries(data) {
    localStorage.setItem(FINANCE_STORAGE_KEYS.ENTRIES, JSON.stringify(data));
  },

  getApprovals() {
    const raw = localStorage.getItem(FINANCE_STORAGE_KEYS.APPROVALS);
    if (!raw) {
      this.saveApprovals(DEFAULT_FINANCE_APPROVALS);
      return JSON.parse(JSON.stringify(DEFAULT_FINANCE_APPROVALS));
    }
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : JSON.parse(JSON.stringify(DEFAULT_FINANCE_APPROVALS));
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_FINANCE_APPROVALS));
    }
  },

  saveApprovals(data) {
    localStorage.setItem(FINANCE_STORAGE_KEYS.APPROVALS, JSON.stringify(data));
  },

  resetToDefault() {
    this.saveEntries(this.getAllDefaultEntries());
    this.saveApprovals(DEFAULT_FINANCE_APPROVALS);
    localStorage.setItem(FINANCE_STORAGE_KEYS.Q2_SEED_FLAG, '1');
  }
};

function getFinanceTodayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// Runtime Controller State
const FinanceState = {
  entryDate: getFinanceTodayISO(),
  selectedServiceNo: 1,
  appendMode: false,
  editingEntryId: null,
  showUsdRef: false,
  entryCardOpen: true,

  // Report Filters (default to Monthly Sep 2026 to display the full digitized hospital sheet immediately)
  reportPeriod: 'month',
  reportDay: '2026-09-09',
  reportMonth: '2026-09',
  reportQuarterYear: '2026',
  reportQuarter: 3,
  reportYear: '2026',
  onlyActiveRows: false,
  kpiFilter: 'all',
  tableSearch: '',
  lastSavedKey: null,
  initialized: false
};

// Formatting Helpers
function formatKHR(val) {
  const num = Math.round(Number(val) || 0);
  return num.toLocaleString('en-US');
}

function formatKHRCell(val) {
  const num = Math.round(Number(val) || 0);
  return num === 0 ? '-' : num.toLocaleString('en-US');
}

function parseKHRInput(val) {
  if (typeof val === 'number') return isNaN(val) ? 0 : Math.max(0, Math.round(val));
  const cleaned = String(val || '').replace(/[^\d.-]/g, '');
  const parsed = parseFloat(cleaned);
  if (isNaN(parsed) || parsed < 0) return 0;
  return Math.round(parsed);
}

function toKhmerDigits(input) {
  const khDigits = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];
  return String(input || '').replace(/\d/g, d => khDigits[Number(d)]);
}

function deriveFinanceDateMeta(isoDate) {
  const parts = String(isoDate || getFinanceTodayISO()).split('-');
  const year = parseInt(parts[0], 10) || new Date().getFullYear();
  const month = parseInt(parts[1], 10) || 1;
  const day = parseInt(parts[2], 10) || 1;
  const quarter = Math.ceil(month / 3);
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return {
    iso: `${year}-${mm}-${dd}`,
    ddmmyyyy: `${dd}/${mm}/${year}`,
    day: dd,
    month: mm,
    monthKey: `${year}-${mm}`,
    quarter,
    quarterKey: `${year}-Q${quarter}`,
    year: String(year)
  };
}

function getFinanceActiveUserLabel() {
  const role = typeof AppState !== 'undefined' ? AppState.role : 'admin';
  if (role === 'admin') return 'Sokha Chan (Administrator / Director)';
  if (role === 'management') return 'Vireak Vong (Chief Accountant / Reviewer)';
  return 'Chenda Mom (Finance & Accounting)';
}

function getFinanceActiveReportKey() {
  switch (FinanceState.reportPeriod) {
    case 'day': return `day:${FinanceState.reportDay}`;
    case 'month': return `month:${FinanceState.reportMonth}`;
    case 'quarter': return `quarter:${FinanceState.reportQuarterYear}-Q${FinanceState.reportQuarter}`;
    case 'year': return `year:${FinanceState.reportYear}`;
    default: return `month:${FinanceState.reportMonth}`;
  }
}

function getFinancePeriodLabel(useKhmerDigits = false) {
  const fmt = (s) => useKhmerDigits ? toKhmerDigits(s) : s;
  if (FinanceState.reportPeriod === 'day') {
    const m = deriveFinanceDateMeta(FinanceState.reportDay);
    return {
      kh: `ប្រចាំថ្ងៃទី ${fmt(m.day)} ខែ ${fmt(m.month)} ឆ្នាំ ${fmt(m.year)}`,
      en: `Daily Report — ${m.ddmmyyyy}`
    };
  }
  if (FinanceState.reportPeriod === 'month') {
    const [y, mm] = (FinanceState.reportMonth || '2026-09').split('-');
    return {
      kh: `ប្រចាំខែ ${fmt(mm)} ឆ្នាំ ${fmt(y)}`,
      en: `Monthly Report — ${mm}/${y}`
    };
  }
  if (FinanceState.reportPeriod === 'quarter') {
    const q = FinanceState.reportQuarter || 3;
    const y = FinanceState.reportQuarterYear || '2026';
    return {
      kh: `ប្រចាំត្រីមាសទី ${fmt(q)} ឆ្នាំ ${fmt(y)}`,
      en: `Quarterly Report — Q${q} ${y}`
    };
  }
  const y = FinanceState.reportYear || '2026';
  return {
    kh: `ប្រចាំឆ្នាំ ${fmt(y)}`,
    en: `Annual Report — ${y}`
  };
}

// Shared Period Filter Helper (reused by both Revenue Report and Income & Expenditure Report)
function filterFinanceEntriesByPeriod(entries, periodType, params = {}) {
  return (entries || []).filter(e => {
    if (!e || !e.date) return false;
    if (periodType === 'day') {
      return e.date === params.day;
    }
    if (periodType === 'month') {
      return e.date.slice(0, 7) === params.month;
    }
    if (periodType === 'quarter') {
      const meta = deriveFinanceDateMeta(e.date);
      return meta.year === String(params.year) && meta.quarter === Number(params.quarter);
    }
    if (periodType === 'semester') {
      const meta = deriveFinanceDateMeta(e.date);
      const monthNum = parseInt(meta.month, 10);
      const sem = monthNum <= 6 ? 1 : 2;
      return meta.year === String(params.year) && sem === Number(params.semester);
    }
    if (periodType === 'year') {
      return e.date.slice(0, 4) === String(params.year);
    }
    return true;
  });
}

// Entry Filtering & Rollup Engine
function getFinanceEntriesForActivePeriod() {
  return filterFinanceEntriesByPeriod(FinanceData.getEntries(), FinanceState.reportPeriod, {
    day: FinanceState.reportDay,
    month: FinanceState.reportMonth,
    quarter: FinanceState.reportQuarter,
    year: FinanceState.reportPeriod === 'quarter' ? FinanceState.reportQuarterYear : FinanceState.reportYear
  });
}

function aggregateFinanceReport() {
  const matching = getFinanceEntriesForActivePeriod();
  const byService = new Map();
  FINANCE_SERVICES.forEach(svc => {
    byService.set(svc.no, {
      ...svc,
      nssf: 0,
      hef: 0,
      directCash: 0,
      acleda: 0,
      exempted: 0,
      total1to4: 0,
      total1to5: 0,
      entryCount: 0,
      entries: []
    });
  });

  matching.forEach(entry => {
    const bucket = byService.get(Number(entry.serviceNo));
    if (!bucket) return;
    const f1 = parseKHRInput(entry.nssf);
    const f2 = parseKHRInput(entry.hef);
    const f3 = parseKHRInput(entry.directCash);
    const f4 = parseKHRInput(entry.acleda);
    const f5 = parseKHRInput(entry.exempted);
    bucket.nssf += f1;
    bucket.hef += f2;
    bucket.directCash += f3;
    bucket.acleda += f4;
    bucket.exempted += f5;
    bucket.total1to4 += (f1 + f2 + f3 + f4);
    bucket.total1to5 += (f1 + f2 + f3 + f4 + f5);
    bucket.entryCount += 1;
    bucket.entries.push(entry);
  });

  const rows = Array.from(byService.values());
  const totals = {
    nssf: 0,
    hef: 0,
    directCash: 0,
    acleda: 0,
    exempted: 0,
    total1to4: 0,
    total1to5: 0,
    activeServicesCount: 0,
    totalEntriesCount: matching.length
  };

  rows.forEach(r => {
    totals.nssf += r.nssf;
    totals.hef += r.hef;
    totals.directCash += r.directCash;
    totals.acleda += r.acleda;
    totals.exempted += r.exempted;
    totals.total1to4 += r.total1to4;
    totals.total1to5 += r.total1to5;
    if (r.total1to5 > 0 || r.entryCount > 0) totals.activeServicesCount += 1;
  });

  return { rows, totals, matching };
}

// ============================================================================
// Initialization & Event Listeners
// ============================================================================
function initFinanceModule() {
  if (FinanceState.initialized) return;
  FinanceState.initialized = true;

  // Ensure default entries exist on boot
  FinanceData.getEntries();
  FinanceData.getApprovals();

  const dateInput = document.getElementById('finTxDateInput');
  if (dateInput) {
    dateInput.value = FinanceState.entryDate;
    dateInput.addEventListener('change', (e) => {
      FinanceState.entryDate = e.target.value || getFinanceTodayISO();
      FinanceState.editingEntryId = null;
      syncEntryFormContext();
    });
  }

  const appendCheck = document.getElementById('finAppendModeCheck');
  if (appendCheck) {
    appendCheck.addEventListener('change', (e) => {
      FinanceState.appendMode = Boolean(e.target.checked);
      if (FinanceState.appendMode) {
        FinanceState.editingEntryId = null;
        clearFinanceRevenueInputsOnly();
      } else {
        loadExistingEntryIntoForm();
      }
      updateEntryContextBadge();
    });
  }

  // Searchable Service Dropdown setup
  initFinanceServiceCombobox();

  // Attach numeric listeners to 5 revenue fields
  const fieldIds = ['finInputNssf', 'finInputHef', 'finInputDirect', 'finInputAcleda', 'finInputExempted'];
  fieldIds.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('focus', () => {
      const val = parseKHRInput(el.value);
      el.value = val === 0 ? '' : String(val);
      el.select();
    });
    el.addEventListener('input', () => {
      recalcFinanceEntryRow();
    });
    el.addEventListener('blur', () => {
      const val = parseKHRInput(el.value);
      el.value = formatKHR(val);
      recalcFinanceEntryRow();
    });
  });

  // Report filter listeners
  const dayInput = document.getElementById('finReportDayInput');
  if (dayInput) {
    dayInput.value = FinanceState.reportDay;
    dayInput.addEventListener('change', (e) => {
      FinanceState.reportDay = e.target.value || getFinanceTodayISO();
      renderFinanceView();
    });
  }

  const monthInput = document.getElementById('finReportMonthInput');
  if (monthInput) {
    monthInput.value = FinanceState.reportMonth;
    monthInput.addEventListener('change', (e) => {
      FinanceState.reportMonth = e.target.value || '2026-09';
      renderFinanceView();
    });
  }

  const qYearInput = document.getElementById('finReportQuarterYearSelect');
  if (qYearInput) {
    qYearInput.value = FinanceState.reportQuarterYear;
    qYearInput.addEventListener('change', (e) => {
      FinanceState.reportQuarterYear = e.target.value;
      renderFinanceView();
    });
  }

  const qSelect = document.getElementById('finReportQuarterSelect');
  if (qSelect) {
    qSelect.value = String(FinanceState.reportQuarter);
    qSelect.addEventListener('change', (e) => {
      FinanceState.reportQuarter = parseInt(e.target.value, 10) || 3;
      renderFinanceView();
    });
  }

  const yearInput = document.getElementById('finReportYearSelect');
  if (yearInput) {
    yearInput.value = FinanceState.reportYear;
    yearInput.addEventListener('change', (e) => {
      FinanceState.reportYear = e.target.value;
      renderFinanceView();
    });
  }

  const activeOnlyCheck = document.getElementById('finOnlyActiveCheck');
  if (activeOnlyCheck) {
    activeOnlyCheck.addEventListener('change', (e) => {
      FinanceState.onlyActiveRows = Boolean(e.target.checked);
      renderFinancePreviewTable();
    });
  }

  const tableSearch = document.getElementById('finTableSearchInput');
  if (tableSearch) {
    tableSearch.addEventListener('input', (e) => {
      FinanceState.tableSearch = e.target.value.toLowerCase().trim();
      renderFinancePreviewTable();
    });
  }

  // Click outside to close searchable dropdown or Entry Modal backdrop
  document.addEventListener('click', (e) => {
    const wrap = document.getElementById('finServiceComboWrap');
    const menu = document.getElementById('finServiceComboMenu');
    if (wrap && menu && !wrap.contains(e.target)) {
      menu.classList.remove('open');
    }
    const entryModal = document.getElementById('financeEntryModal');
    if (entryModal && e.target === entryModal) {
      closeFinanceEntryModal();
    }
  });

  // Escape closes Entry Modal when combobox menu is not open
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const menu = document.getElementById('finServiceComboMenu');
    if (menu && menu.classList.contains('open')) return;
    const entryModal = document.getElementById('financeEntryModal');
    if (entryModal && entryModal.classList.contains('open')) {
      closeFinanceEntryModal();
    }
  });

  syncEntryFormContext();
}

// ============================================================================
// Searchable 36-Service Dropdown
// ============================================================================
function initFinanceServiceCombobox() {
  const input = document.getElementById('finServiceSearchInput');
  const menu = document.getElementById('finServiceComboMenu');
  if (!input || !menu) return;

  input.addEventListener('focus', () => {
    renderFinanceServiceMenu('');
    menu.classList.add('open');
    input.select();
  });

  input.addEventListener('input', () => {
    renderFinanceServiceMenu(input.value);
    menu.classList.add('open');
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      menu.classList.remove('open');
      updateServiceInputDisplay();
    } else if (e.key === 'Enter') {
      const firstOption = menu.querySelector('.fin-combo-item');
      if (firstOption) {
        e.preventDefault();
        const no = parseInt(firstOption.getAttribute('data-service-no'), 10);
        selectFinanceService(no);
      }
    }
  });

  updateServiceInputDisplay();
}

function renderFinanceServiceMenu(filterText) {
  const menu = document.getElementById('finServiceComboMenu');
  if (!menu) return;
  const term = (filterText || '').toLowerCase().trim();
  const filtered = FINANCE_SERVICES.filter(s =>
    !term ||
    s.code.includes(term) ||
    String(s.no) === term ||
    s.nameKh.toLowerCase().includes(term) ||
    s.nameEn.toLowerCase().includes(term)
  );

  if (filtered.length === 0) {
    menu.innerHTML = `<div class="p-3 text-muted small text-center">No matching service found</div>`;
    return;
  }

  menu.innerHTML = filtered.map(s => {
    const active = s.no === FinanceState.selectedServiceNo ? 'active' : '';
    return `
      <button type="button" class="fin-combo-item ${active}" data-service-no="${s.no}" onclick="selectFinanceService(${s.no})">
        <span class="fin-combo-code">${s.code}</span>
        <span class="fin-combo-names">
          <span class="fin-combo-kh">${s.nameKh}</span>
          <span class="fin-combo-en">${s.nameEn}</span>
        </span>
      </button>
    `;
  }).join('');
}

function updateServiceInputDisplay() {
  const input = document.getElementById('finServiceSearchInput');
  const svc = FINANCE_SERVICES.find(s => s.no === FinanceState.selectedServiceNo) || FINANCE_SERVICES[0];
  if (input && svc) {
    input.value = `${svc.code}. ${svc.nameKh} (${svc.nameEn})`;
  }
}

window.toggleFinanceServiceMenu = function() {
  const menu = document.getElementById('finServiceComboMenu');
  const input = document.getElementById('finServiceSearchInput');
  if (!menu) return;
  const isOpen = menu.classList.contains('open');
  if (isOpen) {
    menu.classList.remove('open');
  } else {
    renderFinanceServiceMenu('');
    menu.classList.add('open');
    if (input) input.focus();
  }
};

window.selectFinanceService = function(serviceNo) {
  FinanceState.selectedServiceNo = Number(serviceNo) || 1;
  FinanceState.editingEntryId = null;
  updateServiceInputDisplay();
  const menu = document.getElementById('finServiceComboMenu');
  if (menu) menu.classList.remove('open');
  syncEntryFormContext();
};

// ============================================================================
// Entry Form State & Auto-Calculations
// ============================================================================
function syncEntryFormContext() {
  const dateInput = document.getElementById('finTxDateInput');
  if (dateInput) dateInput.value = FinanceState.entryDate;
  const meta = deriveFinanceDateMeta(FinanceState.entryDate);

  const badgeEl = document.getElementById('finTxDerivedMeta');
  if (badgeEl) {
    badgeEl.innerHTML = `
      <span class="badge bg-light text-dark border">${meta.ddmmyyyy}</span>
      <span class="badge bg-primary-subtle text-primary border border-primary-subtle">Month ${meta.month}</span>
      <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">Q${meta.quarter}</span>
      <span class="badge bg-secondary-subtle text-secondary border">${meta.year}</span>
    `;
  }

  if (!FinanceState.appendMode) {
    loadExistingEntryIntoForm();
  } else {
    updateEntryContextBadge();
    recalcFinanceEntryRow();
  }
}

function clearFinanceRevenueInputsOnly() {
  ['finInputNssf', 'finInputHef', 'finInputDirect', 'finInputAcleda', 'finInputExempted'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '0';
  });
  const noteEl = document.getElementById('finTxNoteInput');
  if (noteEl) noteEl.value = '';
  recalcFinanceEntryRow();
}

function loadExistingEntryIntoForm() {
  const entries = FinanceData.getEntries();
  const matches = entries.filter(e => e.date === FinanceState.entryDate && Number(e.serviceNo) === FinanceState.selectedServiceNo);

  let target = null;
  if (FinanceState.editingEntryId) {
    target = entries.find(e => e.id === FinanceState.editingEntryId);
  }
  if (!target && matches.length > 0) {
    target = matches[0];
  }

  const setField = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = formatKHR(val || 0);
  };

  if (target) {
    FinanceState.editingEntryId = target.id;
    setField('finInputNssf', target.nssf);
    setField('finInputHef', target.hef);
    setField('finInputDirect', target.directCash);
    setField('finInputAcleda', target.acleda);
    setField('finInputExempted', target.exempted);
    const noteEl = document.getElementById('finTxNoteInput');
    if (noteEl) noteEl.value = target.note || '';
  } else {
    FinanceState.editingEntryId = null;
    clearFinanceRevenueInputsOnly();
  }

  updateEntryContextBadge(matches.length);
  recalcFinanceEntryRow();
}

function updateEntryContextBadge(matchCount) {
  const badge = document.getElementById('finEntryStatusBadge');
  if (!badge) return;
  const meta = deriveFinanceDateMeta(FinanceState.entryDate);
  const count = matchCount !== undefined
    ? matchCount
    : FinanceData.getEntries().filter(e => e.date === FinanceState.entryDate && Number(e.serviceNo) === FinanceState.selectedServiceNo).length;

  if (FinanceState.appendMode) {
    badge.innerHTML = `<span class="badge bg-info-subtle text-info-emphasis border border-info">+ Append New Transaction (${meta.ddmmyyyy}${count ? `, ${count} existing` : ''})</span>`;
  } else if (FinanceState.editingEntryId) {
    badge.innerHTML = `<span class="badge bg-warning-subtle text-warning-emphasis border border-warning">Updating saved entry (${meta.ddmmyyyy})</span>`;
  } else {
    badge.innerHTML = `<span class="badge bg-success-subtle text-success border border-success">New Entry (${meta.ddmmyyyy})</span>`;
  }
}

window.recalcFinanceEntryRow = function() {
  const f1 = parseKHRInput(document.getElementById('finInputNssf')?.value);
  const f2 = parseKHRInput(document.getElementById('finInputHef')?.value);
  const f3 = parseKHRInput(document.getElementById('finInputDirect')?.value);
  const f4 = parseKHRInput(document.getElementById('finInputAcleda')?.value);
  const f5 = parseKHRInput(document.getElementById('finInputExempted')?.value);

  const rowTotal = f1 + f2 + f3 + f4 + f5;
  const collectibleTotal = f1 + f2 + f3 + f4;

  const totalEl = document.getElementById('finAutoRowTotal');
  if (totalEl) totalEl.textContent = `${formatKHR(rowTotal)} KHR`;

  const hintEl = document.getElementById('finAutoCollectibleHint');
  if (hintEl) {
    const usdStr = FinanceState.showUsdRef ? ` • ~$${Math.round(rowTotal / 4000).toLocaleString('en-US')} USD` : '';
    hintEl.textContent = `Collectible (1–4): ${formatKHR(collectibleTotal)} KHR | Exempted (5): ${formatKHR(f5)} KHR${usdStr}`;
  }
};

window.clearFinanceEntryForm = function() {
  FinanceState.editingEntryId = null;
  clearFinanceRevenueInputsOnly();
  const firstInput = document.getElementById('finInputNssf');
  if (firstInput) firstInput.focus();
};

window.toggleFinanceUsdRef = function() {
  FinanceState.showUsdRef = !FinanceState.showUsdRef;
  const btn = document.getElementById('finCurrencyToggleBtn');
  if (btn) {
    btn.classList.toggle('active', FinanceState.showUsdRef);
    btn.textContent = FinanceState.showUsdRef ? 'KHR (រៀល) + USD Ref' : 'KHR (រៀល)';
  }
  recalcFinanceEntryRow();
  renderFinanceKPIs();
};

window.openFinanceEntryModal = function() {
  FinanceState.entryCardOpen = true;
  const modal = document.getElementById('financeEntryModal');
  if (modal) modal.classList.add('open');
};

window.closeFinanceEntryModal = function() {
  FinanceState.entryCardOpen = false;
  const menu = document.getElementById('finServiceComboMenu');
  if (menu) menu.classList.remove('open');
  const modal = document.getElementById('financeEntryModal');
  if (modal) modal.classList.remove('open');
};

window.openFinanceNewEntry = function() {
  FinanceState.entryDate = getFinanceTodayISO();
  FinanceState.selectedServiceNo = 1;
  FinanceState.editingEntryId = null;
  FinanceState.appendMode = false;
  const appendCheck = document.getElementById('finAppendModeCheck');
  if (appendCheck) appendCheck.checked = false;
  updateServiceInputDisplay();
  syncEntryFormContext();
  openFinanceEntryModal();
  const firstInput = document.getElementById('finInputNssf');
  if (firstInput) {
    setTimeout(() => firstInput.focus(), 180);
  }
};

window.toggleFinanceEntryCard = function() {
  const modal = document.getElementById('financeEntryModal');
  if (modal && modal.classList.contains('open')) {
    closeFinanceEntryModal();
  } else {
    openFinanceNewEntry();
  }
};

window.saveFinanceEntry = function(advanceNext = false) {
  const dateVal = document.getElementById('finTxDateInput')?.value || getFinanceTodayISO();
  FinanceState.entryDate = dateVal;
  const serviceNo = Number(FinanceState.selectedServiceNo) || 1;

  const f1 = parseKHRInput(document.getElementById('finInputNssf')?.value);
  const f2 = parseKHRInput(document.getElementById('finInputHef')?.value);
  const f3 = parseKHRInput(document.getElementById('finInputDirect')?.value);
  const f4 = parseKHRInput(document.getElementById('finInputAcleda')?.value);
  const f5 = parseKHRInput(document.getElementById('finInputExempted')?.value);
  const note = (document.getElementById('finTxNoteInput')?.value || '').trim();
  const rowTotal = f1 + f2 + f3 + f4 + f5;

  const entries = FinanceData.getEntries();
  const nowIso = new Date().toISOString();
  const userLabel = getFinanceActiveUserLabel();

  if (!FinanceState.appendMode && FinanceState.editingEntryId) {
    const idx = entries.findIndex(e => e.id === FinanceState.editingEntryId);
    if (idx !== -1) {
      entries[idx] = {
        ...entries[idx],
        date: dateVal,
        serviceNo,
        nssf: f1,
        hef: f2,
        directCash: f3,
        acleda: f4,
        exempted: f5,
        note,
        createdBy: userLabel,
        updatedAt: nowIso
      };
    }
  } else if (!FinanceState.appendMode) {
    const existingIdx = entries.findIndex(e => e.date === dateVal && Number(e.serviceNo) === serviceNo);
    if (existingIdx !== -1) {
      entries[existingIdx] = {
        ...entries[existingIdx],
        nssf: f1,
        hef: f2,
        directCash: f3,
        acleda: f4,
        exempted: f5,
        note,
        createdBy: userLabel,
        updatedAt: nowIso
      };
    } else {
      entries.push({
        id: `FIN-${dateVal.replace(/-/g, '')}-${String(serviceNo).padStart(2, '0')}-${Date.now().toString().slice(-4)}`,
        date: dateVal,
        serviceNo,
        nssf: f1,
        hef: f2,
        directCash: f3,
        acleda: f4,
        exempted: f5,
        note,
        createdBy: userLabel,
        updatedAt: nowIso
      });
    }
  } else {
    entries.push({
      id: `FIN-${dateVal.replace(/-/g, '')}-${String(serviceNo).padStart(2, '0')}-${Date.now().toString().slice(-4)}`,
      date: dateVal,
      serviceNo,
      nssf: f1,
      hef: f2,
      directCash: f3,
      acleda: f4,
      exempted: f5,
      note,
      createdBy: userLabel,
      updatedAt: nowIso
    });
  }

  FinanceData.saveEntries(entries);
  FinanceState.lastSavedKey = serviceNo;

  // Auto-align report filter so newly entered transaction is immediately visible in the Live Preview Table
  const meta = deriveFinanceDateMeta(dateVal);
  if (FinanceState.reportPeriod === 'day' && FinanceState.reportDay !== meta.iso) {
    FinanceState.reportDay = meta.iso;
    const dEl = document.getElementById('finReportDayInput');
    if (dEl) dEl.value = meta.iso;
  } else if (FinanceState.reportPeriod === 'month' && FinanceState.reportMonth !== meta.monthKey) {
    FinanceState.reportMonth = meta.monthKey;
    const mEl = document.getElementById('finReportMonthInput');
    if (mEl) mEl.value = meta.monthKey;
  } else if (FinanceState.reportPeriod === 'quarter' && (FinanceState.reportQuarterYear !== meta.year || Number(FinanceState.reportQuarter) !== meta.quarter)) {
    FinanceState.reportQuarterYear = meta.year;
    FinanceState.reportQuarter = meta.quarter;
    const qyEl = document.getElementById('finReportQuarterYearSelect');
    const qEl = document.getElementById('finReportQuarterSelect');
    if (qyEl) qyEl.value = meta.year;
    if (qEl) qEl.value = String(meta.quarter);
  } else if (FinanceState.reportPeriod === 'year' && FinanceState.reportYear !== meta.year) {
    FinanceState.reportYear = meta.year;
    const yEl = document.getElementById('finReportYearSelect');
    if (yEl) yEl.value = meta.year;
  }

  const svc = FINANCE_SERVICES.find(s => s.no === serviceNo);
  showToast(`Saved ${svc ? svc.code + '. ' + svc.nameKh : ''} (${meta.ddmmyyyy}): ${formatKHR(rowTotal)} KHR`, 'success');

  if (advanceNext) {
    const nextNo = (serviceNo % FINANCE_SERVICES.length) + 1;
    FinanceState.selectedServiceNo = nextNo;
    FinanceState.editingEntryId = null;
    updateServiceInputDisplay();
    syncEntryFormContext();
    setTimeout(() => {
      const nssfInput = document.getElementById('finInputNssf');
      if (nssfInput) nssfInput.focus();
    }, 50);
  } else {
    syncEntryFormContext();
    closeFinanceEntryModal();
  }

  renderFinanceView();
  if (typeof refreshFinanceExpenseFromRevenue === 'function') {
    refreshFinanceExpenseFromRevenue();
  }
};

// ============================================================================
// Report Switching & Rendering
// ============================================================================
window.setFinanceReportPeriod = function(period) {
  FinanceState.reportPeriod = period;
  document.querySelectorAll('.fin-period-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-period') === period);
  });

  // Show only the relevant filter control
  ['day', 'month', 'quarter', 'year'].forEach(p => {
    const wrap = document.getElementById(`finFilterWrap-${p}`);
    if (wrap) wrap.style.display = p === period ? 'inline-flex' : 'none';
  });

  renderFinanceView();
  if (typeof refreshFinanceExpenseFromRevenue === 'function') {
    refreshFinanceExpenseFromRevenue();
  }
};

window.jumpFinanceToSep2026 = function() {
  FinanceState.reportPeriod = 'month';
  FinanceState.reportMonth = '2026-09';
  const mEl = document.getElementById('finReportMonthInput');
  if (mEl) mEl.value = '2026-09';
  setFinanceReportPeriod('month');
};

window.jumpFinanceToToday = function() {
  const today = getFinanceTodayISO();
  const meta = deriveFinanceDateMeta(today);
  FinanceState.reportDay = meta.iso;
  FinanceState.reportMonth = meta.monthKey;
  FinanceState.reportQuarterYear = meta.year;
  FinanceState.reportQuarter = meta.quarter;
  FinanceState.reportYear = meta.year;
  const dEl = document.getElementById('finReportDayInput');
  const mEl = document.getElementById('finReportMonthInput');
  if (dEl) dEl.value = meta.iso;
  if (mEl) mEl.value = meta.monthKey;
  setFinanceReportPeriod('day');
};

window.setFinanceKpiFilter = function(filterKey, explicitSet = false) {
  const normalized = filterKey || 'all';
  if (!explicitSet && normalized !== 'all' && FinanceState.kpiFilter === normalized) {
    FinanceState.kpiFilter = 'all';
  } else {
    FinanceState.kpiFilter = normalized;
  }
  updateFinanceKpiCardActiveState();
  renderFinancePreviewTable();
};

window.handleFinanceKpiKeydown = function(event, filterKey) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    setFinanceKpiFilter(filterKey);
  }
};

function updateFinanceKpiCardActiveState() {
  const cardMap = {
    all: 'finKpiCardTotal',
    nssf: 'finKpiCardNssf',
    hef: 'finKpiCardHef',
    direct_acleda: 'finKpiCardDirectAcleda',
    exempted: 'finKpiCardExempted'
  };
  Object.entries(cardMap).forEach(([key, cardId]) => {
    const el = document.getElementById(cardId);
    if (el) el.classList.toggle('active-filter', FinanceState.kpiFilter === key);
  });

  // Highlight matching revenue column headers
  const kpi = FinanceState.kpiFilter;
  const colHighlightMap = {
    finThNssf: kpi === 'nssf',
    finThHef: kpi === 'hef',
    finThDirect: kpi === 'direct_acleda',
    finThAcleda: kpi === 'direct_acleda',
    finThExempted: kpi === 'exempted'
  };
  Object.entries(colHighlightMap).forEach(([thId, active]) => {
    const th = document.getElementById(thId);
    if (th) th.classList.toggle('fin-col-highlight', active);
  });

  // Render active filter indicator pill
  const statusWrap = document.getElementById('finKpiFilterStatusWrap');
  if (statusWrap) {
    if (kpi === 'all') {
      statusWrap.innerHTML = '';
    } else {
      const labelMap = {
        nssf: typeof t === 'function' ? t('financeKpiFilterNssf') : 'Filtered: NSSF Revenue (> 0)',
        hef: typeof t === 'function' ? t('financeKpiFilterHef') : 'Filtered: HEF Revenue (> 0)',
        direct_acleda: typeof t === 'function' ? t('financeKpiFilterDirectAcleda') : 'Filtered: Direct Cash / ACLEDA (> 0)',
        exempted: typeof t === 'function' ? t('financeKpiFilterExempted') : 'Filtered: Exempted Revenue (> 0)'
      };
      const resetText = typeof t === 'function' ? t('financeClearKpiFilter') : 'Reset KPI Filter';
      statusWrap.innerHTML = `
        <span class="fin-kpi-filter-pill">
          <span>${labelMap[kpi] || kpi}</span>
          <button type="button" class="btn btn-sm p-0 border-0 bg-transparent text-primary fw-bold" onclick="setFinanceKpiFilter('all', true)" title="${resetText}" style="line-height:1;">
            ✕
          </button>
        </span>
      `;
    }
  }
}

function renderFinanceView() {
  initFinanceModule();
  // Ensure active period pill & filter wrap state match
  document.querySelectorAll('.fin-period-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-period') === FinanceState.reportPeriod);
  });
  ['day', 'month', 'quarter', 'year'].forEach(p => {
    const wrap = document.getElementById(`finFilterWrap-${p}`);
    if (wrap) wrap.style.display = p === FinanceState.reportPeriod ? 'inline-flex' : 'none';
  });

  updateFinanceKpiCardActiveState();
  renderFinanceKPIs();
  renderFinancePreviewTable();
  renderFinanceSignOff();
}

function renderFinanceKPIs() {
  const { totals } = aggregateFinanceReport();
  const usdSuffix = (v) => FinanceState.showUsdRef ? ` (~$${Math.round(v / 4000).toLocaleString('en-US')})` : '';

  const elTotal = document.getElementById('finKpiTotalValue');
  if (elTotal) elTotal.textContent = `${formatKHR(totals.total1to5)} ៛`;
  const elTotalSub = document.getElementById('finKpiTotalSub');
  if (elTotalSub) elTotalSub.textContent = `Collectible (1–4): ${formatKHR(totals.total1to4)} ៛${usdSuffix(totals.total1to5)}`;

  const elNssf = document.getElementById('finKpiNssfValue');
  if (elNssf) elNssf.textContent = `${formatKHR(totals.nssf)} ៛`;
  const elNssfSub = document.getElementById('finKpiNssfSub');
  if (elNssfSub) {
    const pct = totals.total1to5 ? ((totals.nssf / totals.total1to5) * 100).toFixed(1) : '0.0';
    elNssfSub.textContent = `${pct}% of total revenue`;
  }

  const elHef = document.getElementById('finKpiHefValue');
  if (elHef) elHef.textContent = `${formatKHR(totals.hef)} ៛`;
  const elHefSub = document.getElementById('finKpiHefSub');
  if (elHefSub) {
    const pct = totals.total1to5 ? ((totals.hef / totals.total1to5) * 100).toFixed(1) : '0.0';
    elHefSub.textContent = `${pct}% of total revenue`;
  }

  const directPlusAcleda = totals.directCash + totals.acleda;
  const elDirectAcleda = document.getElementById('finKpiDirectAcledaValue');
  if (elDirectAcleda) elDirectAcleda.textContent = `${formatKHR(directPlusAcleda)} ៛`;
  const elDirectSub = document.getElementById('finKpiDirectAcledaSub');
  if (elDirectSub) elDirectSub.textContent = `Cash: ${formatKHR(totals.directCash)} | ACLEDA: ${formatKHR(totals.acleda)}`;

  const elExempt = document.getElementById('finKpiExemptedValue');
  if (elExempt) elExempt.textContent = `${formatKHR(totals.exempted)} ៛`;
  const elExemptSub = document.getElementById('finKpiExemptedSub');
  if (elExemptSub) elExemptSub.textContent = `${totals.activeServicesCount} / 36 active services (${totals.totalEntriesCount} entries)`;
}

function renderFinancePreviewTable() {
  const tbody = document.getElementById('finPreviewTableBody');
  const tfoot = document.getElementById('finPreviewTableFoot');
  const periodTitleEl = document.getElementById('finReportPeriodHeading');
  if (!tbody || !tfoot) return;

  const { rows, totals } = aggregateFinanceReport();
  const labels = getFinancePeriodLabel(false);
  if (periodTitleEl) {
    periodTitleEl.textContent = `${labels.kh} (${labels.en})`;
  }

  let visibleRows = rows;
  const kpi = FinanceState.kpiFilter || 'all';
  if (kpi === 'nssf') {
    visibleRows = visibleRows.filter(r => r.nssf > 0);
  } else if (kpi === 'hef') {
    visibleRows = visibleRows.filter(r => r.hef > 0);
  } else if (kpi === 'direct_acleda') {
    visibleRows = visibleRows.filter(r => (r.directCash + r.acleda) > 0);
  } else if (kpi === 'exempted') {
    visibleRows = visibleRows.filter(r => r.exempted > 0);
  }
  if (FinanceState.onlyActiveRows) {
    visibleRows = visibleRows.filter(r => r.total1to5 > 0 || r.entryCount > 0);
  }
  if (FinanceState.tableSearch) {
    visibleRows = visibleRows.filter(r =>
      r.code.includes(FinanceState.tableSearch) ||
      r.nameKh.toLowerCase().includes(FinanceState.tableSearch) ||
      r.nameEn.toLowerCase().includes(FinanceState.tableSearch)
    );
  }

  const isFiltered = kpi !== 'all' || FinanceState.onlyActiveRows || Boolean(FinanceState.tableSearch);
  const displayTotals = {
    nssf: 0,
    hef: 0,
    directCash: 0,
    acleda: 0,
    exempted: 0,
    total1to4: 0,
    total1to5: 0,
    activeCount: 0
  };
  visibleRows.forEach(r => {
    displayTotals.nssf += r.nssf;
    displayTotals.hef += r.hef;
    displayTotals.directCash += r.directCash;
    displayTotals.acleda += r.acleda;
    displayTotals.exempted += r.exempted;
    displayTotals.total1to4 += r.total1to4;
    displayTotals.total1to5 += r.total1to5;
    if (r.total1to5 > 0 || r.entryCount > 0) displayTotals.activeCount += 1;
  });

  if (visibleRows.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="9" class="text-center py-4 text-muted">
          <span class="material-symbols-outlined d-block mb-1" style="font-size:32px; color:#94a3b8;">receipt_long</span>
          <div>No matching service revenue records for this period/filter.</div>
          ${isFiltered ? `<button type="button" class="btn btn-sm btn-outline-primary mt-2" onclick="resetFinancePreviewFilters()">Show All 36 Services</button>` : `<div>Click <strong>"+ New Entry"</strong> to log revenue.</div>`}
        </td>
      </tr>
    `;
  } else {
    tbody.innerHTML = visibleRows.map(r => {
      const hasData = r.total1to5 > 0 || r.entryCount > 0;
      const isJustSaved = FinanceState.lastSavedKey === r.no;
      const rowClasses = [
        hasData ? 'fin-row-active' : 'fin-row-empty',
        isJustSaved ? 'fin-row-flash' : ''
      ].join(' ').trim();

      return `
        <tr class="${rowClasses}" onclick="onFinanceTableRowClick(${r.no})" style="cursor:pointer;" title="Click to load/edit Service ${r.code}">
          <td class="text-center fw-semibold">${r.no}</td>
          <td>
            <div class="fw-semibold text-dark" style="line-height:1.3;">${r.nameKh}</div>
            <div class="text-muted" style="font-size:11px;">${r.nameEn}${r.entryCount > 1 ? ` <span class="badge bg-info-subtle text-info-emphasis ms-1">${r.entryCount} entries</span>` : ''}</div>
          </td>
          <td class="text-end font-monospace ${kpi === 'nssf' ? 'fin-col-highlight' : ''}">${formatKHRCell(r.nssf)}</td>
          <td class="text-end font-monospace ${kpi === 'hef' ? 'fin-col-highlight' : ''}">${formatKHRCell(r.hef)}</td>
          <td class="text-end font-monospace ${kpi === 'direct_acleda' ? 'fin-col-highlight' : ''}">${formatKHRCell(r.directCash)}</td>
          <td class="text-end font-monospace ${kpi === 'direct_acleda' ? 'fin-col-highlight' : ''}">${formatKHRCell(r.acleda)}</td>
          <td class="text-end font-monospace ${kpi === 'exempted' ? 'fin-col-highlight' : ''}">${formatKHRCell(r.exempted)}</td>
          <td class="text-end font-monospace fw-bold fin-total-col">${formatKHRCell(r.total1to5)}</td>
          <td class="text-center" onclick="event.stopPropagation()">
            <div class="btn-group btn-group-sm">
              <button type="button" class="btn btn-sm btn-outline-primary py-0 px-2" onclick="loadServiceIntoEntryForm(${r.no})" title="Edit / Add Entry">
                <span class="material-symbols-outlined" style="font-size:14px;">edit</span>
              </button>
              ${r.entryCount > 0 ? `
                <button type="button" class="btn btn-sm btn-outline-secondary py-0 px-2" onclick="openFinanceServiceLedger(${r.no})" title="View Dated Transactions (${r.entryCount})">
                  <span class="material-symbols-outlined" style="font-size:14px;">list_alt</span>
                </button>
              ` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  const totalLabel = isFiltered
    ? `Filtered Total (${visibleRows.length} of 36 Services)`
    : `Total (${totals.activeServicesCount}/36 Active Services)`;

  tfoot.innerHTML = `
    <tr class="fin-grand-total-row">
      <td colspan="2" class="text-end fw-bold">${totalLabel}</td>
      <td class="text-end font-monospace fw-bold ${kpi === 'nssf' ? 'fin-col-highlight' : ''}">${formatKHR(displayTotals.nssf)}</td>
      <td class="text-end font-monospace fw-bold ${kpi === 'hef' ? 'fin-col-highlight' : ''}">${formatKHR(displayTotals.hef)}</td>
      <td class="text-end font-monospace fw-bold ${kpi === 'direct_acleda' ? 'fin-col-highlight' : ''}">${formatKHR(displayTotals.directCash)}</td>
      <td class="text-end font-monospace fw-bold ${kpi === 'direct_acleda' ? 'fin-col-highlight' : ''}">${formatKHR(displayTotals.acleda)}</td>
      <td class="text-end font-monospace fw-bold ${kpi === 'exempted' ? 'fin-col-highlight' : ''}">${formatKHR(displayTotals.exempted)}</td>
      <td class="text-end font-monospace fw-bold fin-total-col">${formatKHR(displayTotals.total1to5)}</td>
      <td class="text-center small text-muted">Auto</td>
    </tr>
    <tr class="table-light" style="font-size:11.5px;">
      <td colspan="9" class="text-end text-secondary py-1 px-3">
        ${isFiltered ? `Full Period Grand Total (1–5): <strong class="text-secondary font-monospace">${formatKHR(totals.total1to5)} KHR</strong> &nbsp;|&nbsp; ` : ''}
        Net Collectible Revenue (Cols 1–4 excl. Exempted): <strong class="text-dark font-monospace">${formatKHR(displayTotals.total1to4)} KHR</strong>
        &nbsp;|&nbsp; Exempted Waivers (Col 5): <strong class="text-dark font-monospace">${formatKHR(displayTotals.exempted)} KHR</strong>
        &nbsp;|&nbsp; Auto-Sum All 5 Categories (Cols 1–5): <strong class="text-primary font-monospace">${formatKHR(displayTotals.total1to5)} KHR</strong>
      </td>
    </tr>
  `;
}

window.resetFinancePreviewFilters = function() {
  FinanceState.kpiFilter = 'all';
  FinanceState.onlyActiveRows = false;
  FinanceState.tableSearch = '';
  const onlyActiveCheck = document.getElementById('finOnlyActiveCheck');
  if (onlyActiveCheck) onlyActiveCheck.checked = false;
  const tableSearch = document.getElementById('finTableSearchInput');
  if (tableSearch) tableSearch.value = '';
  updateFinanceKpiCardActiveState();
  renderFinancePreviewTable();
};

window.onFinanceTableRowClick = function(serviceNo) {
  if (FinanceState.reportPeriod === 'day') {
    FinanceState.entryDate = FinanceState.reportDay;
  }
  loadServiceIntoEntryForm(serviceNo);
};

window.loadServiceIntoEntryForm = function(serviceNo) {
  if (FinanceState.reportPeriod === 'day') {
    FinanceState.entryDate = FinanceState.reportDay;
  } else {
    // If the service has a single entry in the current report period, load its date for convenient editing
    const { rows } = aggregateFinanceReport();
    const row = rows.find(r => r.no === Number(serviceNo));
    if (row && row.entries.length > 0) {
      FinanceState.entryDate = row.entries[0].date;
      FinanceState.editingEntryId = row.entries[0].id;
    } else {
      FinanceState.editingEntryId = null;
    }
  }
  FinanceState.selectedServiceNo = Number(serviceNo);
  updateServiceInputDisplay();
  syncEntryFormContext();
  openFinanceEntryModal();
  const nssfInput = document.getElementById('finInputNssf');
  if (nssfInput) {
    setTimeout(() => nssfInput.focus(), 180);
  }
};

// ============================================================================
// Service Transaction Ledger Modal (Inspect / Edit / Delete dated rows)
// ============================================================================
window.openFinanceServiceLedger = function(serviceNo) {
  const modal = document.getElementById('financeLedgerModal');
  const body = document.getElementById('financeLedgerModalBody');
  const titleEl = document.getElementById('financeLedgerModalTitle');
  if (!modal || !body) return;

  const { rows } = aggregateFinanceReport();
  const row = rows.find(r => r.no === Number(serviceNo));
  if (!row) return;

  if (titleEl) {
    titleEl.textContent = `${row.code}. ${row.nameKh} (${row.nameEn})`;
  }

  const labels = getFinancePeriodLabel(false);
  if (row.entries.length === 0) {
    body.innerHTML = `<p class="text-muted text-center py-3">No transactions recorded in ${labels.en}.</p>`;
  } else {
    const trs = row.entries.map(e => {
      const m = deriveFinanceDateMeta(e.date);
      const sum = parseKHRInput(e.nssf) + parseKHRInput(e.hef) + parseKHRInput(e.directCash) + parseKHRInput(e.acleda) + parseKHRInput(e.exempted);
      return `
        <tr>
          <td class="fw-semibold font-monospace">${m.ddmmyyyy}</td>
          <td class="text-end font-monospace">${formatKHRCell(e.nssf)}</td>
          <td class="text-end font-monospace">${formatKHRCell(e.hef)}</td>
          <td class="text-end font-monospace">${formatKHRCell(e.directCash)}</td>
          <td class="text-end font-monospace">${formatKHRCell(e.acleda)}</td>
          <td class="text-end font-monospace">${formatKHRCell(e.exempted)}</td>
          <td class="text-end font-monospace fw-bold text-primary">${formatKHR(sum)}</td>
          <td class="small text-muted">${e.note || '-'}</td>
          <td class="text-center">
            <button type="button" class="btn btn-sm btn-outline-primary py-0 px-2" onclick="editFinanceEntryById('${e.id}')">Edit</button>
            <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="deleteFinanceEntryById('${e.id}', ${row.no})">Del</button>
          </td>
        </tr>
      `;
    }).join('');

    body.innerHTML = `
      <div class="mb-2 small text-muted">Showing <strong>${row.entries.length}</strong> entry/entries for <strong>${labels.en}</strong></div>
      <div class="table-responsive">
        <table class="table table-sm table-bordered align-middle mb-0" style="font-size:12.5px;">
          <thead class="table-light">
            <tr>
              <th>Date</th>
              <th class="text-end">NSSF (ប.ស.ស)</th>
              <th class="text-end">HEF (ម.និធិសមធម៌)</th>
              <th class="text-end">Direct</th>
              <th class="text-end">ACLEDA</th>
              <th class="text-end">Exempted</th>
              <th class="text-end">Total (KHR)</th>
              <th>Note</th>
              <th class="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>${trs}</tbody>
        </table>
      </div>
    `;
  }

  modal.classList.add('open');
};

window.editFinanceEntryById = function(entryId) {
  const entry = FinanceData.getEntries().find(e => e.id === entryId);
  if (!entry) return;
  closeModal('financeLedgerModal');

  FinanceState.appendMode = false;
  const appendCheck = document.getElementById('finAppendModeCheck');
  if (appendCheck) appendCheck.checked = false;

  FinanceState.entryDate = entry.date;
  FinanceState.selectedServiceNo = Number(entry.serviceNo);
  FinanceState.editingEntryId = entry.id;
  updateServiceInputDisplay();
  syncEntryFormContext();
  openFinanceEntryModal();
  const nssfInput = document.getElementById('finInputNssf');
  if (nssfInput) {
    setTimeout(() => nssfInput.focus(), 180);
  }
};

window.deleteFinanceEntryById = function(entryId, serviceNo) {
  if (!confirm(t('confirmDelete'))) return;
  const entries = FinanceData.getEntries().filter(e => e.id !== entryId);
  FinanceData.saveEntries(entries);
  showToast('Revenue entry deleted.', 'info');
  renderFinanceView();
  if (typeof refreshFinanceExpenseFromRevenue === 'function') {
    refreshFinanceExpenseFromRevenue();
  }
  openFinanceServiceLedger(serviceNo);
};

// ============================================================================
// Approval & Sign-Off Metadata
// ============================================================================
function getCurrentApprovalRecord() {
  const key = getFinanceActiveReportKey();
  const approvals = FinanceData.getApprovals();
  if (!approvals[key]) {
    return {
      preparedBy: getFinanceActiveUserLabel(),
      reportDateIso: getFinanceTodayISO(),
      verifiedStatus: 'pending',
      verifiedBy: '',
      verifiedAt: '',
      approvedStatus: 'pending',
      approvedBy: '',
      approvedAt: ''
    };
  }
  return approvals[key];
}

function renderFinanceSignOff() {
  const rec = getCurrentApprovalRecord();
  const todayMeta = deriveFinanceDateMeta(rec.reportDateIso || getFinanceTodayISO());

  const locDateEl = document.getElementById('finSignLocationDate');
  if (locDateEl) {
    locDateEl.textContent = `សៀមរាប, ថ្ងៃទី ${toKhmerDigits(todayMeta.day)} ខែ ${toKhmerDigits(todayMeta.month)} ឆ្នាំ ${toKhmerDigits(todayMeta.year)} (${todayMeta.ddmmyyyy})`;
  }

  const prepEl = document.getElementById('finSignPreparedBy');
  if (prepEl) {
    prepEl.textContent = getFinanceActiveUserLabel();
  }

  const verBadge = document.getElementById('finSignVerifiedStatus');
  const verMeta = document.getElementById('finSignVerifiedMeta');
  const verBtn = document.getElementById('finBtnVerify');
  const isVerified = rec.verifiedStatus === 'verified';
  if (verBadge) {
    verBadge.className = `badge ${isVerified ? 'bg-success' : 'bg-warning text-dark'}`;
    verBadge.textContent = isVerified ? t('financeStatusVerified') : t('financeStatusPending');
  }
  if (verMeta) {
    verMeta.textContent = isVerified ? `${rec.verifiedBy} (${rec.verifiedAt})` : 'Awaiting Chief Accountant verification';
  }

  const appBadge = document.getElementById('finSignApprovedStatus');
  const appMeta = document.getElementById('finSignApprovedMeta');
  const appBtn = document.getElementById('finBtnApprove');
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

window.toggleFinanceVerify = function() {
  const role = typeof AppState !== 'undefined' ? AppState.role : 'admin';
  if (role !== 'management' && role !== 'admin') {
    showToast('Switch role to Management or Administrator to verify financial reports.', 'warning');
    return;
  }
  const key = getFinanceActiveReportKey();
  const approvals = FinanceData.getApprovals();
  const rec = getCurrentApprovalRecord();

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
  approvals[key] = rec;
  FinanceData.saveApprovals(approvals);
  renderFinanceSignOff();
  showToast(rec.verifiedStatus === 'verified' ? 'Report verified by Chief Accountant!' : 'Verification removed.', 'success');
};

window.toggleFinanceApprove = function() {
  const role = typeof AppState !== 'undefined' ? AppState.role : 'admin';
  if (role !== 'admin') {
    showToast('Switch role to Administrator to perform Hospital Director approval.', 'warning');
    return;
  }
  const key = getFinanceActiveReportKey();
  const approvals = FinanceData.getApprovals();
  const rec = getCurrentApprovalRecord();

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
  approvals[key] = rec;
  FinanceData.saveApprovals(approvals);
  renderFinanceSignOff();
  showToast(rec.approvedStatus === 'approved' ? 'Report officially approved by Hospital Director!' : 'Approval removed.', 'success');
};

// ============================================================================
// CSV Export & Official A4 Cambodian Government Report Print / PDF
// ============================================================================
window.exportFinanceToCSV = function() {
  const { rows, totals } = aggregateFinanceReport();
  const labels = getFinancePeriodLabel(false);

  // UTF-8 BOM ensures Khmer script renders properly in Excel
  let csv = '\uFEFF';
  csv += `"Siem Reap Provincial Referral Hospital - ${labels.en}"\n`;
  csv += 'No.,Service Name (Khmer),Service Name (English),NSSF (KHR),HEF (KHR),Direct Patient (KHR),ACLEDA Direct (KHR),Exempted (KHR),Row Total Auto-Sum 1-5 (KHR),Collectible 1-4 (KHR)\n';

  rows.forEach(r => {
    csv += [
      r.no,
      `"${r.nameKh.replace(/"/g, '""')}"`,
      `"${r.nameEn.replace(/"/g, '""')}"`,
      r.nssf,
      r.hef,
      r.directCash,
      r.acleda,
      r.exempted,
      r.total1to5,
      r.total1to4
    ].join(',') + '\n';
  });

  csv += [
    '"Total"',
    '"សរុប"',
    '"Grand Total"',
    totals.nssf,
    totals.hef,
    totals.directCash,
    totals.acleda,
    totals.exempted,
    totals.total1to5,
    totals.total1to4
  ].join(',') + '\n';

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SRPH_Revenue_Report_${getFinanceActiveReportKey().replace(':', '_')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Exported ${labels.en} to CSV!`, 'success');
};

window.openFinanceA4Preview = function() {
  window.FinanceA4PreviewContext = 'revenue';
  const modal = document.getElementById('financeA4Modal');
  const sheet = document.getElementById('financeA4SheetContent');
  if (!modal || !sheet) return;

  const { rows, totals } = aggregateFinanceReport();
  const labels = getFinancePeriodLabel(true);
  const approval = getCurrentApprovalRecord();
  const signDateMeta = deriveFinanceDateMeta(getFinanceTodayISO());

  const rowsHtml = rows.map(r => `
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

  const verifiedStamp = approval.verifiedStatus === 'verified'
    ? `<div class="a4-stamp a4-stamp-verified">✓ បានពិនិត្យត្រឹមត្រូវ<br><small>${approval.verifiedBy} (${approval.verifiedAt})</small></div>`
    : `<div class="a4-sig-space"></div>`;

  const approvedStamp = approval.approvedStatus === 'approved'
    ? `<div class="a4-stamp a4-stamp-approved">✓ បានឃើញ និង ឯកភាព<br><small>${approval.approvedBy} (${approval.approvedAt})</small></div>`
    : `<div class="a4-sig-space"></div>`;

  sheet.innerHTML = `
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
          <div class="a4-report-main-title">របាយការណ៍ ចំណូលថវិកាហិរញ្ញប្បទាន</div>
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
        <tbody>
          ${rowsHtml}
        </tbody>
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

      <div class="a4-auto-note">
        * កំណត់សម្គាល់ស្វ័យប្រវត្តិ (Auto-Sum ១–៥)៖ ចំណូលសរុប = ${formatKHR(totals.total1to5)} រៀល | ចំណូលប្រមូលបានជាក់ស្តែង (១–៤) = ${formatKHR(totals.total1to4)} រៀល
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
  `;

  modal.classList.add('open');
};

window.printFinanceA4 = function() {
  const modal = document.getElementById('financeA4Modal');
  if (!modal || !modal.classList.contains('open')) {
    openFinanceA4Preview();
  }
  document.body.classList.add('printing-finance-a4');
  setTimeout(() => {
    window.print();
    setTimeout(() => {
      document.body.classList.remove('printing-finance-a4');
    }, 300);
  }, 150);
};
