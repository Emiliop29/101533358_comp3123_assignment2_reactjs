
const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    first_name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50
    },
    last_name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254
    },
    position: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    salary: {
      type: Number,
      required: true,
      min: 0
    },
    date_of_joining: {
      type: Date,
      required: true
    },
    department: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    profile_picture: {
      type: String,
      default: ''
    },
    profile_picture_id: {
      type: String,
      default: '',
      select: false
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true
    }
  },
  {
    timestamps: {
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    }
  }
);

employeeSchema.index({ user: 1 });

module.exports = mongoose.model('Employee', employeeSchema);
