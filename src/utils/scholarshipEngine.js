export const DEFAULT_LPU_RULES = [
  // LPUNEST Slabs
  {
    id: 'lpu-nest-cat1',
    name: 'LPUNEST Category 1',
    criterion: 'lpunest',
    tierLabel: 'Category 1 (Top Bracket)',
    minScore: 90,
    maxScore: 100,
    waiverPercentage: 50,
    isActive: true,
    description: 'Candidates scoring 90% or above in LPUNEST entrance examination.',
  },
  {
    id: 'lpu-nest-cat2',
    name: 'LPUNEST Category 2',
    criterion: 'lpunest',
    tierLabel: 'Category 2 (Merit Bracket)',
    minScore: 80,
    maxScore: 89.99,
    waiverPercentage: 40,
    isActive: true,
    description: 'Candidates scoring between 80% and 89.9% in LPUNEST.',
  },
  {
    id: 'lpu-nest-cat3',
    name: 'LPUNEST Category 3',
    criterion: 'lpunest',
    tierLabel: 'Category 3 (Qualifying Bracket)',
    minScore: 70,
    maxScore: 79.99,
    waiverPercentage: 30,
    isActive: true,
    description: 'Candidates scoring between 70% and 79.9% in LPUNEST.',
  },
  // 12th Board Slabs
  {
    id: 'board-cat1',
    name: '12th Board 95%+',
    criterion: 'twelfth',
    tierLabel: 'Class 12th Elite',
    minScore: 95,
    maxScore: 100,
    waiverPercentage: 45,
    isActive: true,
    description: 'Aggregating 95% or higher in CBSE, ICSE, or State Qualifying Board.',
  },
  {
    id: 'board-cat2',
    name: '12th Board 90-94.9%',
    criterion: 'twelfth',
    tierLabel: 'Class 12th Distinction',
    minScore: 90,
    maxScore: 94.99,
    waiverPercentage: 35,
    isActive: true,
    description: 'Aggregating 90% to 94.9% in Qualifying Board examination.',
  },
  {
    id: 'board-cat3',
    name: '12th Board 80-89.9%',
    criterion: 'twelfth',
    tierLabel: 'Class 12th First Division',
    minScore: 80,
    maxScore: 89.99,
    waiverPercentage: 25,
    isActive: true,
    description: 'Aggregating 80% to 89.9% in Qualifying Board examination.',
  },
  {
    id: 'board-cat4',
    name: '12th Board 70-79.9%',
    criterion: 'twelfth',
    tierLabel: 'Class 12th Merit Pass',
    minScore: 70,
    maxScore: 79.99,
    waiverPercentage: 15,
    isActive: true,
    description: 'Aggregating 70% to 79.9% in Qualifying Board examination.',
  },
  // Special Quotas
  {
    id: 'quota-defence',
    name: 'Defence / CAPF Personnel Wards',
    criterion: 'quota',
    tierLabel: 'Defence Wards Scheme',
    minScore: 1,
    maxScore: 1,
    waiverPercentage: 20,
    quotaCategory: 'Defence / CAPF',
    isActive: true,
    description: 'Special reservation and fee concession for wards of serving and retired defence/paramilitary personnel.',
  },
  {
    id: 'quota-girl-child',
    name: 'Single Girl Child Concession',
    criterion: 'quota',
    tierLabel: 'Beti Padhao Scheme',
    minScore: 1,
    maxScore: 1,
    waiverPercentage: 10,
    quotaCategory: 'Single Girl Child',
    isActive: true,
    description: 'Encouraging higher education for families with a single female child.',
  },
  {
    id: 'quota-orphan',
    name: 'Orphan Support Scholarship',
    criterion: 'quota',
    tierLabel: 'Humanitarian Quota',
    minScore: 1,
    maxScore: 1,
    waiverPercentage: 50,
    quotaCategory: 'Orphan',
    isActive: true,
    description: 'Comprehensive financial relief for students without parents.',
  },
  {
    id: 'quota-pwd',
    name: 'Persons with Disabilities (PwD)',
    criterion: 'quota',
    tierLabel: 'Divyangjan Support',
    minScore: 1,
    maxScore: 1,
    waiverPercentage: 20,
    quotaCategory: 'PwD',
    isActive: true,
    description: 'Concession for applicants with benchmark disability (40% or above certified).',
  },
  // Sports Achievements
  {
    id: 'sports-international',
    name: 'International Sports Representation',
    criterion: 'sports',
    tierLabel: 'International Athlete',
    minScore: 1,
    maxScore: 1,
    waiverPercentage: 50,
    quotaCategory: 'International',
    isActive: true,
    description: 'Represented country in officially recognized Olympic / Asian / Commonwealth federations.',
  },
  {
    id: 'sports-national',
    name: 'National Sports Medalist',
    criterion: 'sports',
    tierLabel: 'National Athlete',
    minScore: 1,
    maxScore: 1,
    waiverPercentage: 30,
    quotaCategory: 'National',
    isActive: true,
    description: 'Participation or medal in SGFI / AIU National Games.',
  },
  {
    id: 'sports-state',
    name: 'State Level Sports Champion',
    criterion: 'sports',
    tierLabel: 'State Athlete',
    minScore: 1,
    maxScore: 1,
    waiverPercentage: 20,
    quotaCategory: 'State',
    isActive: true,
    description: 'First or second position in official State Championship.',
  },
  // Financial EWS
  {
    id: 'income-ews-1',
    name: 'EWS Under ₹2.5 LPA',
    criterion: 'income',
    tierLabel: 'Economically Weaker Section Tier 1',
    minScore: 0,
    maxScore: 250000,
    waiverPercentage: 15,
    isActive: true,
    description: 'Verified family annual income below ₹2,50,000.',
  },
  {
    id: 'income-ews-2',
    name: 'EWS ₹2.5 - ₹5 LPA',
    criterion: 'income',
    tierLabel: 'Economically Weaker Section Tier 2',
    minScore: 250001,
    maxScore: 500000,
    waiverPercentage: 10,
    isActive: true,
    description: 'Verified family annual income between ₹2,50,001 and ₹5,00,000.',
  },
];

export const PROGRAM_TUITION_FEES = {
  'B.Tech Computer Science and Engineering': 140000,
  'B.Tech Artificial Intelligence & Data Science': 140000,
  'B.Tech Electronics & Communication': 120000,
  'Bachelor of Business Administration (BBA)': 95000,
  'Master of Business Administration (MBA)': 190000,
  'Bachelor of Pharmacy (B.Pharm)': 110000,
  'Bachelor of Design (B.Des)': 125000,
  'B.Sc (Hons.) Agriculture': 105000,
};

export function calculateScholarship(data, rules = DEFAULT_LPU_RULES) {
  const programName = data.program || 'B.Tech Computer Science and Engineering';
  const baseFee = PROGRAM_TUITION_FEES[programName] || 140000;
  const policyCap = 50; // University general merit cap

  const factors = [];

  // 1. Check LPUNEST Rule
  const activeLpunestRules = rules
    .filter((r) => r.isActive && r.criterion === 'lpunest')
    .sort((a, b) => b.waiverPercentage - a.waiverPercentage);

  let lpunestMatch = activeLpunestRules.find(
    (r) => data.lpunestScore >= r.minScore && data.lpunestScore <= r.maxScore
  );
  if (lpunestMatch) {
    factors.push({
      factorName: lpunestMatch.name,
      categoryType: 'entrance',
      achievedValue: `${data.lpunestScore}/100`,
      waiverPercentage: lpunestMatch.waiverPercentage,
      isPrimaryAward: false,
      remarks: `LPUNEST Score: ${data.lpunestScore}% qualifies for ${lpunestMatch.tierLabel}`,
    });
  }

  // 2. Check 12th Board Rule
  const activeTwelfthRules = rules
    .filter((r) => r.isActive && r.criterion === 'twelfth')
    .sort((a, b) => b.waiverPercentage - a.waiverPercentage);

  let twelfthMatch = activeTwelfthRules.find(
    (r) => data.twelfthMarks >= r.minScore && data.twelfthMarks <= r.maxScore
  );
  if (twelfthMatch) {
    factors.push({
      factorName: twelfthMatch.name,
      categoryType: 'academic',
      achievedValue: `${data.twelfthMarks}%`,
      waiverPercentage: twelfthMatch.waiverPercentage,
      isPrimaryAward: false,
      remarks: `Class 12th aggregate: ${data.twelfthMarks}% qualifies for ${twelfthMatch.tierLabel}`,
    });
  }

  // 3. Check Special Quota
  if (data.specialQuota && data.specialQuota !== 'None') {
    const quotaMatch = rules.find(
      (r) => r.isActive && r.criterion === 'quota' && r.quotaCategory === data.specialQuota
    );
    if (quotaMatch) {
      factors.push({
        factorName: quotaMatch.name,
        categoryType: 'quota',
        achievedValue: data.specialQuota,
        waiverPercentage: quotaMatch.waiverPercentage,
        isPrimaryAward: false,
        remarks: `${data.specialQuota} provides ${quotaMatch.waiverPercentage}% fee concession`,
      });
    }
  }

  // 4. Check Sports Achievement
  if (data.sportsAchievement && data.sportsAchievement !== 'None') {
    const sportsMatch = rules.find(
      (r) => r.isActive && r.criterion === 'sports' && r.quotaCategory === data.sportsAchievement
    );
    if (sportsMatch) {
      factors.push({
        factorName: sportsMatch.name,
        categoryType: 'sports',
        achievedValue: `${data.sportsAchievement} Level`,
        waiverPercentage: sportsMatch.waiverPercentage,
        isPrimaryAward: false,
        remarks: `Recognized ${data.sportsAchievement} sports representation yields ${sportsMatch.waiverPercentage}% concession`,
      });
    }
  }

  // 5. Check EWS / Income
  if (data.annualFamilyIncome !== undefined && data.annualFamilyIncome > 0) {
    const incomeMatch = rules.find(
      (r) =>
        r.isActive &&
        r.criterion === 'income' &&
        data.annualFamilyIncome >= r.minScore &&
        data.annualFamilyIncome <= r.maxScore
    );
    if (incomeMatch) {
      factors.push({
        factorName: incomeMatch.name,
        categoryType: 'income',
        achievedValue: `₹${(data.annualFamilyIncome / 100000).toFixed(1)} LPA`,
        waiverPercentage: incomeMatch.waiverPercentage,
        isPrimaryAward: false,
        remarks: `Income grant of ${incomeMatch.waiverPercentage}% for family income below threshold`,
      });
    }
  }

  // LPU Policy Best-Fit Calculation
  let highestPercentage = 0;
  let bestFactorName = 'None';

  if (factors.length > 0) {
    const sorted = [...factors].sort((a, b) => b.waiverPercentage - a.waiverPercentage);
    highestPercentage = sorted[0].waiverPercentage;
    bestFactorName = sorted[0].factorName;
    sorted[0].isPrimaryAward = true;
  }

  const finalPercentage = Math.min(highestPercentage, policyCap);
  const discountAmount = Math.round((baseFee * finalPercentage) / 100);
  const netPayableFee = baseFee - discountAmount;
  const annualSavings = discountAmount * 2;

  return {
    baseFee,
    finalPercentage,
    bestFactor: bestFactorName,
    discountAmount,
    netPayableFee,
    annualSavings,
    factors,
    retentionRules: {
      minCgpa: 7.5,
      maxBacklogs: 0,
      minAttendance: 75,
    },
    policyCapPercentage: policyCap,
  };
}

