import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { connectDb, mongoStatus } from '../db.js';
import { Bylaw, Contact, MetroSettings, Tariff } from '../models/index.js';

const seedDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../seed');

async function readJson(name) {
  return JSON.parse(await readFile(path.join(seedDir, name), 'utf8'));
}

await connectDb();
if (mongoStatus() !== 'connected') {
  console.error('MongoDB is not connected. Seed was not written.');
  process.exit(1);
}

const tariffs = await readJson('tariffs.json');
for (const tariff of tariffs) {
  await Tariff.replaceOne(
    { metro: tariff.metro, financialYear: tariff.financialYear, version: tariff.version },
    tariff,
    { upsert: true },
  );
}

const bylaws = await readJson('bylaws.json');
await Bylaw.deleteMany({ metro: { $in: [...new Set(bylaws.map((item) => item.metro))] } });
await Bylaw.insertMany(bylaws);

const contacts = await readJson('contacts.json');
await Contact.deleteMany({ metro: { $in: [...new Set(contacts.map((item) => item.metro))] } });
await Contact.insertMany(contacts);

const metros = await readJson('metros.json');
for (const metro of metros) {
  await MetroSettings.replaceOne({ metro: metro.metro }, metro, { upsert: true });
}

console.log(`Seeded ${tariffs.length} tariffs, ${bylaws.length} bylaws, ${contacts.length} contacts, ${metros.length} metro settings.`);
await mongoose.disconnect();
