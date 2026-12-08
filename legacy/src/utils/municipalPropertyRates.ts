// Municipal Property Rates for South African Municipalities (2026/27)

export interface PropertyRateData {
  municipality: string;
  code: string;
  rateInRand: number; // Rate per R1 of property value
  exemptionAmount: number;
  ownerOccupiedRebate: number; // percentage (0.30 = 30%)
  description: string;
}

export const municipalPropertyRates: PropertyRateData[] = [
  // === 8 MAJOR METROS - 2026/27 RATES (effective 1 July 2026) ===
  {
    municipality: "City of Johannesburg",
    code: "city-of-johannesburg",
    rateInRand: 0.009455,  // 0.9455 cents per Rand (2026/27) - 3.6% increase
    exemptionAmount: 200000,  // R200,000 exemption for residential
    ownerOccupiedRebate: 0.25,  // 25% owner-occupied rebate
    description: "Residential property rates at 0.9455c/R (3.6% increase) with 25% owner-occupied rebate and R200,000 exemption (2026/27)"
  },
  {
    municipality: "City of Cape Town",
    code: "city-of-cape-town",
    rateInRand: 0.00701,  // 0.70100 cents per Rand (2026/27), as billed on statements
    exemptionAmount: 620000,  // R15,000 statutory reduction + R605,000 additional rebate credit
    ownerOccupiedRebate: 0,
    description: "Residential property rates at 0.7010c/R billed daily (value ÷ 365 x days), with R15,000 statutory reduction plus R605,000 additional rebate credit (2026/27)"
  },
  {
    municipality: "City of Tshwane",
    code: "city-of-tshwane",
    rateInRand: 0.012306,  // 1.2306 cents per Rand (2026/27) - 5% property rates increase per Budget Speech 21 May 2026
    exemptionAmount: 150000,  // VERIFIED on a real Feb 2025 statement: R15k impermissible + R135k valuation rebate
    ownerOccupiedRebate: 0,  // Uses combined rebate instead
    description: "Residential property rates at 1.2306c/R (5% increase, 2026/27 Council-approved budget effective 1 July 2026) with R250,000 combined rebate (R15k impermissible + R235k valuation rebate)"
  },

  {
    municipality: "Ekurhuleni",
    code: "city-of-ekurhuleni",
    rateInRand: 0.01169,  // 1.169 cents per Rand (2026/27 Schedule 1 Assessment Rates)
    exemptionAmount: 150000,  // R150,000 residential market value reduction
    ownerOccupiedRebate: 0,  // Uses income-based pensioner rebates instead
    description: "Residential property rates at 1.169c/R with R150,000 market value reduction, plus pensioner/disability sliding-scale rebates (2026/27)"
  },
  {
    municipality: "eThekwini",
    code: "ethekwini",
    rateInRand: 0.010261,  // 1.0261 cents per Rand (2026/27) - 2% increase
    exemptionAmount: 120000,  // First R120k of value exempt; properties valued up to R350k fully exempt
    ownerOccupiedRebate: 0.25,  // 25% owner-occupied rebate
    description: "Residential property rates at 1.0261c/R (2% increase) with 25% owner-occupied rebate; first R120,000 of value exempt and properties valued up to R350,000 fully exempt (2026/27)"
  },
  {
    municipality: "Buffalo City",
    code: "buffalo-city",
    rateInRand: 0.0073022,  // 0.73022 cents per Rand (2026/27) - assessment rates +2.00% per BCMM tariff notice effective 1 July 2026
    exemptionAmount: 15000,  // R15,000 statutory exemption
    ownerOccupiedRebate: 0.20,  // 20% owner-occupied rebate
    description: "Residential property rates at 0.73022c/R (assessment rates +2.00% for 2026/27, effective 1 July 2026) with 20% owner-occupied rebate and R15,000 exemption"
  },

  {
    municipality: "Nelson Mandela Bay",
    code: "nelson-mandela-bay",
    rateInRand: 0.010469,  // 1.0469 cents per Rand (2026/27) - 5.5% increase
    exemptionAmount: 15000,  // R15,000 statutory exemption
    ownerOccupiedRebate: 0.20,  // 20% owner-occupied rebate
    description: "Residential property rates at 1.0469c/R (5.5% increase) with 20% owner-occupied rebate and R15,000 exemption (2026/27)"
  },
  {
    municipality: "Mangaung",
    code: "mangaung",
    rateInRand: 0.0102068,  // 1.02068 cents per Rand (2026/27) - property rates reduced 5% in 2026/27 budget
    exemptionAmount: 180000,  // R180,000 exemption (raised from R100,000) per 2026/27 property rates policy
    ownerOccupiedRebate: 0.25,  // 25% owner-occupied rebate
    description: "Residential property rates at 1.02068c/R (5% reduction for 2026/27, effective 1 July 2026) with 25% owner-occupied rebate and R180,000 exemption (raised from R100,000; properties valued up to R180,000 pay no rates)"
  },


  // === OTHER MUNICIPALITIES ===
  {
    municipality: "Rustenburg",
    code: "rustenburg",
    rateInRand: 0.00910,
    exemptionAmount: 7000,
    ownerOccupiedRebate: 0.15,
    description: "Residential property rates with 15% owner-occupied rebate and R7,000 exemption"
  },
  {
    municipality: "Madibeng",
    code: "madibeng",
    rateInRand: 0.00875,
    exemptionAmount: 7500,
    ownerOccupiedRebate: 0.18,
    description: "Residential property rates with 18% owner-occupied rebate and R7,500 exemption"
  },
  {
    municipality: "Makhado",
    code: "makhado",
    rateInRand: 0.00688,
    exemptionAmount: 6200,
    ownerOccupiedRebate: 0.14,
    description: "Residential property rates with 14% owner-occupied rebate and R6,200 exemption"
  },
  {
    municipality: "Greater Tzaneen",
    code: "greater-tzaneen",
    rateInRand: 0.00745,
    exemptionAmount: 7200,
    ownerOccupiedRebate: 0.16,
    description: "Residential property rates with 16% owner-occupied rebate and R7,200 exemption"
  },
  {
    municipality: "Thulamela",
    code: "thulamela",
    rateInRand: 0.00695,
    exemptionAmount: 5500,
    ownerOccupiedRebate: 0.12,
    description: "Residential property rates with 12% owner-occupied rebate and R5,500 exemption"
  },
  {
    municipality: "Fetakgomo-Tubatse",
    code: "fetakgomo-tubatse",
    rateInRand: 0.00702,
    exemptionAmount: 6500,
    ownerOccupiedRebate: 0.15,
    description: "Residential property rates with 15% owner-occupied rebate and R6,500 exemption"
  },
  {
    municipality: "Matjhabeng",
    code: "matjhabeng",
    rateInRand: 0.00895,
    exemptionAmount: 11500,
    ownerOccupiedRebate: 0.22,
    description: "Residential property rates with 22% owner-occupied rebate and R11,500 exemption"
  },
  {
    municipality: "Mogale City",
    code: "mogale-city",
    rateInRand: 0.00920,
    exemptionAmount: 15500,
    ownerOccupiedRebate: 0.27,
    description: "Residential property rates with 27% owner-occupied rebate and R15,500 exemption"
  },
  {
    municipality: "City of Matlosana",
    code: "city-of-matlosana",
    rateInRand: 0.00905,
    exemptionAmount: 8200,
    ownerOccupiedRebate: 0.17,
    description: "Klerksdorp property rates with 17% owner-occupied rebate and R8,200 exemption"
  },
  {
    municipality: "Thembisile Hani",
    code: "thembisile-hani",
    rateInRand: 0.00685,
    exemptionAmount: 7800,
    ownerOccupiedRebate: 0.16,
    description: "Residential property rates with 16% owner-occupied rebate and R7,800 exemption"
  },
  {
    municipality: "Emalahleni",
    code: "emalahleni",
    rateInRand: 0.00915,
    exemptionAmount: 9500,
    ownerOccupiedRebate: 0.19,
    description: "Witbank property rates with 19% owner-occupied rebate and R9,500 exemption"
  },
  {
    municipality: "Nkomazi",
    code: "nkomazi",
    rateInRand: 0.00695,
    exemptionAmount: 6800,
    ownerOccupiedRebate: 0.14,
    description: "Residential property rates with 14% owner-occupied rebate and R6,800 exemption"
  },
  {
    municipality: "Alfred Duma",
    code: "alfred-duma",
    rateInRand: 0.00780,
    exemptionAmount: 10200,
    ownerOccupiedRebate: 0.20,
    description: "Ladysmith property rates with 20% owner-occupied rebate and R10,200 exemption"
  },
  {
    municipality: "uMhlathuze",
    code: "umhlathuze",
    rateInRand: 0.00895,
    exemptionAmount: 11800,
    ownerOccupiedRebate: 0.23,
    description: "Richards Bay/Empangeni property rates with 23% owner-occupied rebate and R11,800 exemption"
  },
  {
    municipality: "Msunduzi",
    code: "msunduzi",
    rateInRand: 0.00935,
    exemptionAmount: 11000,
    ownerOccupiedRebate: 0.22,
    description: "Pietermaritzburg property rates with 22% owner-occupied rebate and R11,000 exemption"
  },
  {
    municipality: "Enoch Mgijima",
    code: "enoch-mgijima",
    rateInRand: 0.00710,
    exemptionAmount: 8800,
    ownerOccupiedRebate: 0.17,
    description: "Komani/Queenstown property rates with 17% owner-occupied rebate and R8,800 exemption"
  },
  {
    municipality: "Rand West City",
    code: "rand-west",
    rateInRand: 0.00885,
    exemptionAmount: 15200,
    ownerOccupiedRebate: 0.26,
    description: "Residential property rates with 26% owner-occupied rebate and R15,200 exemption"
  },
  {
    municipality: "Winnie Madikizela-Mandela",
    code: "winnie-madikizela-mandela",
    rateInRand: 0.00675,
    exemptionAmount: 7200,
    ownerOccupiedRebate: 0.16,
    description: "Mbizana property rates with 16% owner-occupied rebate and R7,200 exemption"
  },
  {
    municipality: "Sol Plaatje",
    code: "sol-plaatje",
    rateInRand: 0.00900,
    exemptionAmount: 9800,
    ownerOccupiedRebate: 0.19,
    description: "Kimberley property rates with 19% owner-occupied rebate and R9,800 exemption"
  },
  {
    municipality: "Mafikeng",
    code: "mafikeng",
    rateInRand: 0.00825,
    exemptionAmount: 7600,
    ownerOccupiedRebate: 0.16,
    description: "Mahikeng property rates with 16% owner-occupied rebate and R7,600 exemption"
  },
  {
    municipality: "Mbhashe",
    code: "mbhashe",
    rateInRand: 0.00670,
    exemptionAmount: 6400,
    ownerOccupiedRebate: 0.14,
    description: "Residential property rates with 14% owner-occupied rebate and R6,400 exemption"
  },
  {
    municipality: "Ngquza Hill",
    code: "ngquza-hill",
    rateInRand: 0.00660,
    exemptionAmount: 6200,
    ownerOccupiedRebate: 0.13,
    description: "Residential property rates with 13% owner-occupied rebate and R6,200 exemption"
  },
  {
    municipality: "Drakenstein",
    code: "drakenstein",
    rateInRand: 0.00890,
    exemptionAmount: 17500,
    ownerOccupiedRebate: 0.28,
    description: "Paarl/Wellington property rates with 28% owner-occupied rebate and R17,500 exemption"
  },
  {
    municipality: "George",
    code: "george",
    rateInRand: 0.00875,
    exemptionAmount: 18200,
    ownerOccupiedRebate: 0.29,
    description: "Residential property rates with 29% owner-occupied rebate and R18,200 exemption"
  },
  {
    municipality: "Kouga",
    code: "kouga",
    rateInRand: 0.00820,
    exemptionAmount: 9200,
    ownerOccupiedRebate: 0.19,
    description: "Jeffreys Bay/Humansdorp property rates with 19% owner-occupied rebate and R9,200 exemption"
  },
  {
    municipality: "Stellenbosch",
    code: "stellenbosch",
    rateInRand: 0.00910,
    exemptionAmount: 16000,
    ownerOccupiedRebate: 0.28,
    description: "Residential property rates with 28% owner-occupied rebate and R16,000 exemption"
  },
  {
    municipality: "Dr Beyers Naudé",
    code: "dr-beyers-naude",
    rateInRand: 0.00815,
    exemptionAmount: 14000,
    ownerOccupiedRebate: 0.25,
    description: "Residential property rates with 25% owner-occupied rebate and R14,000 exemption"
  },
  {
    municipality: "Mossel Bay",
    code: "mossel-bay",
    rateInRand: 0.00850,
    exemptionAmount: 17800,
    ownerOccupiedRebate: 0.28,
    description: "Residential property rates with 28% owner-occupied rebate and R17,800 exemption"
  },
  {
    municipality: "Bitou",
    code: "bitou",
    rateInRand: 0.00860,
    exemptionAmount: 16900,
    ownerOccupiedRebate: 0.27,
    description: "Plettenberg Bay property rates with 27% owner-occupied rebate and R16,900 exemption"
  },
  {
    municipality: "Knysna",
    code: "knysna",
    rateInRand: 0.00870,
    exemptionAmount: 17200,
    ownerOccupiedRebate: 0.27,
    description: "Residential property rates with 27% owner-occupied rebate and R17,200 exemption"
  },
  {
    municipality: "Oudtshoorn",
    code: "oudtshoorn",
    rateInRand: 0.00820,
    exemptionAmount: 15000,
    ownerOccupiedRebate: 0.25,
    description: "Residential property rates with 25% owner-occupied rebate and R15,000 exemption"
  },
  {
    municipality: "Saldanha Bay",
    code: "saldanha-bay",
    rateInRand: 0.00845,
    exemptionAmount: 16800,
    ownerOccupiedRebate: 0.27,
    description: "Residential property rates with 27% owner-occupied rebate and R16,800 exemption"
  },
  {
    municipality: "Ugu",
    code: "ugu",
    rateInRand: 0.00790,
    exemptionAmount: 10000,
    ownerOccupiedRebate: 0.20,
    description: "Residential property rates with 20% owner-occupied rebate and R10,000 exemption"
  },
  {
    municipality: "Umgungundlovu",
    code: "umgungundlovu",
    rateInRand: 0.00900,
    exemptionAmount: 11000,
    ownerOccupiedRebate: 0.22,
    description: "Residential property rates with 22% owner-occupied rebate and R11,000 exemption"
  },
  {
    municipality: "King Cetshwayo",
    code: "king-cetshwayo",
    rateInRand: 0.00880,
    exemptionAmount: 10500,
    ownerOccupiedRebate: 0.21,
    description: "Residential property rates with 21% owner-occupied rebate and R10,500 exemption"
  },
  {
    municipality: "uMzinyathi",
    code: "umzinyathi",
    rateInRand: 0.00750,
    exemptionAmount: 9000,
    ownerOccupiedRebate: 0.18,
    description: "Residential property rates with 18% owner-occupied rebate and R9,000 exemption"
  },
  {
    municipality: "Zululand",
    code: "zululand",
    rateInRand: 0.00765,
    exemptionAmount: 9200,
    ownerOccupiedRebate: 0.18,
    description: "Residential property rates with 18% owner-occupied rebate and R9,200 exemption"
  },
  {
    municipality: "Mopani",
    code: "mopani",
    rateInRand: 0.00705,
    exemptionAmount: 6000,
    ownerOccupiedRebate: 0.15,
    description: "Residential property rates with 15% owner-occupied rebate and R6,000 exemption"
  },
  {
    municipality: "Capricorn",
    code: "capricorn",
    rateInRand: 0.00710,
    exemptionAmount: 6200,
    ownerOccupiedRebate: 0.15,
    description: "Residential property rates with 15% owner-occupied rebate and R6,200 exemption"
  },
  {
    municipality: "Vhembe",
    code: "vhembe",
    rateInRand: 0.00690,
    exemptionAmount: 6000,
    ownerOccupiedRebate: 0.14,
    description: "Residential property rates with 14% owner-occupied rebate and R6,000 exemption"
  },
  {
    municipality: "Lephalale",
    code: "lephalale",
    rateInRand: 0.00850,
    exemptionAmount: 8500,
    ownerOccupiedRebate: 0.17,
    description: "Residential property rates with 17% owner-occupied rebate and R8,500 exemption"
  }
];

export interface MunicipalPropertyRatesCalculation {
  propertyValue: number;
  rateInRand: number;
  annualRatesBeforeRebate: number;
  ownerOccupiedRebate: number;
  exemptionAmount: number;
  annualRatesAfterRebate: number;
  monthlyRates: number;
  municipality: string;
  breakdown: {
    baseCalculation: string;
    rebateApplied: string;
    exemptionApplied: string;
  };
}

export function getPropertyRatesByCode(code: string): PropertyRateData | undefined {
  return municipalPropertyRates.find(rate => rate.code === code);
}

export function calculateMunicipalPropertyRates(
  municipalityCode: string,
  propertyValue: number,
  isOwnerOccupied: boolean = true
): MunicipalPropertyRatesCalculation | null {
  const rateData = getPropertyRatesByCode(municipalityCode);
  if (!rateData) return null;

  const { rateInRand, exemptionAmount, ownerOccupiedRebate } = rateData;
  const rebatePercentage = isOwnerOccupied ? ownerOccupiedRebate : 0;

  // Calculate base annual rates
  const annualRatesBeforeRebate = propertyValue * rateInRand;
  
  // Apply exemption (subtract from property value before calculating rates)
  const exemptedValue = Math.max(0, propertyValue - exemptionAmount);
  const ratesOnExemptedValue = exemptedValue * rateInRand;
  
  // Apply owner-occupied rebate
  const rebateAmount = ratesOnExemptedValue * rebatePercentage;
  const annualRatesAfterRebate = ratesOnExemptedValue - rebateAmount;
  
  // Calculate monthly rates
  const monthlyRates = annualRatesAfterRebate / 12;

  return {
    propertyValue,
    rateInRand,
    annualRatesBeforeRebate,
    ownerOccupiedRebate: rebateAmount,
    exemptionAmount,
    annualRatesAfterRebate,
    monthlyRates,
    municipality: rateData.municipality,
    breakdown: {
      baseCalculation: `R${propertyValue.toLocaleString()} × ${rateInRand} = R${annualRatesBeforeRebate.toFixed(2)}`,
      rebateApplied: isOwnerOccupied 
        ? `${(rebatePercentage * 100).toFixed(0)}% rebate: R${ratesOnExemptedValue.toFixed(2)} × ${(1 - rebatePercentage).toFixed(2)} = R${annualRatesAfterRebate.toFixed(2)}`
        : 'No owner-occupied rebate applied',
      exemptionApplied: exemptionAmount > 0 
        ? `R${exemptionAmount.toLocaleString()} exemption applied`
        : 'No exemption applied'
    }
  };
}

// Get municipalities that have both tariffs and property rates
export function getMunicipalitiesWithTariffs(): Array<{
  code: string;
  label: string;
  province: string;
  rateInRand: number;
  description: string;
}> {
  // Only show the 8 metros that have complete 2025/26 tariff data
  const metroMunicipalities = [
    'buffalo-city',
    'city-of-cape-town', 
    'city-of-ekurhuleni',
    'city-of-johannesburg',
    'city-of-tshwane',
    'ethekwini',
    'mangaung',
    'nelson-mandela-bay'
  ];

  return municipalPropertyRates
    .filter(rate => metroMunicipalities.includes(rate.code))
    .map(rate => ({
      code: rate.code,
      label: rate.municipality,
      province: getProvinceByCode(rate.code),
      rateInRand: rate.rateInRand,
      description: `Complete 2026/27 tariffs: Water, Sanitation, Electricity & Property Rates`
    }));
}

function getProvinceByCode(code: string): string {
  const provinceMap: { [key: string]: string } = {
    'city-of-tshwane': 'Gauteng',
    'city-of-johannesburg': 'Gauteng',
    'city-of-cape-town': 'Western Cape',
    'ethekwini': 'KwaZulu-Natal',
    'nelson-mandela-bay': 'Eastern Cape',
    'city-of-ekurhuleni': 'Gauteng',
    'buffalo-city': 'Eastern Cape',
    'mangaung': 'Free State',
    'polokwane': 'Limpopo',
    'mbombela': 'Mpumalanga',
    'rustenburg': 'North West',
    'emfuleni': 'Gauteng',
    'msunduzi': 'KwaZulu-Natal',
    'bushbuckridge': 'Mpumalanga',
    'thulamela': 'Limpopo',
    'fetakgomo-tubatse': 'Limpopo',
    'madibeng': 'North West',
    'makhado': 'Limpopo',
    'greater-tzaneen': 'Limpopo',
    'king-sabata-dalindyebo': 'Eastern Cape',
    'matjhabeng': 'Free State',
    'mogale-city': 'Gauteng',
    'city-of-matlosana': 'North West',
    'thembisile-hani': 'Mpumalanga',
    'emalahleni': 'Mpumalanga',
    'nkomazi': 'Mpumalanga',
    'alfred-duma': 'KwaZulu-Natal',
    'umhlathuze': 'KwaZulu-Natal',
    'maluti-a-phofung': 'Free State',
    'enoch-mgijima': 'Eastern Cape',
    'rand-west': 'Gauteng',
    'winnie-madikizela-mandela': 'Eastern Cape',
    'sol-plaatje': 'Northern Cape',
    'mafikeng': 'North West',
    'mbhashe': 'Eastern Cape',
    'ngquza-hill': 'Eastern Cape',
    'drakenstein': 'Western Cape',
    'george': 'Western Cape',
    'kouga': 'Eastern Cape',
    'saldanha-bay': 'Western Cape',
    'mossel-bay': 'Western Cape',
    'overstrand': 'Western Cape',
    'steve-tshwete': 'Mpumalanga',
    'jb-marks': 'North West',
    'ditsobotla': 'North West',
    'govan-mbeki': 'Mpumalanga',
    'lekwa': 'Mpumalanga',
    'makana': 'Eastern Cape',
    'knysna': 'Western Cape',
    'bitou': 'Western Cape'
  };
  return provinceMap[code] || 'Unknown';
}