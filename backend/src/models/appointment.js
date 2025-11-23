// appointment.js

const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  userName: {
    type: String,
    required: true,
  },
  userEmail: {
    type: String,
    required: true,
  },
  userPhone: {
    type: String,
    required: true,
  },
  preferredDate: {
    type: Date,
    required: true,
  },
  preferredTime: {
    type: String,
    required: true,
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor', // Reference to your Doctor model
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Register',
    required: true,
},
  completed: {
  type: Boolean,
  default: false,
},
canceled: {
  type: Boolean,
  default: false,
},
canceledByUser: {
  type: Boolean,
  default: false,
}
});

const Appointment = mongoose.model('Appointment', appointmentSchema);

module.exports = Appointment;
