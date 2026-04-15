const express = require("express");
const Contact = require("../models/Contact");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, async (req, res) => {
  try {
    const contacts = await Contact.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    res.json({ contacts });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch contacts" });
  }
});

router.post("/", protect, async (req, res) => {
  try {
    const { contacts } = req.body;

    if (!Array.isArray(contacts) || contacts.length === 0) {
      return res.status(400).json({ message: "Contacts are required" });
    }

    await Contact.deleteMany({ userId: req.user.id });

    const prepared = contacts.map((contact) => ({
      userId: req.user.id,
      name: contact.name.trim(),
      phone: contact.phone.trim(),
      email: contact.email ? contact.email.trim().toLowerCase() : "",
    }));

    const savedContacts = await Contact.insertMany(prepared);

    res.status(201).json({
      message: "Contacts saved successfully",
      contacts: savedContacts,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to save contacts" });
  }
});

module.exports = router;