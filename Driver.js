const mongoose = require("mongoose");

const driverSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    mobileNumber: {
      type: String,
      required: true,
      trim: true,
    },
    dlNumber: {
      type: String,
      required: true,
      trim: true,
    },
    vehicleNumber: {
      type: String,
      required: true,
      trim: true,
    },
    warningCount: {
      type: Number,
      default: 0,
    },
    dogZone: {
      type: String,
      default: "Not assigned",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Driver", driverSchema);