// City of Tshwane Property Rates Calculator (2025/26)

export interface PropertyRatesCalculation {
  propertyValue: number;
  rateInRand: number;
  annualRatesBeforeRebate: number;
  ownerOccupiedRebate: number; // Not applicable in 2025/26
  exemptionAmount: number; // R150,000
  annualRatesAfterRebate: number;
  monthlyRates: number;
  breakdown: {
    baseCalculation: string;
    rebateApplied: string;
    exemptionApplied: string;
  };
}

export function calculateTshwanePropertyRates(
  propertyValue: number,
  isOwnerOccupied: boolean = true
): PropertyRatesCalculation {
  const rateInRand = 0.01172; // Rate per R1.00 of taxable value (1.172% based on 2025/26 valuation roll)
  const exemptionAmount = 250000; // R250,000 total rebates (R15k impermissible + R235k valuation rebate)

  // Calculate base annual rates on full property value
  const annualRatesBeforeRebate = propertyValue * rateInRand;
  
  // Apply exemption/rebates (subtract from property value before calculating rates)
  const exemptedValue = Math.max(0, propertyValue - exemptionAmount);
  const annualRatesAfterRebate = exemptedValue * rateInRand;
  
  // Calculate monthly rates
  const monthlyRates = annualRatesAfterRebate / 12;

  return {
    propertyValue,
    rateInRand,
    annualRatesBeforeRebate,
    ownerOccupiedRebate: 0, // No rebates in 2025/2026
    exemptionAmount,
    annualRatesAfterRebate,
    monthlyRates,
    breakdown: {
      baseCalculation: `R${propertyValue.toLocaleString()} × ${rateInRand} = R${annualRatesBeforeRebate.toFixed(2)}`,
      rebateApplied: 'Combined rebates: R15k impermissible value + R235k valuation rebate = R250k',
      exemptionApplied: `Taxable value: R${propertyValue.toLocaleString()} - R${exemptionAmount.toLocaleString()} = R${exemptedValue.toLocaleString()}`
    }
  };
}

// Get property value brackets for display
export function getPropertyValueBrackets(): Array<{
  range: string;
  rateInRand: number;
  description: string;
}> {
  return [
    {
      range: "R0 - R250,000",
      rateInRand: 0.0000,
      description: "Fully rebated (R250k combined rebates)"
    },
    {
      range: "R250,001 - R500,000",
      rateInRand: 0.01172,
      description: "Standard residential rate (1.172%)"
    },
    {
      range: "R500,001 - R1,000,000",
      rateInRand: 0.01172,
      description: "Standard residential rate (1.172%)"
    },
    {
      range: "R1,000,001+",
      rateInRand: 0.01172,
      description: "Standard residential rate (1.172%)"
    }
  ];
}