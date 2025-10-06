const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    // The user (student or tutor) receiving the notification
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // Message text shown to the user
    message: { type: String, required: true },

    // Optional: Link to a related appointment or page
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },

    // Has the user seen it?
    isRead: { type: Boolean, default: false },

    // Type of notification (optional but useful)
    type: {
      type: String,
      enum: ["booking", "confirmation", "cancellation", "general"],
      default: "general",
    },
  },
  { timestamps: true }
);

// ✅ Prevent OverwriteModelError
module.exports =
  mongoose.models.Notification ||
  mongoose.model("Notification", notificationSchema);
