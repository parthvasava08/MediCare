// Adds fresh bookable dates for every doctor WITHOUT deleting or recreating.
import "dotenv/config";
import mongoose from "mongoose";
import Doctor from "./models/Doctor.js";

const DAYS_AHEAD = 7; // how many days from tomorrow every doctor should have slots.
const DEFAULT_SLOTS = [
  "09:00 AM",
  "10:00 AM",
  "11:30 AM",
  "02:00 PM",
  "04:00 PM",
];

const pad = (n) => String(n).padStart(2, "0");
const day = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("DB connected:", mongoose.connection.name);

  const tomorrow = day(1);
  const doctors = await Doctor.find({}, "name email schedule").lean();
  let updated = 0;

  for (const doc of doctors) {
    // lean() can return the stored Map as a plain object (or a Map in some setups)
    const raw =
      doc.schedule instanceof Map
        ? Object.fromEntries(doc.schedule)
        : doc.schedule || {};

    // Reuse this doctor's own old time patterns; fall back to defaults
    const templates = Object.keys(raw)
      .sort()
      .map((k) => raw[k])
      .filter((a) => Array.isArray(a) && a.length);
    if (!templates.length) templates.push(DEFAULT_SLOTS);

    const next = {};
    // keep future dates the doctor already has
    for (const [date, slots] of Object.entries(raw)) {
      if (date >= tomorrow && Array.isArray(slots) && slots.length)
        next[date] = slots;
    }
    // fill the missing days
    for (let i = 1; i <= DAYS_AHEAD; i++) {
      const d = day(i);
      if (!next[d]) next[d] = templates[(i - 1) % templates.length];
    }

    await Doctor.updateOne({ _id: doc._id }, { $set: { schedule: next } });
    updated++;
    console.log(`OK  ${doc.name}  (${Object.keys(next).length} days)`);
  }

  console.log(
    `\nDone. Refreshed slots for ${updated} doctors, ${tomorrow} onward.`,
  );
  await mongoose.disconnect();
  process.exit(0);
}

main().catch((e) => {
  console.error("Script failed:", e.message);
  process.exit(1);
});
