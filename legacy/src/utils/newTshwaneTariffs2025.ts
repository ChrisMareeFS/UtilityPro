// Tshwane 2025/26 Residential Tariffs - CORRECTED FORMULA
// Water and Sanitation base rates + tiered consumption, then multiply by 1.15

// Water base and tier rates (BEFORE VAT)
const WATER_BASE = 203.72;
const WATER_TIERS = [
  { min: 0, max: 9, rate: 0.00 },
  { min: 9, max: 18, rate: 36.01 },
  { min: 18, max: 30, rate: 48.73 },
  { min: 30, max: 42, rate: 56.13 },
  { min: 42, max: 60, rate: 60.02 },
  { min: 60, max: Infinity, rate: 64.26 },
];

// Sanitation base and tier rates (BEFORE VAT)
const SANITATION_BASE = 108.15;
const SANITATION_BASE_RATE = 23.49;
const SANITATION_MULTIPLIERS = [
  { min: 0, max: 9, multiplier: 0.00 },
  { min: 9, max: 12, multiplier: 0.90 },
  { min: 12, max: 18, multiplier: 0.75 },
  { min: 18, max: 24, multiplier: 0.60 },
  { min: 24, max: 30, multiplier: 0.52 },
  { min: 30, max: 42, multiplier: 0.10 },
  { min: 42, max: Infinity, multiplier: 0.01 },
];

const VAT_MULTIPLIER = 1.15;

interface TariffBlock {
  min: number;
  max: number;
  rate: number;
}

interface SanitationBlock {
  min: number;
  max: number;
  multiplier: number;
}

// Calculate water charge using exact Excel formula
function calculateWaterTiered(consumption: number): number {
  const tier1Cost = consumption > 9 ? (consumption <= 18 ? (consumption - 9) * 36.01 : 9 * 36.01) : 0;
  const tier2Cost = consumption > 18 ? (consumption <= 30 ? (consumption - 18) * 48.73 : 12 * 48.73) : 0;
  const tier3Cost = consumption > 30 ? (consumption <= 42 ? (consumption - 30) * 56.13 : 12 * 56.13) : 0;
  const tier4Cost = consumption > 42 ? (consumption <= 60 ? (consumption - 42) * 60.02 : 18 * 60.02) : 0;
  const tier5Cost = consumption > 60 ? (consumption - 60) * 64.26 : 0;
  
  return tier1Cost + tier2Cost + tier3Cost + tier4Cost + tier5Cost;
}

// Calculate sanitation charge using exact Excel formula
function calculateSanitationTiered(consumption: number): number {
  const tier1Cost = consumption > 9 ? (consumption <= 12 ? (consumption - 9) * 23.49 * 0.9 : 3 * 23.49 * 0.9) : 0;
  const tier2Cost = consumption > 12 ? (consumption <= 18 ? (consumption - 12) * 23.49 * 0.75 : 6 * 23.49 * 0.75) : 0;
  const tier3Cost = consumption > 18 ? (consumption <= 24 ? (consumption - 18) * 23.49 * 0.6 : 6 * 23.49 * 0.6) : 0;
  const tier4Cost = consumption > 24 ? (consumption <= 30 ? (consumption - 24) * 23.49 * 0.52 : 6 * 23.49 * 0.52) : 0;
  const tier5Cost = consumption > 30 ? (consumption <= 42 ? (consumption - 30) * 23.49 * 0.1 : 12 * 23.49 * 0.1) : 0;
  const tier6Cost = consumption > 42 ? (consumption - 42) * 23.49 * 0.01 : 0;
  
  return tier1Cost + tier2Cost + tier3Cost + tier4Cost + tier5Cost + tier6Cost;
}

// Function to calculate water charge
export function calcWaterCharge(kL: number): number {
  const totalBeforeVAT = WATER_BASE + calculateWaterTiered(kL);
  return totalBeforeVAT * VAT_MULTIPLIER;
}

// Function to calculate sanitation charge
export function calcSanitationCharge(kL: number): number {
  const totalBeforeVAT = SANITATION_BASE + calculateSanitationTiered(kL);
  return totalBeforeVAT * VAT_MULTIPLIER;
}

// Total bill
export function calcTotalBill(kLWater: number, kLSanitation: number): number {
  const water = calcWaterCharge(kLWater);
  const sanitation = calcSanitationCharge(kLSanitation);
  return water + sanitation;
}

// Detailed calculation with breakdown
export interface TariffBreakdown {
  waterCharge: number;
  sanitationCharge: number;
  totalCharge: number;
  waterBreakdown: Array<{
    block: string;
    consumption: number;
    rate: number;
    amount: number;
  }>;
  sanitationBreakdown: Array<{
    block: string;
    consumption: number;
    rate: number;
    amount: number;
  }>;
  waterFixed: number;
  sanitationFixed: number;
}

export function calcDetailedBill(kL: number): TariffBreakdown {
  const waterBreakdown: Array<{block: string, consumption: number, rate: number, amount: number}> = [];
  const sanitationBreakdown: Array<{block: string, consumption: number, rate: number, amount: number}> = [];

  // Calculate water breakdown
  let waterTieredTotal = 0;
  for (const tier of WATER_TIERS) {
    if (kL <= tier.min) break;
    
    const tierStart = tier.min;
    const tierEnd = tier.max === Infinity ? kL : Math.min(tier.max, kL);
    const tierConsumption = Math.max(0, tierEnd - tierStart);
    
    if (tierConsumption > 0) {
      const tierAmount = tierConsumption * tier.rate;
      waterTieredTotal += tierAmount;
      
      waterBreakdown.push({
        block: `${tier.min}-${tier.max === Infinity ? '∞' : tier.max} kL`,
        consumption: tierConsumption,
        rate: tier.rate,
        amount: tierAmount
      });
    }
  }

  // Calculate sanitation breakdown
  let sanitationTieredTotal = 0;
  for (const tier of SANITATION_MULTIPLIERS) {
    if (kL <= tier.min) break;
    
    const tierStart = tier.min;
    const tierEnd = tier.max === Infinity ? kL : Math.min(tier.max, kL);
    const tierConsumption = Math.max(0, tierEnd - tierStart);
    
    if (tierConsumption > 0) {
      const tierRate = SANITATION_BASE_RATE * tier.multiplier;
      const tierAmount = tierConsumption * tierRate;
      sanitationTieredTotal += tierAmount;
      
      sanitationBreakdown.push({
        block: `${tier.min}-${tier.max === Infinity ? '∞' : tier.max} kL`,
        consumption: tierConsumption,
        rate: tierRate,
        amount: tierAmount
      });
    }
  }

  const waterCharge = (WATER_BASE + waterTieredTotal) * VAT_MULTIPLIER;
  const sanitationCharge = (SANITATION_BASE + sanitationTieredTotal) * VAT_MULTIPLIER;
  const totalCharge = waterCharge + sanitationCharge;

  return {
    waterCharge,
    sanitationCharge,
    totalCharge,
    waterBreakdown,
    sanitationBreakdown,
    waterFixed: WATER_BASE * VAT_MULTIPLIER,
    sanitationFixed: SANITATION_BASE * VAT_MULTIPLIER
  };
}

// Example usage
const kLUsed = 25;
const totalBill = calcTotalBill(kLUsed, kLUsed);
console.log(`Total Bill for ${kLUsed} kL: R${totalBill.toFixed(2)}`);

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 2
  }).format(amount);
};

// Export constants for external use
export { 
  VAT_MULTIPLIER as VAT, 
  WATER_BASE, 
  SANITATION_BASE, 
  WATER_TIERS, 
  SANITATION_MULTIPLIERS 
};