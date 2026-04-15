const express = require("express");
const Report = require("../models/Report");
const protect = require("../middleware/authMiddleware");
const sendEmail = require("../utils/sendEmail");

const router = express.Router();

const generateReportId = () => {
  const random = Math.floor(100 + Math.random() * 900);
  return `SP-${Date.now()}-${random}`;
};

const isValidIndianPhone = (phone) =>
  /^[6-9]\d{9}$/.test(String(phone || "").trim());

const isValidName = (name) =>
  /^[A-Za-z ]{2,50}$/.test(String(name || "").trim());

router.post("/", async (req, res) => {
  try {
    const {
      reporterName,
      phone,
      reportType,
      dogType,
      petName,
      ownerNumber,
      location,
      description,
      liveLocation,
      userId,
    } = req.body;

    if (!reporterName || !phone || !reportType || !location || !description) {
      return res.status(400).json({ message: "Required fields are missing" });
    }

    if (!isValidName(reporterName)) {
      return res.status(400).json({ message: "Enter a valid reporter name" });
    }

    if (!isValidIndianPhone(phone)) {
      return res.status(400).json({
        message: "Enter a valid 10-digit Indian mobile number",
      });
    }

    if (ownerNumber && !isValidIndianPhone(ownerNumber)) {
      return res.status(400).json({
        message: "Owner number must be a valid 10-digit Indian mobile number",
      });
    }

    const report = await Report.create({
      userId: userId || null,
      reporterName: reporterName.trim(),
      phone: phone.trim(),
      reportType: reportType.trim(),
      dogType: dogType?.trim() || "",
      petName: petName?.trim() || "",
      ownerNumber: ownerNumber?.trim() || "",
      location: location.trim(),
      description: description.trim(),
      liveLocation: liveLocation || {},
      reportId: generateReportId(),
      status: "Volunteer Assigned",
      eta: "10 minutes",
    });

    await sendEmail(
      "📢 New Report Submitted - SafePaw",
      `
New report submitted successfully

Report ID: ${report.reportId}
Reporter Name: ${report.reporterName}
Phone: ${report.phone}
Report Type: ${report.reportType}
Dog Type: ${report.dogType || "Not given"}
Pet Name: ${report.petName || "Not given"}
Owner Number: ${report.ownerNumber || "Not given"}
Location Text: ${report.location}
Live Location: ${report.liveLocation?.link || "Not available"}
Description: ${report.description}

Team response:
- Status: ${report.status}
- ETA: ${report.eta}
- Feedback: Team is checking and may reach within 10 minutes
`
    );

    res.status(201).json({
      message: "Report submitted successfully",
      report,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to submit report" });
  }
});

router.get("/", protect, async (req, res) => {
  try {
    const reports = await Report.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });

    res.json({ reports });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch reports" });
  }
});

module.exports = router;