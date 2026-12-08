// City of Tshwane 2025/26 Tariff Calculations
// Based on approved tariffs effective from 1 July 2025

export interface UtilityCalculation {
  variable: number;
  fixed: number;
  total: number;
  breakdown: string[];
  exVAT: number;
  vat: number;
  inclVAT: number;
  unitRate?: number;
  sharePercentage?: number;
}

/**
 * Calculate electricity cost using Tshwane's 2025/26 Inclining Block Tariff
 * @param kWh - Electricity consumption in kilowatt hours
 */
export function calculateElectricityCost(kWh: number): UtilityCalculation {
  const breakdown: string[] = [];
  let totalCost = 0;
  let remainingKWh = kWh;

  breakdown.push("Electricity (VAT inclusive):");

  // Block 1: 0–100 kWh at R 3.43 per kWh (VAT inclusive)
  if (remainingKWh > 0) {
    const block1Usage = Math.min(remainingKWh, 100);
    const block1Cost = block1Usage * 3.43;
    totalCost += block1Cost;
    breakdown.push(`0–100 kWh: ${block1Usage} × R3.43 = R ${block1Cost.toFixed(2)}`);
    remainingKWh -= block1Usage;
  }

  // Block 2: 101–400 kWh at R 4.01 per kWh (VAT inclusive)
  if (remainingKWh > 0) {
    const block2Usage = Math.min(remainingKWh, 300);
    const block2Cost = block2Usage * 4.01;
    totalCost += block2Cost;
    breakdown.push(`101–400 kWh: ${block2Usage} × R4.01 = R ${block2Cost.toFixed(2)}`);
    remainingKWh -= block2Usage;
  }

  // Block 3: 401–650 kWh at R 4.37 per kWh (VAT inclusive)
  if (remainingKWh > 0) {
    const block3Usage = Math.min(remainingKWh, 250);
    const block3Cost = block3Usage * 4.37;
    totalCost += block3Cost;
    breakdown.push(`401–${400 + block3Usage} kWh: ${block3Usage} × R4.37 = R ${block3Cost.toFixed(2)}`);
    remainingKWh -= block3Usage;
  }

  // Block 4: Above 650 kWh at R 4.71 per kWh (VAT inclusive)
  if (remainingKWh > 0) {
    const block4Cost = remainingKWh * 4.71;
    totalCost += block4Cost;
    breakdown.push(`Above 650 kWh: ${remainingKWh} × R4.71 = R ${block4Cost.toFixed(2)}`);
  }

  const inclVAT = totalCost;
  const exVAT = inclVAT / 1.15;
  const vat = inclVAT - exVAT;
  
  breakdown.push(`Electricity total (VAT inclusive): R ${inclVAT.toFixed(2)}`);
  breakdown.push(`Electricity subtotal (ex-VAT): R ${exVAT.toFixed(2)}`);
  breakdown.push(`VAT @15% = R ${vat.toFixed(2)}`);

  return {
    variable: exVAT,
    fixed: 0, // No fixed charge for basic residential meters
    total: exVAT,
    breakdown,
    exVAT,
    vat,
    inclVAT,
    unitRate: inclVAT / kWh
  };
}

/**
 * Calculate water cost using Tshwane's 2025/26 progressive tariff
 * @param kL - Water consumption in kiloliters
 */
export function calculateWaterCost(kL: number): UtilityCalculation {
  const breakdown: string[] = [];
  let variableCost = 0;
  let remainingKL = kL;

  breakdown.push("Water (VAT inclusive):");

  // Block 1: 0–9 kL at R 0.00 per kL (free basic water)
  if (remainingKL > 0) {
    const block1Usage = Math.min(remainingKL, 9);
    breakdown.push(`0–9 kL: ${block1Usage.toFixed(2)} × R0.00 = R 0.00`);
    remainingKL -= block1Usage;
  }

  // Block 2: 10–18 kL at R 36.01 per kL (VAT inclusive)
  if (remainingKL > 0) {
    const block2Usage = Math.min(remainingKL, 9);
    const block2Cost = block2Usage * 36.01;
    variableCost += block2Cost;
    breakdown.push(`10–18 kL: ${block2Usage.toFixed(2)} × R36.01 = R ${block2Cost.toFixed(2)}`);
    remainingKL -= block2Usage;
  }

  // Block 3: 19–30 kL at R 48.73 per kL (VAT inclusive)
  if (remainingKL > 0) {
    const block3Usage = Math.min(remainingKL, 12);
    const block3Cost = block3Usage * 48.73;
    variableCost += block3Cost;
    breakdown.push(`19–30 kL: ${block3Usage.toFixed(2)} × R48.73 = R ${block3Cost.toFixed(2)}`);
    remainingKL -= block3Usage;
  }

  // Block 4: 31–42 kL at R 56.13 per kL (VAT inclusive)
  if (remainingKL > 0) {
    const block4Usage = Math.min(remainingKL, 12);
    const block4Cost = block4Usage * 56.13;
    variableCost += block4Cost;
    breakdown.push(`31–42 kL: ${block4Usage.toFixed(2)} × R56.13 = R ${block4Cost.toFixed(2)}`);
    remainingKL -= block4Usage;
  }

  // Block 5: 43–60 kL at R 60.02 per kL (VAT inclusive)
  if (remainingKL > 0) {
    const block5Usage = Math.min(remainingKL, 18);
    const block5Cost = block5Usage * 60.02;
    variableCost += block5Cost;
    breakdown.push(`43–60 kL: ${block5Usage.toFixed(2)} × R60.02 = R ${block5Cost.toFixed(2)}`);
    remainingKL -= block5Usage;
  }

  // Block 6: Above 60 kL at R 64.26 per kL (VAT inclusive)
  if (remainingKL > 0) {
    const block6Cost = remainingKL * 64.26;
    variableCost += block6Cost;
    breakdown.push(`Above 60 kL: ${remainingKL.toFixed(2)} × R64.26 = R ${block6Cost.toFixed(2)}`);
  }

  breakdown.push(`Water volumetric charges: R ${variableCost.toFixed(2)}`);

  const fixedCharge = 234.28;
  breakdown.push(`Water network access charge: R ${fixedCharge.toFixed(2)}`);
  
  const inclVAT = variableCost + fixedCharge;
  const exVAT = inclVAT / 1.15;
  const vat = inclVAT - exVAT;
  
  breakdown.push(`Water total (VAT inclusive): R ${inclVAT.toFixed(2)}`);
  breakdown.push(`Water subtotal (ex-VAT): R ${exVAT.toFixed(2)}`);
  breakdown.push(`VAT @15% = R ${vat.toFixed(2)}`);

  return {
    variable: (variableCost / 1.15),
    fixed: (fixedCharge / 1.15),
    total: exVAT,
    breakdown,
    exVAT,
    vat,
    inclVAT,
    unitRate: inclVAT / kL
  };
}

/**
 * Calculate sanitation cost using Tshwane's 2025/26 discharge factor system
 * @param kL - Water consumption in kiloliters (sanitation based on water usage)
 */
export function calculateSanitationCost(kL: number): UtilityCalculation {
  const breakdown: string[] = [];
  let variableCost = 0;
  let remainingKL = kL;
  const baseRate = 23.49;

  breakdown.push("Sanitation (VAT inclusive):");
  breakdown.push("Discharge-based sanitation charges:");

  // Block 1: 0–9 kL at 98% discharge factor but free
  if (remainingKL > 0) {
    const block1Usage = Math.min(remainingKL, 9);
    const dischargedVolume = block1Usage * 0.98;
    breakdown.push(`0–9 kL × 98% discharge = ${dischargedVolume.toFixed(2)} kL × R0.00 = R0.00`);
    remainingKL -= block1Usage;
  }

  // Block 2: 10–12 kL at 90% discharge factor
  if (remainingKL > 0) {
    const block2Usage = Math.min(remainingKL, 3);
    const dischargedVolume = block2Usage * 0.90;
    const block2Cost = dischargedVolume * baseRate;
    variableCost += block2Cost;
    breakdown.push(`10–12 kL × 90% discharge = ${dischargedVolume.toFixed(2)} kL × R${baseRate} = R${block2Cost.toFixed(2)}`);
    remainingKL -= block2Usage;
  }

  // Block 3: 13–18 kL at 75% discharge factor
  if (remainingKL > 0) {
    const block3Usage = Math.min(remainingKL, 6);
    const dischargedVolume = block3Usage * 0.75;
    const block3Cost = dischargedVolume * baseRate;
    variableCost += block3Cost;
    breakdown.push(`13–18 kL × 75% discharge = ${dischargedVolume.toFixed(2)} kL × R${baseRate} = R${block3Cost.toFixed(2)}`);
    remainingKL -= block3Usage;
  }

  // Block 4: 19–24 kL at 60% discharge factor
  if (remainingKL > 0) {
    const block4Usage = Math.min(remainingKL, 6);
    const dischargedVolume = block4Usage * 0.60;
    const block4Cost = dischargedVolume * baseRate;
    variableCost += block4Cost;
    breakdown.push(`19–24 kL × 60% discharge = ${dischargedVolume.toFixed(2)} kL × R${baseRate} = R${block4Cost.toFixed(2)}`);
    remainingKL -= block4Usage;
  }

  // Block 5: 25–30 kL at 52% discharge factor
  if (remainingKL > 0) {
    const block5Usage = Math.min(remainingKL, 6);
    const dischargedVolume = block5Usage * 0.52;
    const block5Cost = dischargedVolume * baseRate;
    variableCost += block5Cost;
    breakdown.push(`25–30 kL × 52% discharge = ${dischargedVolume.toFixed(2)} kL × R${baseRate} = R${block5Cost.toFixed(2)}`);
    remainingKL -= block5Usage;
  }

  // Block 6: 31–42 kL at 10% discharge factor
  if (remainingKL > 0) {
    const block6Usage = Math.min(remainingKL, 12);
    const dischargedVolume = block6Usage * 0.10;
    const block6Cost = dischargedVolume * baseRate;
    variableCost += block6Cost;
    breakdown.push(`31–42 kL × 10% discharge = ${dischargedVolume.toFixed(2)} kL × R${baseRate} = R${block6Cost.toFixed(2)}`);
    remainingKL -= block6Usage;
  }

  // Block 7: Above 42 kL at 1% discharge factor
  if (remainingKL > 0) {
    const dischargedVolume = remainingKL * 0.01;
    const block7Cost = dischargedVolume * baseRate;
    variableCost += block7Cost;
    breakdown.push(`Above 42 kL × 1% discharge = ${dischargedVolume.toFixed(2)} kL × R${baseRate} = R${block7Cost.toFixed(2)}`);
  }

  breakdown.push(`Sanitation volumetric charges: R ${variableCost.toFixed(2)}`);

  const fixedCharge = 124.37;
  breakdown.push(`Sanitation network access charge: R ${fixedCharge.toFixed(2)}`);
  
  const inclVAT = variableCost + fixedCharge;
  const exVAT = inclVAT / 1.15;
  const vat = inclVAT - exVAT;
  
  breakdown.push(`Sanitation total (VAT inclusive): R ${inclVAT.toFixed(2)}`);
  breakdown.push(`Sanitation subtotal (ex-VAT): R ${exVAT.toFixed(2)}`);
  breakdown.push(`VAT @15% = R ${vat.toFixed(2)}`);

  return {
    variable: (variableCost / 1.15),
    fixed: (fixedCharge / 1.15),
    total: exVAT,
    breakdown,
    exVAT,
    vat,
    inclVAT,
    unitRate: inclVAT / kL
  };
}

// Helper function to calculate combined report
export function calculateComprehensiveReport(waterKL: number, electricityKWh: number) {
  const water = calculateWaterCost(waterKL);
  const sanitation = calculateSanitationCost(waterKL);
  const electricity = calculateElectricityCost(electricityKWh);

  const grandTotal = water.inclVAT + sanitation.inclVAT + electricity.inclVAT;
  
  // Calculate shares
  water.sharePercentage = (water.inclVAT / grandTotal) * 100;
  sanitation.sharePercentage = (sanitation.inclVAT / grandTotal) * 100;
  electricity.sharePercentage = (electricity.inclVAT / grandTotal) * 100;

  const combinedWaterSanitation = water.inclVAT + sanitation.inclVAT;
  const combinedWaterSanitationExVAT = water.exVAT + sanitation.exVAT;
  const combinedWaterSanitationVAT = water.vat + sanitation.vat;

  return {
    water,
    sanitation,
    electricity,
    combined: {
      waterSanitationExVAT: combinedWaterSanitationExVAT,
      waterSanitationVAT: combinedWaterSanitationVAT,
      waterSanitationInclVAT: combinedWaterSanitation,
      grandTotal,
      avgCostPerKL: combinedWaterSanitation / waterKL,
      avgCostPerKWh: electricity.inclVAT / electricityKWh
    }
  };
}