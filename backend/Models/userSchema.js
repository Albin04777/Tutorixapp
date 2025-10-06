const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["student", "tutor", "admin"], required: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String },
    password: { type: String, required: true },

    // Tutor-specific fields
    subjects: [{ type: String }],
    bio: { type: String },
    qualification: { type: String },
    experience: { type: String },
    hourlyRate: { type: Number, default: 500 },

    // Ratings & favorites
    ratings: [{ type: Number }], // Array of ratings (1–5)
    favoriteTutors: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    // Admin control fields
    isSuspended: { type: Boolean, default: false }, // only relevant for tutors
    isBlocked: { type: Boolean, default: false },   // relevant for all users
  },
  { timestamps: true }
);

// Virtual: calculate average rating dynamically
userSchema.virtual("averageRating").get(function () {
  if (!this.ratings || this.ratings.length === 0) return 4.5; // default average
  const sum = this.ratings.reduce((a, b) => a + b, 0);
  return (sum / this.ratings.length).toFixed(1);
});

// Ensure virtuals are included in JSON output
userSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
