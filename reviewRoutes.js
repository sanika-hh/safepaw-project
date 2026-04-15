const express = require("express");
const Review = require("../models/Review");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { name, rating, text, userId } = req.body;

    if (!name || !rating || !text) {
      return res.status(400).json({ message: "All review fields are required" });
    }

    const review = await Review.create({
      userId: userId || null,
      name: name.trim(),
      rating: Number(rating),
      text: text.trim(),
    });

    res.status(201).json({
      message: "Review submitted successfully",
      review,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to submit review" });
  }
});

router.get("/", async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 }).limit(20);
    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch reviews" });
  }
});

module.exports = router;