import { z } from 'zod';

const blockSchema = z.object({
  min: z.number(),
  max: z.number().nullable(),
  rate: z.number(),
  dischargeFactor: z.number().optional(),
});

const chargeBandsSchema = z.object({
  indigentAmount: z.number().optional(),
  bands: z.array(z.object({ minValue: z.number(), amount: z.number() })),
}).optional();

const consumptionServiceSchema = z.object({
  vatInclusive: z.boolean(),
  blocks: z.array(blockSchema).min(1),
  fixedCharge: z.number(),
  fixedChargeSingle: z.number().optional(),
  fixedChargeThree: z.number().optional(),
  fixedChargeBands: chargeBandsSchema,
  tierPeriodDays: z.number().positive().nullable(),
  description: z.string(),
  volumeRule: z.object({
    type: z.enum(['consumption', 'discharge_factor', 'fraction_of_water']),
    fraction: z.number().optional(),
    capKl: z.number().optional(),
  }).optional(),
  indigentOverride: z.object({
    freeUpTo: z.number(),
    bridgeTo: z.number(),
    bridgeRate: z.number(),
    thenBlocksFrom: z.number(),
  }).optional(),
});

const ratesSchema = z.object({
  vatInclusive: z.literal(false),
  residential: z.number(),
  commercial: z.number(),
  industrial: z.number(),
  agricultural: z.number(),
  freeValue: z.number().nullable(),
  billing: z.enum(['monthly', 'daily']),
  note: z.string().nullable(),
});

export const tariffSchema = z.object({
  metro: z.string(),
  name: z.string(),
  financialYear: z.string(),
  version: z.number().int(),
  effectiveFrom: z.string(),
  lastCheckedAt: z.string().nullable(),
  source: z.object({ document: z.string(), url: z.string().nullable() }),
  reviewFlags: z.array(z.object({ field: z.string(), message: z.string() })),
  services: z.object({
    electricity: consumptionServiceSchema,
    water: consumptionServiceSchema,
    sanitation: consumptionServiceSchema,
    rates: ratesSchema,
  }),
});

const inputSchema = z.object({
  electricityKwh: z.number().nonnegative().default(0),
  waterKl: z.number().nonnegative().default(0),
  sanitationKl: z.number().nonnegative().optional(),
  propertyValue: z.number().nonnegative().optional(),
  propertyCategory: z.enum(['residential', 'commercial', 'industrial', 'agricultural']).default('residential'),
  periodDays: z.number().positive().optional(),
  phase: z.enum(['single', 'three']).default('single'),
  indigent: z.boolean().default(false),
});

function cents(amount) {
  return Math.round(amount * 100);
}

function rands(centsValue) {
  return centsValue / 100;
}

function blockSpans(blocks, usage, scale, startLower = 0) {
  let lower = startLower;
  const spans = [];
  for (const block of blocks) {
    const upper = block.max == null ? Number.POSITIVE_INFINITY : block.max * scale;
    if (usage > lower) {
      const quantity = Math.min(usage, upper) - lower;
      if (quantity > 0) spans.push({ block, quantity });
    }
    lower = upper;
  }
  return spans;
}

function scaleFor(service, periodDays) {
  if (!service.tierPeriodDays || !periodDays) return 1;
  return periodDays / service.tierPeriodDays;
}

function fixedCharge(service, input) {
  if (input.indigent && service.fixedChargeBands?.indigentAmount != null) {
    return service.fixedChargeBands.indigentAmount;
  }
  if (service.fixedChargeBands && input.propertyValue != null) {
    const match = [...service.fixedChargeBands.bands].sort((a, b) => b.minValue - a.minValue)
      .find((band) => input.propertyValue >= band.minValue);
    if (match) return match.amount;
  }
  if (input.phase === 'three' && service.fixedChargeThree != null) return service.fixedChargeThree;
  if (input.phase === 'single' && service.fixedChargeSingle != null) return service.fixedChargeSingle;
  return service.fixedCharge;
}

function vatOf(totalCents, inclusive) {
  if (!inclusive) {
    const vat = Math.round(totalCents * 0.15);
    return { vatCents: vat, totalCents: totalCents + vat };
  }
  return { vatCents: Math.round(totalCents * 15 / 115), totalCents };
}

function consumptionLines(service, usage, input, unit) {
  const scale = scaleFor(service, input.periodDays);
  const spans = blockSpans(service.blocks, usage, scale);
  const lines = spans.map((span) => {
    const factor = service.volumeRule?.type === 'discharge_factor' ? (span.block.dischargeFactor ?? 1) : 1;
    const quantity = span.quantity * factor;
    const amountCents = cents(quantity * span.block.rate);
    const vat = vatOf(amountCents, service.vatInclusive);
    const upper = span.block.max == null ? 'and above' : String(span.block.max);
    return {
      service: unit === 'kWh' ? 'electricity' : unit === 'kL sewage' ? 'sanitation' : 'water',
      description: `${span.block.min}–${upper} ${unit}`,
      quantity: Math.round(quantity * 1000) / 1000,
      unit,
      rate: span.block.rate,
      amount: rands(vat.totalCents),
      vat: rands(vat.vatCents),
    };
  });
  const fixed = fixedCharge(service, input);
  if (fixed !== 0) {
    const amountCents = cents(fixed);
    const vat = vatOf(amountCents, service.vatInclusive);
    lines.push({
      service: lines[0]?.service ?? (unit === 'kWh' ? 'electricity' : 'water'),
      description: 'Fixed charge',
      quantity: 1,
      unit: 'month',
      rate: fixed,
      amount: rands(vat.totalCents),
      vat: rands(vat.vatCents),
    });
  }
  return lines;
}

function indigentWaterLines(service, usage, input) {
  const rule = service.indigentOverride;
  const lines = [];
  const push = (description, quantity, rate) => {
    const amountCents = cents(quantity * rate);
    const vat = vatOf(amountCents, service.vatInclusive);
    lines.push({
      service: 'water',
      description,
      quantity: Math.round(quantity * 1000) / 1000,
      unit: 'kL',
      rate,
      amount: rands(vat.totalCents),
      vat: rands(vat.vatCents),
    });
  };
  if (usage <= rule.freeUpTo) {
    push(`0–${rule.freeUpTo} kL indigent`, usage, 0);
  } else if (usage <= rule.bridgeTo) {
    push(`Indigent bridge to ${rule.bridgeTo} kL`, usage - rule.freeUpTo, rule.bridgeRate);
  } else {
    push(`Indigent bridge to ${rule.bridgeTo} kL`, rule.bridgeTo - rule.freeUpTo, rule.bridgeRate);
    const later = service.blocks.filter((block) => block.min >= rule.thenBlocksFrom);
    for (const span of blockSpans(later, usage, 1, rule.thenBlocksFrom)) {
      push(`${span.block.min}–${span.block.max ?? 'and above'} kL`, span.quantity, span.block.rate);
    }
  }
  return lines;
}

function sanitationVolume(service, input) {
  const rule = service.volumeRule ?? { type: 'consumption' };
  if (rule.type === 'fraction_of_water') {
    const volume = (input.waterKl ?? 0) * (rule.fraction ?? 1);
    return rule.capKl == null ? volume : Math.min(volume, rule.capKl);
  }
  return input.sanitationKl ?? input.waterKl ?? 0;
}

function ratesLine(rates, input) {
  if (input.propertyValue == null) return null;
  if (rates.freeValue == null) {
    return { missing: 'rates.freeValue' };
  }
  const annualRate = rates[input.propertyCategory];
  const taxable = Math.max(0, input.propertyValue - rates.freeValue);
  const amount = rates.billing === 'daily'
    ? ((taxable * annualRate) / 365) * (input.periodDays ?? (365 / 12))
    : (taxable * annualRate) / 12;
  const amountCents = cents(amount);
  return {
    service: 'rates',
    description: rates.billing === 'daily'
      ? `Property rates for ${input.periodDays ?? 'a standard'} days`
      : 'Property rates for the month',
    quantity: taxable,
    unit: 'R value',
    rate: annualRate,
    amount: rands(amountCents),
    vat: 0,
  };
}

function sum(lines, service) {
  return rands(lines.filter((line) => line.service === service).reduce((total, line) => total + cents(line.amount), 0));
}

export function calculateTariff(tariff, rawInput) {
  const parsedTariff = tariffSchema.parse(tariff);
  const input = inputSchema.parse(rawInput);
  const warnings = [];
  if (!parsedTariff.lastCheckedAt) {
    warnings.push('This tariff version has not been marked checked.');
  }
  for (const flag of parsedTariff.reviewFlags) warnings.push(flag.message);

  const electricity = consumptionLines(parsedTariff.services.electricity, input.electricityKwh, input, 'kWh')
    .map((line) => ({ ...line, service: 'electricity' }));

  const water = input.indigent && parsedTariff.services.water.indigentOverride
    ? indigentWaterLines(parsedTariff.services.water, input.waterKl, input)
    : consumptionLines(parsedTariff.services.water, input.waterKl, input, 'kL')
      .map((line) => ({ ...line, service: 'water' }));

  const sewage = sanitationVolume(parsedTariff.services.sanitation, input);
  const sanitation = consumptionLines(parsedTariff.services.sanitation, sewage, input, 'kL')
    .map((line) => ({ ...line, service: 'sanitation' }));

  const rates = ratesLine(parsedTariff.services.rates, input);
  if (rates?.missing) {
    warnings.push('Property rates are not available yet because the rates-free value has not been set.');
  }
  const lines = [...electricity, ...water, ...sanitation, ...(rates && !rates.missing ? [rates] : [])];

  return {
    metro: parsedTariff.metro,
    name: parsedTariff.name,
    financialYear: parsedTariff.financialYear,
    version: parsedTariff.version,
    effectiveFrom: parsedTariff.effectiveFrom,
    lastCheckedAt: parsedTariff.lastCheckedAt,
    source: parsedTariff.source,
    lines,
    totals: {
      electricity: sum(lines, 'electricity'),
      water: sum(lines, 'water'),
      sanitation: sum(lines, 'sanitation'),
      rates: sum(lines, 'rates'),
      vat: rands(lines.reduce((total, line) => total + cents(line.vat), 0)),
      grand: rands(lines.reduce((total, line) => total + cents(line.amount), 0)),
    },
    warnings,
  };
}
