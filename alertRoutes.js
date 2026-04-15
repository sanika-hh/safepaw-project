const express = require("express");
const Alert = require("../models/Alert");
const protect = require("../middleware/authMiddleware");
const sendEmail = require("../utils/sendEmail");

const router = express.Router();

router.post("/", protect, async (req, res) => {
  try {
    const { type, message, location } = req.body;

    if (!type || !message) {
      return res.status(400).json({ message: "Type and message are required" });
    }

    const alert = await Alert.create({
      userId: req.user.id,
      type,
      message,
      location: location || {},
    });

    let subject = "SafePaw Alert";
    if (type === "SOS") subject = "🚨 SOS Alert - SafePaw";
    if (type === "DANGER") subject = "⚠️ Danger Alert - SafePaw";
    if (type === "SAFE") subject = "✅ Safe Message - SafePaw";
    if (type === "LOW_BATTERY") subject = "🔋 Low Battery Alert - SafePaw";

    const emailText = `
SafePaw Women Safety Notification

User ID: ${req.user.id}
Type: ${type}
Message: ${message}
Time: ${new Date().toLocaleString()}
Location: ${location?.link || "Not available"}

Parent reply guidance:
- Are you okay?
- Share your exact status
- Stay safe, we are coming
`;

    await sendEmail(subject, emailText);

    res.status(201).json({
      message: "Alert saved successfully and email sent",
      alert,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to save alert",
      error: error.message,
    });
  }
});

module.exports = router;