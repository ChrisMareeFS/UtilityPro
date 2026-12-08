import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { calculateTariff } from '../src/tariffs/engine.js';

const tariffs = JSON.parse(await readFile(new URL('../seed/tariffs.json', import.meta.url), 'utf8'));
const byMetro = Object.fromEntries(tariffs.map((tariff) => [tariff.metro, tariff]));

function lineTotal(result, service) {
  return result.totals[service];
}

test('seed has all eight metros and leaves the disputed rates unchecked', () => {
  assert.equal(tariffs.length, 8);
  for (const tariff of tariffs) {
    assert.equal(tariff.lastCheckedAt, null);
    assert.equal(tariff.financialYear, '2026/27');
  }
  assert.equal(byMetro['city-of-tshwane'].services.rates.freeValue, 150000);
  assert.equal(byMetro['city-of-johannesburg'].services.rates.freeValue, 200000);
  assert.match(byMetro['city-of-tshwane'].reviewFlags[0].message, /R250 000/);
  assert.match(byMetro['city-of-johannesburg'].reviewFlags[0].message, /R300 000/);
});

test('Buffalo City electricity uses the first block and the fixed charge', () => {
  const result = calculateTariff(byMetro['buffalo-city'], { electricityKwh: 100 });
  assert.equal(lineTotal(result, 'electricity'), 544.76);
});

test('Cape Town daily rates match the worked statement example', () => {
  const result = calculateTariff(byMetro['city-of-cape-town'], {
    propertyValue: 3600000,
    periodDays: 28,
  });
  assert.equal(lineTotal(result, 'rates'), 1602.51);
});

test('Cape Town indigent water is free up to 4.2 kL and the fixed charge is zero', () => {
  const result = calculateTariff(byMetro['city-of-cape-town'], { waterKl: 4, indigent: true });
  assert.equal(lineTotal(result, 'water'), 0);
});

test('Ekurhuleni water splits 10 kL across the first two blocks', () => {
  const result = calculateTariff(byMetro['city-of-ekurhuleni'], { waterKl: 10 });
  assert.equal(lineTotal(result, 'water'), 480.5);
});

test('Johannesburg electricity block limits scale with the reading period', () => {
  const result = calculateTariff(byMetro['city-of-johannesburg'], {
    electricityKwh: 200,
    periodDays: 15.2,
  });
  assert.equal(lineTotal(result, 'electricity'), 943.5);
});

test('Johannesburg monthly rates use the unchecked R200 000 free value', () => {
  const result = calculateTariff(byMetro['city-of-johannesburg'], { propertyValue: 500000 });
  assert.equal(lineTotal(result, 'rates'), 236.38);
  assert.ok(result.warnings.some((warning) => warning.includes('R300 000')));
});

test('Tshwane 9 kL of water and sanitation has no consumption charge', () => {
  const result = calculateTariff(byMetro['city-of-tshwane'], { waterKl: 9 });
  assert.equal(lineTotal(result, 'water'), 224.09);
  assert.equal(lineTotal(result, 'sanitation'), 113.56);
  assert.ok(result.warnings.some((warning) => warning.includes('R250 000')));
});

test('Tshwane sanitation applies the discharge factor in each band', () => {
  const result = calculateTariff(byMetro['city-of-tshwane'], { sanitationKl: 20, waterKl: 0 });
  assert.equal(lineTotal(result, 'sanitation'), 320.7);
});

test('eThekwini electricity is a flat rate with no fixed charge', () => {
  const result = calculateTariff(byMetro.ethekwini, { electricityKwh: 50 });
  assert.equal(lineTotal(result, 'electricity'), 208.5);
});

test('Mangaung electricity uses only the first block for 100 kWh', () => {
  const result = calculateTariff(byMetro.mangaung, { electricityKwh: 100 });
  assert.equal(lineTotal(result, 'electricity'), 390);
});

test('Nelson Mandela Bay rates deduct only the R15 000 statutory amount', () => {
  const result = calculateTariff(byMetro['nelson-mandela-bay'], { propertyValue: 1015000 });
  assert.equal(lineTotal(result, 'rates'), 872.42);
});

test('a tariff with no property value does not invent a rates charge', () => {
  const result = calculateTariff(byMetro['buffalo-city'], { electricityKwh: 1 });
  assert.equal(lineTotal(result, 'rates'), 0);
  assert.equal(result.lines.some((line) => line.service === 'rates'), false);
});
