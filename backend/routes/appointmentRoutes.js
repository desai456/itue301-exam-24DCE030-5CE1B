const express = require('express');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');

const router = express.Router();

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

// POST /api/v1/appointments — Patient only
router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  async (req, res, next) => {
    try {
      const { doctorId, timeSlot, visitType } = req.body;
      const bookingDate = req.normalizedDate;

      const doctor = await Doctor.findById(doctorId);
      if (!doctor || !doctor.isAvailable) {
        return res.status(400).json({
          success: false,
          message: 'Doctor does not exist or is currently unavailable.',
        });
      }

      const existingBooking = await Appointment.findOne({
        doctorId,
        date: bookingDate,
        timeSlot,
        status: { $ne: 'cancelled' },
      });

      if (existingBooking) {
        return res.status(409).json({
          success: false,
          message: 'This appointment slot is already booked.',
        });
      }

      // Fee computed strictly on server; client-supplied fee is ignored
      const fee =
        visitType === 'video'
          ? Math.round(doctor.consultationFee * 0.8)
          : doctor.consultationFee;

      const appointmentNo = `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

      const appointment = await Appointment.create({
        appointmentNo,
        patientId: req.user.id,
        doctorId,
        date: bookingDate,
        timeSlot,
        visitType,
        fee,
        status: 'booked',
      });

      // Trigger background SMS reminder without delaying 201 response
      appointmentEvents.emit('appointment-booked', {
        appointmentNo: appointment.appointmentNo,
        doctorName: doctor.name,
        date: bookingDate.toISOString().split('T')[0],
        timeSlot: appointment.timeSlot,
      });

      return res.status(201).json({
        success: true,
        data: appointment,
      });
    } catch (err) {
      return next(err);
    }
  }
);

// GET /api/v1/appointments/my — Patient only
router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization')
      .lean();

    return res.status(200).json({
      success: true,
      data: appointments,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/appointments — Doctor only (for DoctorPanel queue view)
router.get('/', authGuard, authorize('doctor'), async (_req, res, next) => {
  try {
    const appointments = await Appointment.find()
      .sort({ date: -1, timeSlot: 1 })
      .populate('doctorId', 'name specialization')
      .populate('patientId', 'name phone')
      .lean();

    return res.status(200).json({
      success: true,
      data: appointments,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/appointments/:id/cancel — Owner only
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointment.',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only appointments with status "booked" can be cancelled.',
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    return res.status(200).json({
      success: true,
      data: appointment,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/appointments/:id/status — Doctor only (forward-only transition)
router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    const expectedNext = NEXT_STATUS[appointment.status];
    if (!expectedNext) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance appointment from status "${appointment.status}".`,
      });
    }

    if (req.body?.status !== undefined && req.body.status !== expectedNext) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition. Expected next status: "${expectedNext}".`,
      });
    }

    appointment.status = expectedNext;
    await appointment.save();

    return res.status(200).json({
      success: true,
      data: appointment,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
