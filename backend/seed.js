require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Asha Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Iyer',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Neha Kulkarni',
    specialization: 'Paediatrics',
    consultationFee: 600,
    isAvailable: false,
  },
  {
    name: 'Dr. Vikram Patel',
    specialization: 'Orthopedics',
    consultationFee: 700,
    isAvailable: true,
  },
];

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing in .env');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding');

  for (const doc of SEED_DOCTORS) {
    await Doctor.findOneAndUpdate(
      { name: doc.name },
      { $setOnInsert: doc },
      { upsert: true, new: true }
    );
  }
  console.log('Seeded doctors (upserted by name)');

  const doctorEmail = 'doctor@medislot.com';
  const existingDoctorUser = await User.findOne({ email: doctorEmail });
  if (!existingDoctorUser) {
    const hashedPassword = await bcrypt.hash('Doctor@123', 10);
    await User.create({
      name: 'Dr. Asha Mehta',
      email: doctorEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'doctor',
    });
    console.log('Created doctor login account: doctor@medislot.com / Doctor@123');
  } else {
    console.log('Doctor login account already exists: doctor@medislot.com');
  }

  const adminEmail = 'admin@medislot.com';
  const existingAdminUser = await User.findOne({ email: adminEmail });
  if (!existingAdminUser) {
    const hashedAdminPassword = await bcrypt.hash('Admin@123', 10);
    await User.create({
      name: 'Clinic Admin',
      email: adminEmail,
      password: hashedAdminPassword,
      phone: '9876543211',
      role: 'admin',
    });
    console.log('Created admin login account: admin@medislot.com / Admin@123');
  } else {
    console.log('Admin login account already exists: admin@medislot.com');
  }

  await mongoose.disconnect();
  console.log('Seeding complete');
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
