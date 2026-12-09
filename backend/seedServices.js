import mongoose from "mongoose";
import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import cloudinary from "./utils/cloudinary.js";
import Service from "./models/Service.js";

const PHOTO_DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "seed-images",
);
const SEED_PREFIX = "services/seed-"; // Cloudinary public_id prefix used for seed photos

const DAYS_AHEAD = 7; // bookable days, starting tomorrow
const pad = (n) => String(n).padStart(2, "0");
const day = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const icon = (seed, bg) =>
  `https://api.dicebear.com/7.x/icons/svg?seed=${seed}&backgroundColor=${bg}`;

const services = [
  {
    name: "Blood Sugar Test",
    shortDescription: "Fasting & post-meal glucose level check.",
    about:
      "Measures blood glucose levels to diagnose and monitor diabetes and prediabetes. Includes fasting blood sugar and HbA1c testing.",
    price: 150,
    imageUrl: icon("bloodsugar", "d1fae5"),
    photo: "S1.png",
    times: [
      ["09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "02:00 PM"],
      ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM"],
      ["09:00 AM", "10:30 AM", "12:00 PM", "02:00 PM"],
      ["09:00 AM", "11:00 AM", "02:00 PM", "04:00 PM"],
      ["09:00 AM", "10:00 AM", "11:00 AM"],
    ],
    instructions: [
      "Fast for 8-12 hours before the test",
      "Drink only water during fasting period",
      "Avoid exercise before the test",
      "Bring previous reports if available",
    ],
  },
  {
    name: "Complete Blood Count (CBC)",
    shortDescription: "Full blood panel including RBC, WBC and platelets.",
    about:
      "A comprehensive blood test that evaluates overall health and detects disorders including anemia, infection, and many other diseases.",
    price: 200,
    imageUrl: icon("cbc", "dbeafe"),
    photo: "S2.png",
    times: [
      ["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM"],
      ["08:00 AM", "09:30 AM", "11:00 AM", "01:00 PM"],
      ["08:00 AM", "10:00 AM", "12:00 PM"],
      ["08:00 AM", "09:00 AM", "11:00 AM"],
      ["08:00 AM", "10:00 AM", "12:00 PM"],
    ],
    instructions: [
      "No special preparation needed",
      "Inform doctor about any medications",
      "Stay hydrated before the test",
    ],
  },
  {
    name: "X-Ray",
    shortDescription: "Digital X-ray for chest, bones and joints.",
    about:
      "High-resolution digital X-ray imaging for diagnosing fractures, infections, and other conditions in bones and organs.",
    price: 350,
    imageUrl: icon("xray", "ede9fe"),
    photo: "S6.png",
    times: [
      ["09:00 AM", "10:30 AM", "12:00 PM", "02:00 PM", "04:00 PM"],
      ["09:00 AM", "11:00 AM", "01:00 PM", "03:00 PM"],
      ["09:00 AM", "11:00 AM", "02:00 PM"],
      ["09:00 AM", "12:00 PM", "03:00 PM"],
      ["09:00 AM", "11:00 AM"],
    ],
    instructions: [
      "Remove all metal objects and jewelry",
      "Wear comfortable clothing",
      "Inform staff if you are pregnant",
    ],
  },
  {
    name: "Ultrasound Scan",
    shortDescription: "Abdominal, pelvic and pregnancy ultrasound.",
    about:
      "Non-invasive imaging using sound waves to examine internal organs including abdomen, pelvis, and fetal development.",
    price: 600,
    imageUrl: icon("ultrasound", "fce7f3"),
    times: [
      ["10:00 AM", "11:30 AM", "01:00 PM", "03:00 PM"],
      ["10:00 AM", "12:00 PM", "02:00 PM"],
      ["10:00 AM", "01:00 PM", "03:30 PM"],
      ["10:00 AM", "12:00 PM"],
      ["10:00 AM", "01:00 PM"],
    ],
    instructions: [
      "Drink 4-6 glasses of water 1 hour before abdominal scan",
      "Do not urinate before the scan",
      "Fast for 4 hours before abdominal ultrasound",
    ],
  },
  {
    name: "ECG / EKG",
    shortDescription: "Heart rhythm and electrical activity test.",
    about:
      "Electrocardiogram records the electrical signals in the heart to detect heart problems including arrhythmias and heart attacks.",
    price: 300,
    imageUrl: icon("ecg", "fee2e2"),
    times: [
      ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM"],
      ["09:00 AM", "11:00 AM", "01:00 PM", "03:00 PM"],
      ["09:00 AM", "11:00 AM", "02:00 PM"],
      ["09:00 AM", "10:30 AM", "02:00 PM"],
      ["09:00 AM", "11:00 AM"],
    ],
    instructions: [
      "Avoid applying lotions or oils on skin before test",
      "Wear loose comfortable clothing",
      "Avoid caffeine before the test",
      "Relax and breathe normally during the test",
    ],
  },
  {
    name: "MRI Scan",
    shortDescription: "Detailed imaging of brain, spine and joints.",
    about:
      "Magnetic Resonance Imaging provides detailed images of organs and tissues without radiation, used for brain, spine, and joint diagnosis.",
    price: 3500,
    imageUrl: icon("mri", "d1fae5"),
    times: [
      ["09:00 AM", "11:00 AM", "01:00 PM", "03:00 PM"],
      ["09:00 AM", "11:00 AM", "02:00 PM"],
      ["10:00 AM", "01:00 PM"],
      ["09:00 AM", "12:00 PM"],
      ["10:00 AM", "02:00 PM"],
    ],
    instructions: [
      "Remove all metal objects, jewelry and piercings",
      "Inform staff about any implants or pacemakers",
      "No special diet preparation needed",
      "You may need to hold your breath during the scan",
    ],
  },
  {
    name: "CT Scan",
    shortDescription: "Cross-sectional body imaging with high accuracy.",
    about:
      "Computed Tomography provides detailed cross-sectional images of the body to diagnose injuries, tumors, and internal bleeding.",
    price: 2500,
    imageUrl: icon("ctscan", "dbeafe"),
    times: [
      ["09:00 AM", "11:00 AM", "01:00 PM", "03:00 PM"],
      ["10:00 AM", "12:00 PM", "02:00 PM"],
      ["09:00 AM", "11:00 AM"],
      ["10:00 AM", "01:00 PM"],
      ["09:00 AM", "12:00 PM"],
    ],
    instructions: [
      "Fast for 4 hours if contrast dye is needed",
      "Inform staff about kidney problems or allergies",
      "Remove all metal objects",
      "Inform staff if you are pregnant",
    ],
  },
  {
    name: "Thyroid Function Test",
    shortDescription: "TSH, T3 and T4 hormone level check.",
    about:
      "Tests to evaluate thyroid gland function by measuring TSH, T3, and T4 hormone levels to diagnose hypothyroidism and hyperthyroidism.",
    price: 400,
    imageUrl: icon("thyroid", "ede9fe"),
    photo: "S5.png",
    times: [
      ["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM"],
      ["08:00 AM", "09:30 AM", "11:00 AM"],
      ["08:00 AM", "10:00 AM", "12:00 PM"],
      ["08:00 AM", "09:00 AM"],
      ["08:00 AM", "10:00 AM"],
    ],
    instructions: [
      "Take the test in the morning",
      "Fast for 8 hours before the test",
      "Take thyroid medications after the test if prescribed",
    ],
  },
  {
    name: "Lipid Profile",
    shortDescription: "Cholesterol and triglyceride level test.",
    about:
      "Measures total cholesterol, LDL, HDL and triglycerides to assess cardiovascular risk and monitor heart health.",
    price: 250,
    imageUrl: icon("lipid", "fce7f3"),
    photo: "S3.png",
    times: [
      ["08:00 AM", "09:00 AM", "10:00 AM"],
      ["08:00 AM", "09:00 AM", "10:30 AM"],
      ["08:00 AM", "09:30 AM"],
      ["08:00 AM", "10:00 AM"],
      ["08:00 AM", "09:00 AM"],
    ],
    instructions: [
      "Fast for 9-12 hours before the test",
      "Drink only water during fasting",
      "Avoid alcohol for 24 hours before test",
      "Avoid heavy exercise before the test",
    ],
  },
  {
    name: "Urine Routine Test",
    shortDescription: "Complete urine analysis for kidney and infection check.",
    about:
      "Comprehensive urine examination to detect kidney disease, urinary tract infections, diabetes, and other metabolic conditions.",
    price: 100,
    imageUrl: icon("urine", "fee2e2"),
    times: [
      ["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM"],
      ["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM"],
      ["08:00 AM", "09:00 AM", "10:00 AM"],
      ["08:00 AM", "09:00 AM", "11:00 AM"],
      ["08:00 AM", "09:00 AM", "10:00 AM"],
    ],
    instructions: [
      "Collect mid-stream urine sample",
      "Use the sterile container provided",
      "First morning sample is preferred",
      "Do not contaminate the sample",
    ],
  },
  {
    name: "Blood Pressure Check",
    shortDescription: "Quick blood pressure and pulse reading.",
    about:
      "Measures systolic and diastolic blood pressure to screen for high or low blood pressure and to monitor heart health over time.",
    price: 100,
    imageUrl: icon("bloodpressure", "d1fae5"),
    photo: "S4.png",
    times: [
      ["09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "02:00 PM"],
      ["09:00 AM", "10:30 AM", "12:00 PM", "03:00 PM"],
      ["09:00 AM", "11:00 AM", "02:00 PM", "04:00 PM"],
      ["09:00 AM", "10:00 AM", "11:30 AM"],
      ["09:30 AM", "11:00 AM", "02:00 PM"],
    ],
    instructions: [
      "Rest quietly for 5 minutes before the reading",
      "Avoid caffeine and smoking for 30 minutes before",
      "Wear a top with sleeves that roll up easily",
      "Sit with your back supported and feet flat on the floor",
    ],
  },
  {
    name: "Vitamin D Test",
    shortDescription: "25-hydroxy vitamin D level check.",
    about:
      "Measures the amount of vitamin D in your blood to find out if you are low, which can affect bone, muscle and immune health.",
    price: 800,
    imageUrl: icon("vitamind", "fef3c7"),
    photo: "S7.jpg",
    times: [
      ["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM"],
      ["08:00 AM", "09:30 AM", "11:00 AM"],
      ["08:00 AM", "10:00 AM", "12:00 PM"],
      ["08:00 AM", "09:00 AM"],
      ["08:00 AM", "10:00 AM", "11:30 AM"],
    ],
    instructions: [
      "Fasting is usually not required, unless your doctor says so",
      "Tell the staff about any vitamin D or calcium supplements you take",
      "Bring previous reports if available",
    ],
  },
  {
    name: "Eye Checkup",
    shortDescription: "Vision test and glasses power check.",
    about:
      "Checks how clearly you see and measures the lens power you need for glasses, using a trial frame and standard vision tests.",
    price: 300,
    imageUrl: icon("eyecheck", "dbeafe"),
    photo: "S8.png",
    times: [
      ["10:00 AM", "11:00 AM", "12:00 PM", "03:00 PM"],
      ["10:00 AM", "11:30 AM", "02:00 PM", "04:00 PM"],
      ["10:00 AM", "12:00 PM", "03:00 PM"],
      ["10:30 AM", "01:00 PM", "03:30 PM"],
      ["10:00 AM", "11:00 AM", "02:00 PM"],
    ],
    instructions: [
      "Bring your current glasses or contact lenses",
      "Do not rub your eyes before the test",
      "Tell the staff about any eye drops, medicines or eye conditions",
      "If your eyes are dilated, vision may be blurry for a few hours, so arrange a ride",
    ],
  },
];

// Turns a service's time patterns into real dates for the next DAYS_AHEAD days
function build(svc) {
  const { times, photo, ...rest } = svc;
  const slots = {};
  for (let i = 1; i <= DAYS_AHEAD; i++) {
    slots[day(i)] = times[(i - 1) % times.length];
  }
  return { ...rest, available: true, dates: Object.keys(slots), slots };
}

const slug = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Uploads a local photo straight to Cloudinary (same public_id every time, so
// reseeding replaces it instead of piling up copies). The local file is kept.
async function uploadSeedPhoto(svc) {
  const file = path.join(PHOTO_DIR, svc.photo);
  if (!fs.existsSync(file)) throw new Error(`file not found: ${file}`);
  const r = await cloudinary.uploader.upload(file, {
    public_id: SEED_PREFIX + slug(svc.name),
    overwrite: true,
    invalidate: true,
    resource_type: "image",
  });
  return { imageUrl: r.secure_url, imagePublicId: r.public_id };
}

async function seedServices() {
  try {
    if (!process.argv.includes("--yes")) {
      console.log(
        "This script deletes the sample services and adds new ones.\n" +
          "Only run it against a demo or test database, never a real one.\n" +
          "To continue, run:  node seedServices.js --yes",
      );
      process.exit(0);
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log(" DB connected:", mongoose.connection.name);

    const names = services.map((s) => s.name);

    // Photos you uploaded yourself in the admin panel are kept on reseed
    const existing = await Service.find(
      { name: { $in: names } },
      "name imageUrl imagePublicId",
    ).lean();
    const customPhoto = new Map(
      existing
        .filter(
          (s) => s.imagePublicId && !s.imagePublicId.startsWith(SEED_PREFIX),
        )
        .map((s) => [
          s.name,
          { imageUrl: s.imageUrl, imagePublicId: s.imagePublicId },
        ]),
    );

    // Check Cloudinary once, so a wrong key gives one clear message
    let cloudOk = true;
    try {
      await cloudinary.api.ping();
    } catch (err) {
      cloudOk = false;
      console.warn(
        " Cloudinary not reachable (" +
          (err?.error?.message || err?.message || err) +
          "). Using placeholder icons. Check CLOUDINARY_* in backend/.env",
      );
    }

    // Upload the seed photos (only for services without a photo of your own)
    const uploaded = new Map();
    if (cloudOk) {
      for (const svc of services) {
        if (!svc.photo || customPhoto.has(svc.name)) continue;
        try {
          uploaded.set(svc.name, await uploadSeedPhoto(svc));
          console.log(`  Photo OK    ${svc.name}  <-  ${svc.photo}`);
        } catch (err) {
          console.warn(
            `  Photo FAIL  ${svc.name}: ${err?.error?.message || err.message}`,
          );
        }
      }
    }

    // Only the sample services are deleted; services added in the admin panel stay
    const removed = await Service.deleteMany({ name: { $in: names } });
    console.log(`  Cleared ${removed.deletedCount} previous sample services`);

    const docs = services.map((s) => ({
      ...build(s),
      ...(uploaded.get(s.name) || {}),
      ...(customPhoto.get(s.name) || {}),
    }));
    await Service.insertMany(docs);
    console.log(
      ` Inserted ${docs.length} services (${uploaded.size} seed photos, ${customPhoto.size} of your own kept)`,
    );

    await mongoose.disconnect();
    console.log(" Done! Go to localhost:5173/services to see them.");
    process.exit(0);
  } catch (err) {
    console.error(" Seed failed:", err.message);
    process.exit(1);
  }
}

seedServices();
