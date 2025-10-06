const mongoose = require("mongoose");

const availabilitySchema = new mongoose.Schema(
  {
    tutor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    tutorProfile: {
      subjects: {
        type: [{ type: String }],
        required: true, // Must have at least one subject
        default: [],
      },
      qualification: { type: String, default: "" },
      experience: { type: String, default: "" },
      hourlyRate: { type: Number, default: 0 },
      bio: { type: String, default: "" },
    },
    date: {
      type: String, // Format: YYYY-MM-DD
      required: true,
    },
    slots: [
      {
        subject: {
          type: String,
          required: true,
          trim: true,
        },
        startTime: {
          type: String,
          required: true, // e.g., "10:00"
        },
        endTime: {
          type: String,
          required: true, // e.g., "11:00"
        },
        isBooked: {
          type: Boolean,
          default: false,
        },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Availability", availabilitySchema);
