// src/utils/tariffCalculator.ts

// Tshwane 2025/26 Water and Sanitation Tariffs (incl VAT results)
// Includes helper to return consumption-only charges (excluding fixed network fees)

export interface TariffCalculation {
  waterCharge: number;
  sanitationCharge: number;
  vatAmount: number;
  totalCharge: number;
  subtotal: number; // ex VAT
  breakdown: {
    waterTiers: Array<{ tier: string; consumption: number; rate: number; amount: number }>;
    waterNetworkCharge: number; // ex VAT
    sanitationTiers: Array<{ tier: string; consumption: number; rate: number; amount: number }>;
    sanitationNetworkCharge: number; // ex VAT
  };
}

const WATER_TARIFFS = [
  { min: 0, max: 9, rate: 0.0, description: "0-9kL (Free)" },
  { min: 9, max: 18, rate: 36.01, description: "10-18kL" },
  { min: 18, max: 30, rate: 48.73, description: "19-30kL" },
  { min: 30, max: 42, rate: 56.13, description: "31-42kL" },
  { min: 42, max: 60, rate: 60.02, description: "43-60kL" },
  { min: 60, max: Infinity, rate: 64.26, description: "Above 60kL" }
] as const;

const SANITATION_TARIFFS = [
  { min: 0, max: 9, rate: 0.0, dischargePercent: 100, description: "0-9kL (Free)" },
  { min: 9, max: 12, rate: 23.49, dischargePercent: 90, description: "10-12kL" },
  { min: 12, max: 18, rate: 23.49, dischargePercent: 75, description: "13-18kL" },
  { min: 18, max: 24, rate: 23.49, dischargePercent: 60, description: "19-24kL" },
  { min: 24, max: 30, rate: 23.49, dischargePercent: 52, description: "25-30kL" },
  { min: 30, max: 42, rate: 23.49, dischargePercent: 10, description: "31-42kL" },
  { min: 42, max: Infinity, rate: 23.49, dischargePercent: 1, description: "Above 42kL" }
] as const;

// Fixed network charges (EX VAT)
export const WATER_NETWORK_CHARGE = 203.72;
export const SANITATION_NETWORK_CHARGE = 108.15;

const VAT_RATE = 0.15;

export const calculateTariffs = (consumptionKl: number): TariffCalculation => {
  const consumption = Math.max(0, Number.isFinite(consumptionKl) ? consumptionKl : 0);

  let waterChargeExVat = 0;
  let sanitationChargeExVat = 0;

  const waterTiers: TariffCalculation["breakdown"]["waterTiers"] = [];
  const sanitationTiers: TariffCalculation["breakdown"]["sanitationTiers"] = [];

  // Water: block calculation (tier.min exclusive, tier.max inclusive)
  for (const tier of WATER_TARIFFS) {
    if (consumption <= tier.min) break;
    const tierStart = tier.min;
    const tierEnd = tier.max === Infinity ? consumption : Math.min(tier.max, consumption);
    const tierConsumption = Math.max(0, tierEnd - tierStart);

    if (tierConsumption > 0) {
      const amount = tierConsumption * tier.rate;
      waterChargeExVat += amount;
      waterTiers.push({ tier: tier.description, consumption: tierConsumption, rate: tier.rate, amount });
    }
  }

  // Add fixed water network charge (ex VAT)
  waterChargeExVat += WATER_NETWORK_CHARGE;

  // Sanitation: discharge-volume per block
  for (const tier of SANITATION_TARIFFS) {
    if (consumption <= tier.min) break;
    const tierStart = tier.min;
    const tierEnd = tier.max === Infinity ? consumption : Math.min(tier.max, consumption);
    const tierConsumption = Math.max(0, tierEnd - tierStart);

    if (tierConsumption > 0) {
      const dischargeVolume = tierConsumption * (tier.dischargePercent / 100);
      const amount = dischargeVolume * tier.rate;
      sanitationChargeExVat += amount;
      sanitationTiers.push({
        tier: tier.description,
        consumption: dischargeVolume,
        rate: tier.rate,
        amount
      });
    }
  }

  // Add fixed sanitation network charge (ex VAT)
  sanitationChargeExVat += SANITATION_NETWORK_CHARGE;

  const subtotalExVat = waterChargeExVat + sanitationChargeExVat;
  const totalInclVat = subtotalExVat * (1 + VAT_RATE);
  const vatAmount = totalInclVat - subtotalExVat;

  return {
    waterCharge: waterChargeExVat * (1 + VAT_RATE),
    sanitationCharge: sanitationChargeExVat * (1 + VAT_RATE),
    vatAmount,
    totalCharge: totalInclVat,
    subtotal: subtotalExVat,
    breakdown: {
      waterTiers,
      waterNetworkCharge: WATER_NETWORK_CHARGE,
      sanitationTiers,
      sanitationNetworkCharge: SANITATION_NETWORK_CHARGE
    }
  };
};

// "Excluding network charges" helper:
export const getConsumptionOnlyCharges = (consumptionKl: number) => {
  const full = calculateTariffs(consumptionKl);
  const waterNetworkInclVat = WATER_NETWORK_CHARGE * (1 + VAT_RATE);
  const sanitationNetworkInclVat = SANITATION_NETWORK_CHARGE * (1 + VAT_RATE);

  return {
    waterConsumptionOnly: full.waterCharge - waterNetworkInclVat,
    sanitationConsumptionOnly: full.sanitationCharge - sanitationNetworkInclVat,
    totalConsumptionOnly: full.totalCharge - waterNetworkInclVat - sanitationNetworkInclVat,
    networkCharges: {
      water: waterNetworkInclVat,
      sanitation: sanitationNetworkInclVat,
      total: waterNetworkInclVat + sanitationNetworkInclVat
    }
  };
};

export const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    minimumFractionDigits: 2
  }).format(amount);
