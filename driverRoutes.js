const express = require("express");
const Driver = require("../models/Driver");
const protect = require("../middleware/authMiddleware");
const sendEmail = require("../utils/sendEmail");

const router = express.Router();

const isValidIndianPhone = (phone) =>
  /^[6-9]\d{9}$/.test(String(phone || "").trim());

const isValidName = (name) =>
  /^[A-Za-z ]{2,50}$/.test(String(name || "").trim());

router.post("/register", protect, async (req, res) => {
  try {
    const { fullName, mobileNumber, dlNumber, vehicleNumber } = req.body;

    if (!fullName || !mobileNumber || !dlNumber || !vehicleNumber) {
      return res.status(400).json({ message: "All driver fields are required" });
    }

    if (!isValidName(fullName)) {
      return res.status(400).json({ message: "Enter a valid driver name" });
    }

    if (!isValidIndianPhone(mobileNumber)) {
      return res.status(400).json({
        message: "Enter a valid 10-digit Indian mobile number",
      });
    }

    const existingDriver = await Driver.findOne({ userId: req.user.id });

    if (existingDriver) {
      existingDriver.fullName = fullName.trim();
      existingDriver.mobileNumber = mobileNumber.trim();
      existingDriver.dlNumber = dlNumber.trim();
      existingDriver.vehicleNumber = vehicleNumber.trim();

      await existingDriver.save();

      await sendEmail(
        "🚗 Driver Profile Updated - SafePaw",
        `
Driver profile updated successfully

Name: ${existingDriver.fullName}
Mobile: ${existingDriver.mobileNumber}
DL Number: ${existingDriver.dlNumber}
Vehicle Number: ${existingDriver.vehicleNumber}
User ID: ${req.user.id}
`
      );

      return res.json({
        message: "Driver profile updated successfully",
        driver: existingDriver,
      });
    }

    const driver = await Driver.create({
      userId: req.user.id,
      fullName: fullName.trim(),
      mobileNumber: mobileNumber.trim(),
      dlNumber: dlNumber.trim(),
      vehicleNumber: vehicleNumber.trim(),
      dogZone: "School Circle",
    });

    await sendEmail(
      "🚘 Driver Registered - SafePaw",
      `
New driver registration created

Name: ${driver.fullName}
Mobile: ${driver.mobileNumber}
DL Number: ${driver.dlNumber}
Vehicle Number: ${driver.vehicleNumber}
Assigned Dog Zone: ${driver.dogZone}
User ID: ${req.user.id}
`
    );

    res.status(201).json({
      message: "Driver registered successfully",
      driver,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to register driver" });
  }
});

router.get("/me", protect, async (req, res) => {
  try {
    const driver = await Driver.findOne({ userId: req.user.id });
    res.json({ driver });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch driver data" });
  }
});

router.post("/warning", protect, async (req, res) => {
  try {
    const { location } = req.body;

    const driver = await Driver.findOne({ userId: req.user.id });

    if (!driver) {
      return res.status(404).json({ message: "Driver profile not found" });
    }

    driver.warningCount += 1;
    await driver.save();

    await sendEmail(
      "🐕 Driver Warning Triggered - SafePaw",
      `
Dog-sensitive driver warning triggered

Driver: ${driver.fullName}
Vehicle: ${driver.vehicleNumber}
Dog Zone: ${driver.dogZone}
Warning Count: ${driver.warningCount}
Location: ${location?.link || "Not available"}

Guidance:
- Slow down
- Watch for sudden dog crossing
- Use horn carefully
`
    );

    res.json({
      message: "Driver warning updated",
      warningCount: driver.warningCount,
      dogZone: driver.dogZone,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update warning" });
  }
});

module.exports = router;