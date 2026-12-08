// Tshwane 2025/26 Electricity Tariffs
// Tariff blocks (kWh upper limits) and rates (R/kWh)
const blocks = [100, 400, 650, Infinity];
const rates = [2.9790, 3.4864, 3.7984, 4.0948];

export type PhaseType = 'single' | 'three';

export interface ElectricityCalculation {
  consumption_kWh: number;
  fixedCharge: number;
  variableCharge: number;
  totalBill: number;
  phase: PhaseType;
  breakdown: {
    block: string;
    units: number;
    rate: number;
    cost: number;
  }[];
}

/**
 * Calculate residential electricity bill for Tshwane 2025/26
 * @param consumption_kWh - total kWh consumed
 * @param phase - 'single' or 'three' for fixed charge
 * @returns Detailed electricity bill calculation
 */
export function calculateElectricityBill(
  consumption_kWh: number,
  phase: PhaseType = 'single'
): ElectricityCalculation {
  const fixedCharge = phase === 'single' ? 109.78 : 203.89;
  let variableCharge = 0;
  let previousBlock = 0;
  const breakdown: ElectricityCalculation['breakdown'] = [];

  for (let i = 0; i < blocks.length; i++) {
    const blockLimit = blocks[i];
    const unitsInBlock = Math.min(consumption_kWh, blockLimit) - previousBlock;
    
    if (unitsInBlock > 0) {
      const cost = unitsInBlock * rates[i];
      variableCharge += cost;
      
      const blockLabel = i === blocks.length - 1 
        ? `${previousBlock}+ kWh`
        : `${previousBlock}-${blockLimit} kWh`;
      
      breakdown.push({
        block: blockLabel,
        units: unitsInBlock,
        rate: rates[i],
        cost: cost
      });
    }
    
    previousBlock = blockLimit;
  }

  const totalBill = fixedCharge + variableCharge;

  return {
    consumption_kWh,
    fixedCharge: Math.round(fixedCharge * 100) / 100,
    variableCharge: Math.round(variableCharge * 100) / 100,
    totalBill: Math.round(totalBill * 100) / 100,
    phase,
    breakdown
  };
}

/**
 * Format currency amount
 */
export function formatCurrency(amount: number): string {
  return `R${amount.toFixed(2)}`;
}
