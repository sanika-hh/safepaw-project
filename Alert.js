const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["SOS", "DANGER", "SAFE", "LOW_BATTERY"],
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      latitude: Number,
      longitude: Number,
      link: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Alert", alertSchema);