const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reporterName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    reportType: {
      type: String,
      required: true,
      trim: true,
    },
    dogType: {
      type: String,
      default: "",
      trim: true,
    },
    petName: {
      type: String,
      default: "",
      trim: true,
    },
    ownerNumber: {
      type: String,
      default: "",
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    liveLocation: {
      latitude: Number,
      longitude: Number,
      link: String,
    },
    status: {
      type: String,
      default: "Volunteer Assigned",
    },
    eta: {
      type: String,
      default: "10 minutes",
    },
    reportId: {
      type: String,
      unique: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Report", reportSchema);