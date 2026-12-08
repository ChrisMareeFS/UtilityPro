// Municipal Tariffs for South Africa 2026/27
// 8 Metro Municipalities - VAT Inclusive Unless Noted
// Last Updated: July 2026 - Approved municipal budgets & NERSA approved tariffs


export interface TariffBlock {
  min: number;
  max: number | null; // null means unlimited
  rate: number;
  dischargeFactor?: number; // for sanitation
}

export interface MunicipalTariff {
  municipality: string;
  province: string;
  code: string;
  electricity: {
    blocks: TariffBlock[];
    fixedCharge: number; // Default/single phase fixed charge
    fixedChargeSingle?: number; // Single phase fixed charge
    fixedChargeThree?: number; // Three phase fixed charge
    currency: string;
    description: string;
  };
  water: {
    blocks: TariffBlock[];
    networkAccessCharge: number;
    currency: string;
    description: string;
  };
  sanitation: {
    blocks: TariffBlock[];
    networkAccessCharge: number;
    currency: string;
    description: string;
  };
  propertyRates?: {
    residential: number;
    commercial: number;
    industrial: number;
    agricultural: number;
  };
  /** Annual value excluded from rates (statutory R15 000 + municipal residential rebate) */
  ratesFreeValue?: number;
  /** How rates are billed: "daily" = value x rate ÷ 365 x days (Cape Town); default monthly ÷ 12 */
  ratesBilling?: "daily" | "monthly";
  /** Extra explanation of the rates formula for the AI assistant */
  ratesNote?: string;
  lastUpdated: string;
  source: string;
}

export const municipalTariffs2025: MunicipalTariff[] = [
  {
    municipality: "Buffalo City Metropolitan Municipality",
    province: "Eastern Cape",
    code: "buffalo-city",
    electricity: {
      blocks: [
        { min: 0, max: 150, rate: 3.57 },
        { min: 151, max: 300, rate: 4.01 },
        { min: 301, max: 450, rate: 4.44 },
        { min: 451, max: null, rate: 4.89 }
      ],
      fixedCharge: 187.76,
      fixedChargeSingle: 187.76,
      fixedChargeThree: 346.63,
      currency: "R",
      description: "Domestic Prepaid, Inclining Block (VAT inc) - 11.10% increase for 2026/27"
    },
    water: {
      blocks: [
        { min: 0, max: 6, rate: 31.15 },
        { min: 7, max: 15, rate: 39.11 },
        { min: 16, max: 30, rate: 55.03 },
        { min: 31, max: null, rate: 73.45 }
      ],
      networkAccessCharge: 146.25,
      currency: "R",
      description: "Domestic, Inclining Block (VAT inc) - 8.33% increase for 2026/27. Free for indigent 0-6 kL"
    },
    sanitation: {
      blocks: [
        { min: 0, max: 6, rate: 24.92 },
        { min: 7, max: 15, rate: 31.31 },
        { min: 16, max: 30, rate: 44.03 },
        { min: 31, max: null, rate: 58.77 }
      ],
      networkAccessCharge: 117.00,
      currency: "R",
      description: "80% of water rate (VAT inc) - 2026/27"
    },
    propertyRates: {
      residential: 0.0073022,
      commercial: 0.0146044,
      industrial: 0.0146044,
      agricultural: 0.0018256
    },
    ratesFreeValue: 15000,
    lastUpdated: "2026-07-01",
    source: "Buffalo City 2026/27 approved tariffs (Council 31 March 2026, effective 1 July 2026)"
  },
  {
    municipality: "City of Cape Town",
    province: "Western Cape", 
    code: "city-of-cape-town",
    electricity: {
      blocks: [
        { min: 0, max: 600, rate: 4.14 },
        { min: 601, max: null, rate: 4.94 }
      ],
      fixedCharge: 75.10,
      fixedChargeSingle: 75.10,
      fixedChargeThree: 138.93,
      currency: "R",
      description: "Residential Domestic tariff 2026/27 (VAT inc) - R4.14/kWh up to 600 kWh, R4.94/kWh above. Home User fixed charge is R424.30/month"
    },
    water: {
      blocks: [
        { min: 0, max: 6, rate: 26.27 },
        { min: 6.01, max: 10.5, rate: 36.09 },
        { min: 10.51, max: 35, rate: 53.96 },
        { min: 35.01, max: null, rate: 104.08 }
      ],
      networkAccessCharge: 21.60,
      currency: "R",
      description: "Residential Standard 2026/27 (VAT inc) - Indigent: 0-6kL free. Fixed charges vary by property value"
    },
    sanitation: {
      blocks: [
        { min: 0, max: 4.2, rate: 19.20 },
        { min: 4.21, max: 7.35, rate: 26.38 },
        { min: 7.36, max: 24.5, rate: 40.74 },
        { min: 24.51, max: 35, rate: 67.00 },
        { min: 35.01, max: null, rate: 67.00 }
      ],
      networkAccessCharge: 16.20,
      currency: "R",
      description: "Tiered sanitation on 70% of water consumption (capped at 35 kL sewage/month) 2026/27 (VAT inc)"
    },
    propertyRates: {
      residential: 0.00701,
      commercial: 0.018413,
      industrial: 0.012276,
      agricultural: 0.002171
    },
    // R15 000 statutory reduction + R605 000 additional residential rebate credit (as billed on 2026/27 statements)
    ratesFreeValue: 620000,
    ratesBilling: "daily",
    ratesNote:
      "Cape Town bills property rates DAILY, not as a fixed monthly amount. Formula per statement line: rateable value x rate-in-rand ÷ 365 x number of days in the billing period. Rateable portion = municipal valuation - R15 000 statutory reduction. Then an 'Additional rebate credit' is deducted on a further R605 000 of value at the same rate ÷ 365 x days. Residential rate-in-rand 2026/27 = 0.0070100. Worked example (real statement, 28 days): valuation R3 600 000 - R15 000 = R3 585 000 @ 0.0070100 ÷ 365 x 28 = R1 927.85; rebate R605 000 @ 0.0070100 ÷ 365 x 28 = -R325.34; net rates R1 602.51. Rates are zero-rated for VAT. The amount changes month to month purely because the number of days changes (28–33), so never compare to a flat monthly figure — always use the days printed on the statement.",
    lastUpdated: "2026-09-26",
    source: "City of Cape Town 2026/27 rates as billed on statements (0.0070100 rate-in-rand, daily pro-rata)"
  },
  {
    municipality: "City of Ekurhuleni",
    province: "Gauteng",
    code: "city-of-ekurhuleni", 
    electricity: {
      blocks: [
        { min: 0, max: 600, rate: 3.54 },
        { min: 601, max: 700, rate: 5.54 },
        { min: 701, max: null, rate: 14.35 }
      ],
      fixedCharge: 178.65,
      fixedChargeSingle: 178.65,
      fixedChargeThree: 338.27,
      currency: "R", 
      description: "Residential Prepaid 2026/27 (VAT inc) - up to 9.01% increase. Penalty block above 700 kWh. Indigent A1: 50 kWh free"
    },
    water: {
      blocks: [
        { min: 0, max: 6, rate: 25.14 },
        { min: 7, max: 20, rate: 35.24 },
        { min: 21, max: 35, rate: 50.34 },
        { min: 36, max: null, rate: 69.21 }
      ],
      networkAccessCharge: 188.70,
      currency: "R",
      description: "Domestic, Inclining Block 2026/27 (VAT inc) - ~11% increase. 6 kL/month free for registered indigents"
    },
    sanitation: {
      blocks: [
        { min: 0, max: 6, rate: 20.86 },
        { min: 7, max: 20, rate: 29.20 },
        { min: 21, max: 35, rate: 41.77 },
        { min: 36, max: null, rate: 57.43 }
      ],
      networkAccessCharge: 147.36,
      currency: "R",
      description: "85% of water rate 2026/27 (VAT inc) - ~8.35% increase. 6 kL free wastewater for indigents"
    },
    propertyRates: {
      residential: 0.01169,
      commercial: 0.02338,
      industrial: 0.02338,
      agricultural: 0.002923
    },
    ratesFreeValue: 150000,
    lastUpdated: "2026-07-01",
    source: "City of Ekurhuleni 2026/27 tariff schedules (approved 28 May 2026, effective 1 July 2026)"
  },
  {
    municipality: "City of Johannesburg",
    province: "Gauteng",
    code: "city-of-johannesburg",
    electricity: {
      blocks: [
        { min: 0, max: 200, rate: 3.34 },
        { min: 201, max: 400, rate: 3.68 },
        { min: 401, max: 600, rate: 4.02 },
        { min: 601, max: null, rate: 4.37 }
      ],
      fixedCharge: 241.50,
      fixedChargeSingle: 241.50,
      fixedChargeThree: 446.78,
      currency: "R",
      description: "City Power Domestic 2026/27, Inclining Block (VAT inc) - 8.63% increase, R241.50 monthly service charge. NOTE: on the statement the kWh rates are VAT-EXCLUSIVE (VAT is added once at the end), the block limits are pro-rated to the exact number of days in the reading period (a 22-day period gets 22/30.4 of each block), and there are TWO fixed charges: a monthly Service charge and a monthly Network charge"
    },
    water: {
      blocks: [
        { min: 0, max: 6, rate: 0.00 },
        { min: 7, max: 10, rate: 16.81 },
        { min: 11, max: 15, rate: 22.30 },
        { min: 16, max: 20, rate: 33.02 },
        { min: 21, max: 30, rate: 46.14 },
        { min: 31, max: 40, rate: 62.61 },
        { min: 41, max: null, rate: 76.86 }
      ],
      networkAccessCharge: 84.20,
      currency: "R", 
      description: "Residential 7-Block Tariff 2026/27 (VAT inc) - 12.5% increase, 0-6 kL free basic allocation"
    },
    sanitation: {
      blocks: [
        { min: 0, max: 6, rate: 0.00 },
        { min: 7, max: 10, rate: 14.93 },
        { min: 11, max: 15, rate: 19.80 },
        { min: 16, max: 20, rate: 29.33 },
        { min: 21, max: 30, rate: 40.97 },
        { min: 31, max: 40, rate: 55.60 },
        { min: 41, max: null, rate: 68.25 }
      ],
      networkAccessCharge: 74.77,
      currency: "R",
      description: "90% of water rate 2026/27 (VAT inc) - 11% increase, 7-Block structure matching water"
    },
    propertyRates: {
      residential: 0.009455,
      commercial: 0.023637,
      industrial: 0.023637,
      agricultural: 0.002364
    },
    ratesFreeValue: 200000,
    lastUpdated: "2026-07-01",
    source: "City of Johannesburg Approved Tariffs 2026/27 (effective 1 July 2026)"
  },
  {
    municipality: "City of Tshwane",
    province: "Gauteng",
    code: "city-of-tshwane",
    electricity: {
      blocks: [
        { min: 0, max: 100, rate: 3.73 },
        { min: 101, max: 400, rate: 4.36 },
        { min: 401, max: 650, rate: 4.75 },
        { min: 651, max: null, rate: 5.12 }
      ],
      fixedCharge: 163.88,
      fixedChargeSingle: 163.88,
      fixedChargeThree: 304.44,
      currency: "R",
      description: "Residential Prepaid 2026/27, 4-Block Tariff (VAT inc) - 8.8% average increase, R142.50 ex-VAT monthly fixed charge"
    },
    water: {
      blocks: [
        { min: 0, max: 9, rate: 0.00 },
        { min: 10, max: 18, rate: 39.61 },
        { min: 19, max: 30, rate: 53.60 },
        { min: 31, max: 42, rate: 61.74 },
        { min: 43, max: 60, rate: 66.02 },
        { min: 61, max: null, rate: 70.69 }
      ],
      networkAccessCharge: 224.09,
      currency: "R",
      description: "Domestic, Inclining Block 2026/27 (VAT inc) - 10% increase, Free 0-9 kL for all residential, Network Access Charge R224.09"
    },
    sanitation: {
      blocks: [
        { min: 0, max: 9, rate: 0.00, dischargeFactor: 0.98 },
        { min: 10, max: 12, rate: 24.66, dischargeFactor: 0.90 },
        { min: 13, max: 18, rate: 24.66, dischargeFactor: 0.75 },
        { min: 19, max: 24, rate: 24.66, dischargeFactor: 0.60 },
        { min: 25, max: 30, rate: 24.66, dischargeFactor: 0.52 },
        { min: 31, max: 42, rate: 24.66, dischargeFactor: 0.10 },
        { min: 43, max: null, rate: 24.66, dischargeFactor: 0.01 }
      ],
      networkAccessCharge: 113.56,
      currency: "R",
      description: "Discharge-based sanitation at R24.66/kL with varying discharge factors - 5% increase, Network Access Charge R113.56"
    },
    propertyRates: {
      residential: 0.012306,
      commercial: 0.024612,
      industrial: 0.024612,
      agricultural: 0.003077
    },
    ratesFreeValue: 150000, // VERIFIED on a real Feb 2025 Tshwane statement: R15 000 impermissible value + R135 000 residential valuation rebate
    lastUpdated: "2026-07-01",
    source: "City of Tshwane 2026/27 approved tariffs (effective 1 July 2026)"
  },
  {
    municipality: "eThekwini Metropolitan Municipality",
    province: "KwaZulu-Natal",
    code: "ethekwini",
    electricity: {
      blocks: [
        { min: 0, max: null, rate: 4.17 }
      ],
      fixedCharge: 0,
      fixedChargeSingle: 0,
      fixedChargeThree: 0,
      currency: "R",
      description: "Domestic flat rate 2026/27 - R4.1674/kWh (VAT inc) for all consumption, 9% increase. No inclining block, no fixed charge"
    },
    water: {
      blocks: [
        { min: 0, max: 9, rate: 25.69 },
        { min: 10, max: 20, rate: 35.69 },
        { min: 21, max: 35, rate: 50.00 },
        { min: 36, max: null, rate: 71.38 }
      ],
      networkAccessCharge: 0,
      currency: "R",
      description: "Domestic, Inclining Block 2026/27 (VAT inc) - 12% increase (reduced from proposed 15%). Free for indigent 0-9 kL"
    },
    sanitation: {
      blocks: [
        { min: 0, max: null, rate: 28.10 }
      ],
      networkAccessCharge: 0,
      currency: "R",
      description: "Based on water consumption 2026/27 (VAT inc) - flat rate R28.10/kL"
    },
    propertyRates: {
      residential: 0.010261,
      commercial: 0.022574,
      industrial: 0.022574,
      agricultural: 0.002565
    },
    ratesFreeValue: 120000,
    lastUpdated: "2026-07-01",
    source: "eThekwini 2026/27 adopted budget (R75.3bn, effective 1 July 2026)"
  },
  {
    municipality: "Mangaung Metropolitan Municipality",
    province: "Free State",
    code: "mangaung",
    electricity: {
      blocks: [
        { min: 0, max: 150, rate: 3.90 },
        { min: 151, max: 350, rate: 4.32 },
        { min: 351, max: null, rate: 4.73 }
      ],
      fixedCharge: 0,
      fixedChargeSingle: 0,
      fixedChargeThree: 0,
      currency: "R",
      description: "Domestic via Centlec 2026/27, Inclining Block (VAT inc) - NERSA approved 9.01% municipal increase"
    },
    water: {
      blocks: [
        { min: 0, max: 6, rate: 22.43 },
        { min: 7, max: 15, rate: 42.55 },
        { min: 16, max: 30, rate: 46.00 },
        { min: 31, max: 60, rate: 58.65 },
        { min: 61, max: null, rate: 71.30 }
      ],
      networkAccessCharge: 80.50,
      currency: "R", 
      description: "Domestic, Inclining Block 2026/27 (VAT inc, from Annexure A4) - Basic availability charge R70.00 ex-VAT"
    },
    sanitation: {
      blocks: [
        { min: 0, max: 6, rate: 21.11 },
        { min: 7, max: 20, rate: 28.79 },
        { min: 21, max: null, rate: 43.23 }
      ],
      networkAccessCharge: 0,
      currency: "R",
      description: "75% of water rate 2026/27 (VAT inc)"
    },
    propertyRates: {
      residential: 0.0102068,
      commercial: 0.0204136,
      industrial: 0.0204136,
      agricultural: 0.0025517
    },
    ratesFreeValue: 180000,
    lastUpdated: "2026-07-01",
    source: "Mangaung 2026/27 MTREF budget and Annexure A4 water tariffs (effective 1 July 2026)"
  },
  {
    municipality: "Nelson Mandela Bay Metropolitan Municipality",
    province: "Eastern Cape",
    code: "nelson-mandela-bay",
    electricity: {
      blocks: [
        { min: 0, max: 75, rate: 2.14 },
        { min: 76, max: 300, rate: 2.35 },
        { min: 301, max: 500, rate: 3.91 },
        { min: 501, max: null, rate: 4.40 }
      ],
      fixedCharge: 0,
      fixedChargeSingle: 0,
      fixedChargeThree: 128.87,
      currency: "R",
      description: "Domestic Prepaid 4-Block Tariff 2026/27 (VAT inc) - 10.95% increase. Inclining block restored by High Court order after the flat R4.50/kWh tariff was set aside. Credit meters: R128.87 fixed"
    },
    water: {
      blocks: [
        { min: 0, max: 9, rate: 24.05 },
        { min: 10, max: 20, rate: 33.66 },
        { min: 21, max: 35, rate: 48.08 },
        { min: 36, max: null, rate: 72.13 }
      ],
      networkAccessCharge: 0,
      currency: "R",
      description: "Step Tariffs, Level 0, 2026/27 (VAT inc) - 6.5% increase. 9 kL free for indigent"
    },
    sanitation: {
      blocks: [
        { min: 0, max: 9, rate: 20.44 },
        { min: 10, max: 20, rate: 28.62 },
        { min: 21, max: 35, rate: 40.87 },
        { min: 36, max: null, rate: 61.31 }
      ],
      networkAccessCharge: 0,
      currency: "R",
      description: "85% of water rate 2026/27 (VAT inc) - 6.5% increase"
    },
    propertyRates: {
      residential: 0.010469,
      commercial: 0.020938,
      industrial: 0.019362,
      agricultural: 0.002617
    },
    ratesFreeValue: 15000,
    lastUpdated: "2026-07-01",
    source: "Nelson Mandela Bay 2026/27 approved budget (June 2026) and High Court IBT restoration order"
  }
];


export const getTariffByCode = (code: string): MunicipalTariff | undefined => {
  return municipalTariffs2025.find(tariff => tariff.code === code);
};

/**
 * Monthly property rates for a municipality: (market value - rates-free value)
 * x annual rate-in-rand for the property category, billed monthly.
 */
export function calculateMonthlyPropertyRates(
  tariff: MunicipalTariff,
  propertyValue: number,
  propertyCategory = 'residential',
  /** Billing-period days; only used for metros that bill rates daily (e.g. Cape Town). */
  periodDays?: number
): number {
  const annualRate =
    tariff.propertyRates?.[propertyCategory as keyof typeof tariff.propertyRates] ??
    tariff.propertyRates?.residential ??
    0;
  if (!annualRate || !propertyValue) return 0;
  const ratesFreeValue = tariff.ratesFreeValue ?? 15000;
  const taxableValue = Math.max(0, propertyValue - ratesFreeValue);
  if (tariff.ratesBilling === 'daily') {
    const days = periodDays && periodDays > 0 ? periodDays : 365 / 12;
    return Math.round(((taxableValue * annualRate) / 365) * days * 100) / 100;
  }
  return (taxableValue * annualRate) / 12;
}

export const calculateMunicipalUtilityCost = (
  municipalityCode: string,
  electricityUsage: number,
  waterUsage: number,
  sanitationUsage?: number,
  propertyValue?: number,
  isIndigent?: boolean,
  isLifeline?: boolean,
  propertyCategory?: string,
  electricityPhase?: 'single' | 'three'
): {
  electricity: { total: number; fixed: number; variable: number };
  water: { total: number; fixed: number; variable: number };
  sanitation: { total: number; fixed: number; variable: number };
  propertyRates?: number;
  total: number;
  municipality: string;
} | null => {
  const tariff = getTariffByCode(municipalityCode);
  if (!tariff) return null;

  // Special handling for Cape Town with property value-based charges and indigent/lifeline provisions
  if (municipalityCode === 'city-of-cape-town' && propertyValue) {
    return calculateCapeTownCost(tariff, electricityUsage, waterUsage, sanitationUsage, propertyValue, isIndigent, isLifeline, propertyCategory, electricityPhase);
  }

  // Standard calculation for other municipalities
  let electricityCost = 0;
  let previousBlockMax = 0;
  
  for (const block of tariff.electricity.blocks) {
    const blockStart = previousBlockMax;
    const blockEnd = block.max || Infinity;
    
    if (electricityUsage > blockStart) {
      const usageInBlock = Math.min(electricityUsage, blockEnd) - blockStart;
      if (usageInBlock > 0) {
        electricityCost += usageInBlock * block.rate;
      }
    }
    previousBlockMax = block.max || Infinity;
  }

  let waterCost = 0;
  previousBlockMax = 0;
  
  for (const block of tariff.water.blocks) {
    const blockStart = previousBlockMax;
    const blockEnd = block.max || Infinity;
    
    if (waterUsage > blockStart) {
      const usageInBlock = Math.min(waterUsage, blockEnd) - blockStart;
      if (usageInBlock > 0) {
        waterCost += usageInBlock * block.rate;
      }
    }
    previousBlockMax = block.max || Infinity;
  }

  let sanitationCost = 0;
  const actualSanitationUsage = sanitationUsage !== undefined ? sanitationUsage : waterUsage;
  previousBlockMax = 0;
  
  // Special handling for Tshwane discharge-factor based sanitation
  if (municipalityCode === 'city-of-tshwane') {
    for (const block of tariff.sanitation.blocks) {
      const blockStart = previousBlockMax;
      const blockEnd = block.max || Infinity;
      
      if (actualSanitationUsage > blockStart) {
        const usageInBlock = Math.min(actualSanitationUsage, blockEnd) - blockStart;
        if (usageInBlock > 0) {
          const dischargeFactor = block.dischargeFactor || 1;
          sanitationCost += usageInBlock * block.rate * dischargeFactor;
        }
      }
      previousBlockMax = block.max || Infinity;
    }
  } else {
    for (const block of tariff.sanitation.blocks) {
      const blockStart = previousBlockMax;
      const blockEnd = block.max || Infinity;
      
      if (actualSanitationUsage > blockStart) {
        const usageInBlock = Math.min(actualSanitationUsage, blockEnd) - blockStart;
        if (usageInBlock > 0) {
          sanitationCost += usageInBlock * block.rate;
        }
      }
      previousBlockMax = block.max || Infinity;
    }
  }

  // Determine fixed charge based on phase
  const phase = electricityPhase || 'single';
  let electricityFixedCharge: number;
  
  if (phase === 'three' && tariff.electricity.fixedChargeThree !== undefined) {
    electricityFixedCharge = tariff.electricity.fixedChargeThree;
  } else if (phase === 'single' && tariff.electricity.fixedChargeSingle !== undefined) {
    electricityFixedCharge = tariff.electricity.fixedChargeSingle;
  } else {
    electricityFixedCharge = tariff.electricity.fixedCharge;
  }

  const electricityTotal = electricityCost + electricityFixedCharge;
  const waterTotal = waterCost + tariff.water.networkAccessCharge;
  const sanitationTotal = sanitationCost + tariff.sanitation.networkAccessCharge;
  const ratesTotal = propertyValue
    ? calculateMonthlyPropertyRates(tariff, propertyValue, propertyCategory)
    : 0;

  return {
    electricity: {
      total: electricityTotal,
      fixed: electricityFixedCharge,
      variable: electricityCost
    },
    water: {
      total: waterTotal,
      fixed: tariff.water.networkAccessCharge,
      variable: waterCost
    },
    sanitation: {
      total: sanitationTotal,
      fixed: tariff.sanitation.networkAccessCharge,
      variable: sanitationCost
    },
    propertyRates: ratesTotal,
    total: electricityTotal + waterTotal + sanitationTotal + ratesTotal,
    municipality: tariff.municipality
  };
};

// Cape Town specific calculation with property rates and special provisions
function calculateCapeTownCost(
  tariff: MunicipalTariff,
  electricityUsage: number,
  waterUsage: number,
  sanitationUsage: number | undefined,
  propertyValue: number,
  isIndigent = false,
  isLifeline = false,
  propertyCategory = 'residential',
  electricityPhase?: 'single' | 'three'
) {
  // Property rates calculation with R450,000 rates-free benefit
  const propertyRates = calculateMonthlyPropertyRates(tariff, propertyValue, propertyCategory);

  // Fixed charges based on property value
  const getFixedCharge = (value: number, type: 'water' | 'sanitation' | 'electricity') => {
    if (type === 'electricity') {
      const phase = electricityPhase || 'single';
      if (phase === 'three') {
        return tariff.electricity.fixedChargeThree || 127.45;
      }
      return tariff.electricity.fixedChargeSingle || 68.89;
    }
    if (type === 'water') {
      if (isIndigent) return 0;
      if (value >= 1000000) return 100.00;
      if (value >= 500000) return 59.90;
      return 20.00;
    }
    if (type === 'sanitation') {
      if (isIndigent) return 0;
      if (value >= 1000000) return 80.00;
      if (value >= 500000) return 40.00;
      return 15.00;
    }
    return 0;
  };

  // Electricity calculation with standard tariff structure
  let electricityCost = 0;
  let previousBlockMax = 0;
  for (const block of tariff.electricity.blocks) {
    const blockStart = previousBlockMax;
    const blockEnd = block.max || Infinity;
    
    if (electricityUsage > blockStart) {
      const usageInBlock = Math.min(electricityUsage, blockEnd) - blockStart;
      if (usageInBlock > 0) {
        electricityCost += usageInBlock * block.rate;
      }
    }
    previousBlockMax = block.max || Infinity;
  }

  // Water calculation with indigent provision
  let waterCost = 0;
  if (isIndigent) {
    if (waterUsage <= 4.2) {
      waterCost = 0;
    } else if (waterUsage <= 6) {
      waterCost = (waterUsage - 4.2) * 17.78;
    } else {
      waterCost = (6 - 4.2) * 17.78;
      let previousMax = 6;
      for (const block of tariff.water.blocks) {
        if (block.min >= 6) {
          const blockStart = previousMax;
          const blockEnd = block.max || Infinity;
          
          if (waterUsage > blockStart) {
            const usageInBlock = Math.min(waterUsage, blockEnd) - blockStart;
            if (usageInBlock > 0) {
              waterCost += usageInBlock * block.rate;
            }
          }
          previousMax = block.max || Infinity;
        }
      }
    }
  } else {
    let previousMax = 0;
    for (const block of tariff.water.blocks) {
      const blockStart = previousMax;
      const blockEnd = block.max || Infinity;
      
      if (waterUsage > blockStart) {
        const usageInBlock = Math.min(waterUsage, blockEnd) - blockStart;
        if (usageInBlock > 0) {
          waterCost += usageInBlock * block.rate;
        }
      }
      previousMax = block.max || Infinity;
    }
  }

  // Sanitation: Cape Town bills 70% of water consumption as sewage, capped at 35 kL
  let sanitationCost = 0;
  const wastewaterUsage = Math.min(waterUsage * 0.7, 35);
  let previousMax = 0;
  
  for (const block of tariff.sanitation.blocks) {
    const blockStart = previousMax;
    const blockEnd = block.max || Infinity;
    
    if (wastewaterUsage > blockStart) {
      const usageInBlock = Math.min(wastewaterUsage, blockEnd) - blockStart;
      if (usageInBlock > 0) {
        sanitationCost += usageInBlock * block.rate;
      }
    }
    previousMax = block.max || Infinity;
  }

  const electricityFixed = getFixedCharge(propertyValue, 'electricity');
  const waterFixed = getFixedCharge(propertyValue, 'water');
  const sanitationFixed = getFixedCharge(propertyValue, 'sanitation');

  const electricityTotal = electricityCost + electricityFixed;
  const waterTotal = waterCost + waterFixed;
  const sanitationTotal = sanitationCost + sanitationFixed;

  return {
    electricity: {
      total: electricityTotal,
      fixed: electricityFixed,
      variable: electricityCost
    },
    water: {
      total: waterTotal,
      fixed: waterFixed,
      variable: waterCost
    },
    sanitation: {
      total: sanitationTotal,
      fixed: sanitationFixed,
      variable: sanitationCost
    },
    propertyRates: propertyRates,
    total: electricityTotal + waterTotal + sanitationTotal + propertyRates,
    municipality: tariff.municipality
  };
}

const formatBlocks = (blocks: TariffBlock[], unit: string) =>
  blocks.map((b) => `  - ${b.min}–${b.max ?? "and above"} ${unit}: R${b.rate.toFixed(2)} per ${unit}`).join("\n");

/** How each metro turns water use into billable sewage volume. */
const SANITATION_BASIS: Record<string, string> = {
  "city-of-cape-town":
    "Sewage volume = 70% of the water consumption on the statement (residential), capped at 35 kL of sewage per month (reached at 50 kL of water). The sewage kL is then run through the sanitation tiers. Example: 20 kL water → 14 kL sewage → tier by tier. Always show the 70% step explicitly.",
  "city-of-tshwane":
    "Sewage volume = water consumption in each water band x that band's discharge factor (98%, 90%, 75%, 60%, 52%, 10%, 1%) — the percentage falls as usage rises. First 9 kL free. Show water kL per band, the discharge factor, sewage kL and cost.",
  "city-of-johannesburg":
    "Residential sanitation is charged on the 7-block structure at roughly 90% of water consumption; some properties are billed a flat monthly sewer charge based on stand size instead. Check which appears on the statement and say which method applies.",
  "city-of-ekurhuleni":
    "Sewage volume = 85% of water consumption, run through the sanitation tiers. 6 kL free wastewater for registered indigents.",
  ethekwini:
    "Sewage is charged on water consumption at a flat rate per kL (R28.10/kL) — no separate tiers; show kL x rate.",
  "nelson-mandela-bay": "Sewage volume = 85% of water consumption, run through the sanitation tiers.",
  mangaung: "Sewage volume = 75% of water consumption, run through the sanitation tiers.",
  "buffalo-city": "Sewage volume = 80% of water consumption, run through the sanitation tiers.",
};

/** How each metro bills property rates on the statement. */
const RATES_BASIS_NOTE: Record<string, string> = {
  "city-of-johannesburg": "Johannesburg bills rates as a fixed monthly amount: (valuation - rebates) x rate-in-rand ÷ 12. Same amount every month regardless of days.",
  "city-of-tshwane": "Tshwane bills rates as a fixed monthly amount, verified on a real statement: Market Value x tariff ÷ 12, LESS R15 000 x tariff ÷ 12, LESS the R135 000 residential Valuation Rebate x tariff ÷ 12. Example (2024/25 tariff 0.0122, value R1 350 000): 1 372.50 - 15.25 - 137.25 = R1 220.00 per month.",
  "city-of-ekurhuleni": "Ekurhuleni bills rates monthly: (valuation - rebates) x rate-in-rand ÷ 12.",
  ethekwini: "eThekwini bills rates monthly: (valuation - rebates) x rate-in-rand ÷ 12.",
  "nelson-mandela-bay": "Nelson Mandela Bay bills rates monthly: (valuation - R15 000) x rate-in-rand ÷ 12.",
  mangaung: "Mangaung bills rates monthly: (valuation - rebates) x rate-in-rand ÷ 12.",
  "buffalo-city": "Buffalo City bills rates monthly: (valuation - rebates) x rate-in-rand ÷ 12.",
};

/** Facts verified against real statements or official documents found online. */
const VERIFIED_NOTES: Record<string, string> = {
  "city-of-tshwane": `VERIFIED AGAINST A REAL TSHWANE STATEMENT (Feb 2025, residential):
- Rates are MONTHLY: Market Value x tariff ÷ 12, less R15 000 x tariff ÷ 12, less R135 000 Valuation Rebate x tariff ÷ 12.
- The first 9 kL of water are FREE — a 9 kL month shows a R0.00 consumption charge; the customer pays only the Water Network Access Charge (R169.39 excl VAT in 2024/25).
- Sanitation likewise shows R0.00 consumption at 9 kL plus a Sanitation Network Access Charge (R100.23 excl VAT in 2024/25).
- Waste removal is a flat charge PER BIN (R371.65 excl VAT per bin in 2024/25).
- VAT 15% is charged on services (waste + water + sanitation) but NOT on property rates — the statement prints "VAT 15% on services of R...".`,
  "nelson-mandela-bay": `VERIFIED AGAINST NELSON MANDELA BAY'S OWN OFFICIAL STATEMENT EXPLANATION AND TARIFF BOOK:
- Rates are MONTHLY: (Market Value - R15 000) x rating factor ÷ 12 — the statement prints this formula.
- WATER TIERS ARE SET PER AVERAGE DAILY CONSUMPTION (kL per day), not monthly blocks: Step 1 up to 0.3 kL/day (about 9 kL/month), Step 2 up to 0.5 (about 15 kL/month), Step 3 up to 0.8 (about 24 kL/month), Step 4 up to 1.0 (about 30 kL/month), Step 5 up to 1.6 (about 49 kL/month), Step 6 above that. It is a STEP tariff: first work out the average daily use (kL used ÷ days in period), find the matching step, then charge ALL the kL at that one step's rate — do not split the kL across tiers.
- The bill also carries separate AVAILABILITY charges for water and for sewerage, plus a flat refuse charge.`,
  "city-of-ekurhuleni": `VERIFIED AGAINST EKURHULENI'S OFFICIAL TARIFF SCHEDULES: "per month" means a meter reading period of 30.4375 days, and all published tariffs EXCLUDE VAT — VAT 15% is added on the bill. Pro-rate free/basic portions and tier limits to the actual reading days.`,
  mangaung: `VERIFIED AGAINST MANGAUNG'S OFFICIAL 2026/27 WATER TARIFFS (Annexure A4): "per month" means a meter reading period averaging 30.4375 days, and all published tariffs EXCLUDE VAT. Pro-rate tier limits to the actual reading days.`,
  ethekwini: `VERIFIED AGAINST ETHEKWINI'S OFFICIAL BILLING NOTICE: since December 2024 the bill is a simplified consolidated statement — all charges (rates, water, electricity, sewerage, refuse) are summarised on page 1, with the detailed breakdown of each service on pages 2-3. Property rates are VAT-exempt; VAT on rates is a billing error worth querying.`,
};

/** Plain-text tariff briefing (including water & sanitation tiers) for the AI assistant. */
export function formatTariffBriefing(code: string | undefined | null): string {
  const t = code ? getTariffByCode(code) : undefined;
  if (!t) return "No official tariff schedule is loaded for this city. Do not quote tier rates.";
  const ratesNote = t.ratesNote ?? RATES_BASIS_NOTE[t.code] ?? "";
  const rates = t.propertyRates
    ? `Property rates (annual rate-in-rand of market value): residential ${t.propertyRates.residential}, commercial ${t.propertyRates.commercial}, industrial ${t.propertyRates.industrial}, agricultural ${t.propertyRates.agricultural}. Total rates-free/rebated value: R${t.ratesFreeValue ?? 15000}. Billing basis: ${t.ratesBilling === "daily" ? "DAILY pro-rata (value x rate ÷ 365 x days in period)" : "MONTHLY (value x rate ÷ 12)"}.${ratesNote ? `\n${ratesNote}` : ""}
RATES CHECK RULE: before calculating, look at the statement's rates line. If it prints a number of days or a daily rate, or the amount changes month to month with no valuation change, it is billed DAILY (value x rate ÷ 365 x days). If it is the same every month, it is MONTHLY (÷ 12). Use the method the statement actually uses, state which method you used, and never compare a daily-billed amount with a monthly ÷ 12 figure (or vice versa).
When checking property rates, show the full working line by line exactly as the formula above, using the valuation and the days printed on the statement, and compare with what was billed.`
    : "";
  const sanBasis = SANITATION_BASIS[t.code] ?? "Sewage volume is derived from water consumption as described above.";
  const elecNote = t.code === "city-of-johannesburg"
    ? `\nJOHANNESBURG ELECTRICITY BILLING (verified against a real City Power statement): the statement's kWh rate (e.g. "Step 1 ... @ R 2.6444") is VAT-EXCLUSIVE — VAT 15% is added once at the end on the whole electricity subtotal. The block limits are pro-rated to the exact reading period: the statement says "based on a sliding scale for a N day period", so each block's kWh limit = monthly limit x N ÷ 30.4. Two separate fixed charges appear every month: a Service charge and a Network charge — include BOTH when checking the bill. Work the electricity check as: pro-rated blocks x VAT-exclusive rates + service charge + network charge, then add 15% VAT, and compare with the billed total.`
    : "";
  const verifiedNote = VERIFIED_NOTES[t.code] ? `\n${VERIFIED_NOTES[t.code]}` : "";
  return `OFFICIAL 2026/27 TARIFFS — ${t.municipality} (source: ${t.source}; VAT inclusive unless noted)${verifiedNote}
Water — ${t.water.description}. Monthly network/basic charge: R${t.water.networkAccessCharge.toFixed(2)}. Tiers:
${formatBlocks(t.water.blocks, "kL")}
Sanitation — ${t.sanitation.description}. Monthly network/basic charge: R${t.sanitation.networkAccessCharge.toFixed(2)}.
HOW SEWAGE VOLUME IS WORKED OUT: ${sanBasis}
Sanitation tiers (applied to the sewage kL, not the raw water kL):
${formatBlocks(t.sanitation.blocks, "kL")}
Electricity — ${t.electricity.description}. Fixed charge: single phase R${(t.electricity.fixedChargeSingle ?? t.electricity.fixedCharge).toFixed(2)}${t.electricity.fixedChargeThree ? `, three phase R${t.electricity.fixedChargeThree.toFixed(2)}` : ""}. Tiers:
${formatBlocks(t.electricity.blocks, "kWh")}${elecNote}
${rates}
WHENEVER you analyse an account that has water or sanitation charges (even if not specifically asked), ALWAYS display:
1. A WATER tier table: tier, kL range, rate per kL, kL used in that tier, cost — plus the basic charge and total.
2. The sewage-volume step in plain words (e.g. "Cape Town charges sewage on 70% of your water: 20 kL x 70% = 14 kL").
3. A SANITATION tier table on the sewage kL: tier, kL range, rate, kL in tier, cost — plus the basic charge and total.
4. Your calculated total vs. what the statement billed, and the difference.
Explain each tier in one simple sentence so a non-expert understands. Pro-rate tier limits if the reading period is not a standard month (tier limit x days ÷ 30.4) and say you did so. If consumption is missing, show the tiers and ask for it. Never invent consumption.`;
}
