import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { municipalTariffs2025 } from '../../legacy/src/data/municipalTariffs2025.ts';
import { metroBylaws, nationalLegalFramework } from '../../legacy/src/data/metroBylaws.ts';
import { municipalContacts } from '../../legacy/src/data/municipalContactInfo.ts';
import { constitutionBriefing } from '../../legacy/src/data/constitutionSA.ts';
import { southAfricanMunicipalities } from '../../legacy/src/data/southAfricanMunicipalities.ts';

const seedDir = path.dirname(fileURLToPath(import.meta.url));
const financialYear = '2026/27';

const reviewFlags = {
  'city-of-tshwane': [{
    field: 'services.rates.freeValue',
    message: 'Legacy figure is R150 000 (R15 000 plus a R135 000 rebate), taken from a February 2025 statement. The build brief says this is likely R250 000 for 2026/27. Not checked against the 2026/27 rates policy.',
  }],
  'city-of-johannesburg': [{
    field: 'services.rates.freeValue',
    message: 'Legacy figure is R200 000. The build brief says the 2026/27 residential exemption should be R300 000. Not checked against the 2026/27 rates policy.',
  }],
};

const volumeRules = {
  'city-of-cape-town': { type: 'fraction_of_water', fraction: 0.7, capKl: 35 },
  'city-of-tshwane': { type: 'discharge_factor' },
};

const tierPeriodDays = {
  'city-of-johannesburg': { electricity: 30.4 },
  'city-of-ekurhuleni': { water: 30.4375, sanitation: 30.4375 },
  mangaung: { water: 30.4375 },
};

function service(metroCode, name, source) {
  const period = tierPeriodDays[metroCode]?.[name] ?? null;
  return {
    vatInclusive: true,
    blocks: source.blocks.map((block) => ({
      min: block.min,
      max: block.max,
      rate: block.rate,
      ...(block.dischargeFactor == null ? {} : { dischargeFactor: block.dischargeFactor }),
    })),
    fixedCharge: source.fixedCharge ?? source.networkAccessCharge ?? 0,
    ...(source.fixedChargeSingle == null ? {} : { fixedChargeSingle: source.fixedChargeSingle }),
    ...(source.fixedChargeThree == null ? {} : { fixedChargeThree: source.fixedChargeThree }),
    tierPeriodDays: period,
    description: source.description,
  };
}

function capeTownBands(kind) {
  if (kind === 'water') {
    return { indigentAmount: 0, bands: [{ minValue: 1000000, amount: 100 }, { minValue: 500000, amount: 59.9 }, { minValue: 0, amount: 20 }] };
  }
  return { indigentAmount: 0, bands: [{ minValue: 1000000, amount: 80 }, { minValue: 500000, amount: 40 }, { minValue: 0, amount: 15 }] };
}

const tariffs = municipalTariffs2025.map((tariff) => {
  const water = service(tariff.code, 'water', { ...tariff.water, fixedCharge: tariff.water.networkAccessCharge });
  const sanitation = service(tariff.code, 'sanitation', { ...tariff.sanitation, fixedCharge: tariff.sanitation.networkAccessCharge });
  if (tariff.code === 'city-of-cape-town') {
    water.fixedChargeBands = capeTownBands('water');
    sanitation.fixedChargeBands = capeTownBands('sanitation');
    water.indigentOverride = { freeUpTo: 4.2, bridgeTo: 6, bridgeRate: 17.78, thenBlocksFrom: 6 };
    water.description += ' Fixed charge bands and the indigent bridge come from the legacy Cape Town calculator, which did not use networkAccessCharge.';
  }
  return {
    metro: tariff.code,
    name: tariff.municipality,
    province: tariff.province,
    financialYear,
    version: 1,
    effectiveFrom: '2026-07-01',
    lastCheckedAt: null,
    checkedBy: null,
    legacyUpdatedAt: tariff.lastUpdated,
    source: { document: tariff.source, url: null },
    reviewFlags: reviewFlags[tariff.code] ?? [],
    services: {
      electricity: service(tariff.code, 'electricity', tariff.electricity),
      water,
      sanitation: { ...sanitation, volumeRule: volumeRules[tariff.code] ?? { type: 'consumption' } },
      rates: {
        vatInclusive: false,
        residential: tariff.propertyRates.residential,
        commercial: tariff.propertyRates.commercial,
        industrial: tariff.propertyRates.industrial,
        agricultural: tariff.propertyRates.agricultural,
        freeValue: tariff.ratesFreeValue ?? null,
        billing: tariff.ratesBilling ?? 'monthly',
        note: tariff.ratesNote ?? null,
      },
    },
  };
});

const bylaws = [];
for (const entry of metroBylaws) {
  const sections = ['creditControl', 'waterAndSanitation', 'electricity', 'propertyRates', 'meteringAndBilling', 'disputes'];
  for (const section of sections) {
    bylaws.push({
      metro: entry.code,
      title: entry.municipality,
      section,
      text: entry[section],
      sourceUrl: null,
      lastCheckedAt: null,
    });
  }
  bylaws.push({
    metro: entry.code,
    title: entry.municipality,
    section: 'keyBylaws',
    text: entry.keyBylaws.join('\n'),
    sourceUrl: null,
    lastCheckedAt: null,
  });
}
bylaws.push({
  metro: 'national',
  title: 'National legal framework',
  section: 'framework',
  text: nationalLegalFramework,
  sourceUrl: null,
  lastCheckedAt: null,
});
bylaws.push({
  metro: 'national',
  title: 'Constitution of the Republic of South Africa, 1996',
  section: 'constitution',
  text: constitutionBriefing,
  sourceUrl: null,
  lastCheckedAt: null,
});

const contacts = [];
for (const contact of municipalContacts) {
  contacts.push({
    metro: contact.code,
    type: 'billing',
    name: contact.name,
    email: contact.billingEmail,
    phone: contact.callCentre,
    postal: contact.postalAddress ?? null,
    physical: contact.physicalAddress,
    sourceUrl: contact.disputeFormUrl ?? null,
    lastCheckedAt: null,
  });
  for (const [key, email] of Object.entries(contact.specializedEmails ?? {})) {
    contacts.push({
      metro: contact.code,
      type: 'other',
      name: key,
      email,
      phone: null,
      postal: null,
      physical: null,
      sourceUrl: null,
      lastCheckedAt: null,
    });
  }
}

const metros = southAfricanMunicipalities
  .filter((metro) => metro.type === 'metropolitan' && !metro.disabled)
  .map((metro) => ({
    metro: metro.value,
    name: metro.label,
    province: metro.province,
    valuationObjectionWindow: null,
    notes: 'The valuation objection window was not in the legacy data.',
  }));

await mkdir(seedDir, { recursive: true });
await writeFile(path.join(seedDir, 'tariffs.json'), `${JSON.stringify(tariffs, null, 2)}\n`);
await writeFile(path.join(seedDir, 'bylaws.json'), `${JSON.stringify(bylaws, null, 2)}\n`);
await writeFile(path.join(seedDir, 'contacts.json'), `${JSON.stringify(contacts, null, 2)}\n`);
await writeFile(path.join(seedDir, 'metros.json'), `${JSON.stringify(metros, null, 2)}\n`);
console.log(`Wrote ${tariffs.length} tariffs, ${bylaws.length} bylaws, ${contacts.length} contacts, ${metros.length} metros.`);
