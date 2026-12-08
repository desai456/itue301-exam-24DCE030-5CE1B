const express = require('express');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// GET /api/v1/admin/overview — Admin only (returns all clinic data without passwords)
router.get('/overview', authGuard, authorize('admin'), async (_req, res, next) => {
  try {
    const [users, doctors, appointments] = await Promise.all([
      User.find().select('-password').sort({ createdAt: -1 }).lean(),
      Doctor.find().sort({ name: 1 }).lean(),
      Appointment.find()
        .sort({ date: -1, createdAt: -1 })
        .populate('patientId', 'name email phone')
        .populate('doctorId', 'name specialization')
        .lean(),
    ]);

    const activeRevenue = appointments
      .filter((a) => a.status !== 'cancelled')
      .reduce((sum, a) => sum + (a.fee || 0), 0);

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          totalUsers: users.length,
          totalDoctors: doctors.length,
          availableDoctors: doctors.filter((d) => d.isAvailable).length,
          totalAppointments: appointments.length,
          activeRevenue,
        },
        users,
        doctors,
        appointments,
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
