const express = require("express");
const User = require("../models/User");
const Contact = require("../models/Contact");
const Alert = require("../models/Alert");
const Driver = require("../models/Driver");
const Report = require("../models/Report");
const Review = require("../models/Review");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalContacts = await Contact.countDocuments();
    const totalAlerts = await Alert.countDocuments();
    const sosAlerts = await Alert.countDocuments({ type: "SOS" });
    const dangerAlerts = await Alert.countDocuments({ type: "DANGER" });
    const safeMessages = await Alert.countDocuments({ type: "SAFE" });
    const lowBatteryAlerts = await Alert.countDocuments({ type: "LOW_BATTERY" });
    const totalDrivers = await Driver.countDocuments();
    const totalReports = await Report.countDocuments();
    const totalReviews = await Review.countDocuments();

    const fiveStar = await Review.countDocuments({ rating: 5 });
    const fourStar = await Review.countDocuments({ rating: 4 });
    const threeStar = await Review.countDocuments({ rating: 3 });
    const twoStar = await Review.countDocuments({ rating: 2 });
    const oneStar = await Review.countDocuments({ rating: 1 });

    const reviewAgg = await Review.aggregate([
      {
        $group: {
          _id: null,
          avgRating: { $avg: "$rating" },
        },
      },
    ]);

    const averageRating =
      reviewAgg.length > 0 ? Number(reviewAgg[0].avgRating.toFixed(1)) : 0;

    res.json({
      totalUsers,
      totalContacts,
      totalAlerts,
      sosAlerts,
      dangerAlerts,
      safeMessages,
      lowBatteryAlerts,
      totalDrivers,
      totalReports,
      totalReviews,
      fiveStar,
      fourStar,
      threeStar,
      twoStar,
      oneStar,
      averageRating,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch stats" });
  }
});

router.get("/dashboard", protect, async (req, res) => {
  try {
    const myContacts = await Contact.countDocuments({ userId: req.user.id });
    const myAlerts = await Alert.countDocuments({ userId: req.user.id });
    const myReports = await Report.countDocuments({ userId: req.user.id });

    const latestAlert = await Alert.findOne({ userId: req.user.id }).sort({
      createdAt: -1,
    });

    const myRecentActivity = await Alert.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(4);

    res.json({
      myContacts,
      myAlerts,
      myReports,
      myLastAlertType: latestAlert ? latestAlert.type : "No alerts yet",
      myRecentActivity,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch dashboard data" });
  }
});

module.exports = router;