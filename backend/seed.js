import mongoose from "mongoose";
import bcrypt from "bcrypt";
import "dotenv/config";
import Doctor from "./models/Doctor.js";

// Slot dates are built from today, so the demo always has bookable days
// (day(1) = tomorrow, day(2) = the day after, and so on)
const day = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const date = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${date}`;
};

const doctors = [
  {
    name: "Dr. Sarah Johnson",
    email: "sarah.johnson@medicare.com",
    specialization: "Cardiologist",
    experience: "12 years",
    qualifications: "MBBS, MD (Cardiology)",
    location: "City Hospital, Block A",
    about: "Expert in heart rhythm, cardiac care, and coronary interventions.",
    fee: 700,
    available: true,
    availability: "Available",
    rating: 4.9,
    patients: "2k+",
    success: "98%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["09:00 AM", "10:00 AM", "11:30 AM", "12:30 PM"],
      [day(2)]: ["02:00 PM", "03:30 PM", "05:00 PM"],
      [day(3)]: ["10:00 AM", "12:00 PM"],
      [day(4)]: ["10:00 AM", "12:00 PM"],
      [day(5)]: ["02:00 PM", "04:00 PM"],
    },
  },
  {
    name: "Dr. Michael Chen",
    email: "michael.chen@medicare.com",
    specialization: "Neurologist",
    experience: "15 years",
    qualifications: "MBBS, DM (Neurology)",
    location: "NeuroCare Center, 2nd Floor",
    about: "Expert in migraine, stroke, epilepsy and neuro disorders.",
    fee: 900,
    available: false,
    availability: "Unavailable",
    rating: 4.5,
    patients: "1.8k+",
    success: "89%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["10:00 AM", "11:00 AM"],
      [day(2)]: ["03:00 PM", "04:30 PM"],
      [day(3)]: ["09:30 AM"],
    },
  },
  {
    name: "Dr. Emily Rodriguez",
    email: "emily.rodriguez@medicare.com",
    specialization: "Pediatrician",
    experience: "8 years",
    qualifications: "MBBS, DCH",
    location: "Sunrise Pediatrics, Sector 12",
    about: "Child specialist focusing on growth, nutrition, and immunity.",
    fee: 500,
    available: true,
    availability: "Available",
    rating: 4.8,
    patients: "3.2k+",
    success: "97%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["09:30 AM", "11:00 AM"],
      [day(2)]: ["01:30 PM", "03:00 PM"],
      [day(3)]: ["10:00 AM"],
    },
  },
  {
    name: "Dr. James Wilson",
    email: "james.wilson@medicare.com",
    specialization: "Orthopedic Surgeon",
    experience: "18 years",
    qualifications: "MBBS, MS (Orthopedics)",
    location: "OrthoPlus Clinic",
    about: "Joint replacement & sports injury expert.",
    fee: 1200,
    available: false,
    availability: "Unavailable",
    rating: 4.6,
    patients: "1.5k+",
    success: "92%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["10:30 AM"],
      [day(2)]: ["12:00 PM", "03:00 PM"],
      [day(3)]: ["05:30 PM"],
    },
  },
  {
    name: "Dr. Priya Sharma",
    email: "priya.sharma@medicare.com",
    specialization: "Dermatologist",
    experience: "10 years",
    qualifications: "MBBS, DDV",
    location: "SkinCare Hub, Green Plaza",
    about: "Acne, pigmentation, hair fall & skin treatment specialist.",
    fee: 600,
    available: true,
    availability: "Available",
    rating: 4.7,
    patients: "2.7k+",
    success: "94%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["09:00 AM", "10:30 AM", "12:00 PM"],
      [day(2)]: ["03:30 PM", "05:00 PM"],
      [day(3)]: ["11:00 AM"],
    },
  },
  {
    name: "Dr. Robert Brown",
    email: "robert.brown@medicare.com",
    specialization: "Psychiatrist",
    experience: "20 years",
    qualifications: "MBBS, MD (Psychiatry)",
    location: "MindWell Clinic",
    about: "Mood disorders, anxiety, therapy & behavioral care.",
    fee: 1100,
    available: false,
    availability: "Unavailable",
    rating: 4.4,
    patients: "3.1k+",
    success: "90%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["11:00 AM", "01:00 PM"],
      [day(2)]: ["03:00 PM", "05:00 PM"],
      [day(3)]: ["09:00 AM"],
    },
  },
  {
    name: "Dr. Lisa Wang",
    email: "lisa.wang@medicare.com",
    specialization: "Gynecologist",
    experience: "11 years",
    qualifications: "MBBS, DGO",
    location: "Women's Health Center",
    about: "Infertility, antenatal & gyne care expert.",
    fee: 750,
    available: true,
    availability: "Available",
    rating: 4.9,
    patients: "2.4k+",
    success: "96%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["09:15 AM", "10:45 AM"],
      [day(2)]: ["02:00 PM", "04:00 PM"],
      [day(3)]: ["11:30 AM"],
    },
  },
  {
    name: "Dr. David Kim",
    email: "david.kim@medicare.com",
    specialization: "Oncologist",
    experience: "16 years",
    qualifications: "MBBS, DM (Oncology)",
    location: "CancerCare Institute",
    about: "Specialist in chemotherapy, targeted therapy & cancer care.",
    fee: 1500,
    available: true,
    availability: "Available",
    rating: 4.6,
    patients: "2.9k+",
    success: "93%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["10:00 AM", "11:30 AM"],
      [day(2)]: ["02:30 PM", "04:30 PM"],
      [day(3)]: ["09:00 AM"],
    },
  },
  {
    name: "Dr. Rohan Mehta",
    email: "rohan.mehta@medicare.com",
    specialization: "ENT Specialist",
    experience: "9 years",
    qualifications: "MBBS, MS (ENT)",
    location: "City ENT Clinic",
    about: "Sinus, ear infection, tonsils & throat care.",
    fee: 550,
    available: true,
    availability: "Available",
    rating: 4.7,
    patients: "1.9k+",
    success: "95%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["09:00 AM"],
      [day(2)]: ["11:00 AM"],
      [day(3)]: ["04:00 PM"],
    },
  },
  {
    name: "Dr. Kavita Rao",
    email: "kavita.rao@medicare.com",
    specialization: "General Physician",
    experience: "7 years",
    qualifications: "MBBS",
    location: "Healthy Life Clinic",
    about: "General checkups, infections & viral fever expert.",
    fee: 400,
    available: true,
    availability: "Available",
    rating: 4.8,
    patients: "2.3k+",
    success: "97%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["09:30 AM"],
      [day(2)]: ["02:00 PM"],
      [day(3)]: ["10:30 AM"],
    },
  },
  {
    name: "Dr. Sameer Ali",
    email: "sameer.ali@medicare.com",
    specialization: "Pulmonologist",
    experience: "14 years",
    qualifications: "MBBS, MD (Pulmonary Medicine)",
    location: "LungCare Center",
    about: "Asthma, COPD & lung infection specialist.",
    fee: 900,
    available: true,
    availability: "Available",
    rating: 4.5,
    patients: "2.1k+",
    success: "91%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["10:00 AM"],
      [day(2)]: ["03:00 PM"],
      [day(3)]: ["09:00 AM"],
    },
  },
  {
    name: "Dr. Aditi Verma",
    email: "aditi.verma@medicare.com",
    specialization: "Dentist",
    experience: "6 years",
    qualifications: "BDS, MDS",
    location: "Smile Dental Care",
    about: "Braces, root canal, cleaning & whitening expert.",
    fee: 500,
    available: true,
    availability: "Available",
    rating: 4.7,
    patients: "1.6k+",
    success: "96%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["12:00 PM"],
      [day(2)]: ["03:00 PM"],
      [day(3)]: ["10:00 AM"],
    },
  },
  {
    name: "Dr. Neha Kapoor",
    email: "neha.kapoor@medicare.com",
    specialization: "Physiotherapist",
    experience: "9 years",
    qualifications: "BPT, MPT",
    location: "Rehab & Cure Center",
    about: "Sports injuries, muscle pain & recovery.",
    fee: 600,
    available: true,
    availability: "Available",
    rating: 4.6,
    patients: "2.2k+",
    success: "94%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["09:00 AM"],
      [day(2)]: ["12:30 PM"],
      [day(3)]: ["03:30 PM"],
    },
  },
  {
    name: "Dr. Ishaan Khanna",
    email: "ishaan.khanna@medicare.com",
    specialization: "Psychologist",
    experience: "10 years",
    qualifications: "BA, MA Psychology",
    location: "Mind Balance Clinic",
    about: "Therapy, depression, stress & relationship issues.",
    fee: 700,
    available: true,
    availability: "Available",
    rating: 4.4,
    patients: "1.3k+",
    success: "90%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["01:00 PM"],
      [day(2)]: ["03:00 PM"],
      [day(3)]: ["11:00 AM"],
    },
  },
  {
    name: "Dr. Virat Anand",
    email: "virat.anand@medicare.com",
    specialization: "Eye Specialist",
    experience: "13 years",
    qualifications: "MBBS, MS (Ophthalmology)",
    location: "Vision Care Hospital",
    about: "Cataract, specs check & full eye treatment.",
    fee: 800,
    available: true,
    availability: "Available",
    rating: 4.8,
    patients: "2.6k+",
    success: "95%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["10:00 AM"],
      [day(2)]: ["12:00 PM"],
      [day(3)]: ["02:00 PM"],
    },
  },
  {
    name: "Dr. Jatin Arora",
    email: "jatin.arora@medicare.com",
    specialization: "Gastroenterologist",
    experience: "17 years",
    qualifications: "MBBS, DM (Gastro)",
    location: "Digestive Health Clinic",
    about: "Stomach, liver & intestine treatment with GI endoscopy.",
    fee: 1300,
    available: true,
    availability: "Available",
    rating: 4.7,
    patients: "3.4k+",
    success: "93%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["11:00 AM"],
      [day(2)]: ["03:30 PM"],
      [day(3)]: ["10:00 AM"],
    },
  },
  {
    name: "Dr. Aarav Singh",
    email: "aarav.singh@medicare.com",
    specialization: "Urologist",
    experience: "12 years",
    qualifications: "MBBS, MS, MCh (Urology)",
    location: "UroPlus Hospital",
    about: "Kidney stones, UTI & prostate treatment.",
    fee: 1400,
    available: true,
    availability: "Available",
    rating: 4.5,
    patients: "1.8k+",
    success: "92%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["09:45 AM"],
      [day(2)]: ["02:30 PM"],
      [day(3)]: ["04:00 PM"],
    },
  },
  {
    name: "Dr. Megha Shah",
    email: "megha.shah@medicare.com",
    specialization: "Nutritionist",
    experience: "8 years",
    qualifications: "BSc, MSc Nutrition",
    location: "FitLife Clinic",
    about: "Weight loss, diabetes diet, PCOS & healthy plans.",
    fee: 500,
    available: true,
    availability: "Available",
    rating: 4.7,
    patients: "2.0k+",
    success: "94%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["11:00 AM"],
      [day(2)]: ["01:00 PM"],
      [day(3)]: ["03:00 PM"],
    },
  },
  {
    name: "Dr. Helena Grace",
    email: "helena.grace@medicare.com",
    specialization: "Radiologist",
    experience: "10 years",
    qualifications: "MBBS, MD (Radiology)",
    location: "Metro Diagnostics Center",
    about: "X-ray, MRI, CT-scan, ultrasound diagnostic expert.",
    fee: 1000,
    available: true,
    availability: "Available",
    rating: 4.8,
    patients: "2.3k+",
    success: "95%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["10:00 AM"],
      [day(2)]: ["12:00 PM"],
      [day(3)]: ["03:00 PM"],
    },
  },
  {
    name: "Dr. Kabir Malhotra",
    email: "kabir.malhotra@medicare.com",
    specialization: "Nephrologist",
    experience: "14 years",
    qualifications: "MBBS, DM (Nephrology)",
    location: "KidneyCare Institute",
    about: "Kidney specialist: dialysis, transplant, kidney disorders.",
    fee: 1600,
    available: true,
    availability: "Available",
    rating: 4.6,
    patients: "2.9k+",
    success: "91%",
    imageUrl: "",
    schedule: {
      [day(1)]: ["09:00 AM", "11:00 AM"],
      [day(2)]: ["02:00 PM"],
      [day(3)]: ["05:00 PM"],
    },
  },
];

async function seed() {
  try {
    if (!process.argv.includes("--yes")) {
      console.log(
        "This script deletes the sample doctors and adds new ones.\n" +
          "Only run it against a demo or test database, never a real one.\n" +
          "To continue, run:  node seed.js --yes",
      );
      process.exit(0);
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ DB connected to database:", mongoose.connection.name);
    const sampleEmails = doctors.map((d) => d.email);

    // Remember photos that were already uploaded, so reseeding keeps them
    const existing = await Doctor.find(
      { email: { $in: sampleEmails } },
      "email imageUrl imagePublicId",
    ).lean();
    const keepPhoto = new Map(
      existing
        .filter((d) => d.imageUrl)
        .map((d) => [
          d.email,
          { imageUrl: d.imageUrl, imagePublicId: d.imagePublicId || null },
        ]),
    );

    const removed = await Doctor.deleteMany({ email: { $in: sampleEmails } });
    console.log(`  Cleared ${removed.deletedCount} previous sample doctors`);

    const hashedPassword = await bcrypt.hash("Doctor@123", 10);

    const docs = doctors.map((d) => ({
      ...d,
      ...(keepPhoto.get(d.email) || {}),
      password: hashedPassword,
      owner: "seed",
    }));
    console.log(`  Kept photos for ${keepPhoto.size} doctors`);

    await Doctor.insertMany(docs);
    console.log(` Inserted ${docs.length} doctors successfully`);
    console.log(
      " All demo doctors share the password: Doctor@123 (demo only, never use it in production)",
    );

    await mongoose.disconnect();
    console.log(" Done! Go to localhost:5173/doctors to see them.");
    process.exit(0);
  } catch (err) {
    console.error(" Seed failed:", err.message);
    process.exit(1);
  }
}

seed();
