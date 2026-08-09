const express = require("express");
const router = express.Router();

const Message = require("../models/Message");
const Ticket = require("../models/Ticket");

const { protect } = require("../middleware/authMiddleware");

// =====================================================
// GET MESSAGES FOR A TICKET
// =====================================================

router.get("/:ticketId", protect, async (req, res) => {
  try {
    const { ticketId } = req.params;

    // Find ticket
    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    // Get messages
    const messages = await Message.find({
      ticket: ticketId,
    })
      .populate("sender", "name email role")
      .sort({ createdAt: 1 });

    res.status(200).json({
      messages,
    });
  } catch (error) {
    console.error("❌ Get messages error:", error);

    res.status(500).json({
      message: "Failed to load messages",
      error: error.message,
    });
  }
});

// =====================================================
// SEND MESSAGE
// =====================================================

router.post("/:ticketId", protect, async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { message } = req.body;

    // Validate message
    if (!message || !message.trim()) {
      return res.status(400).json({
        message: "Message cannot be empty",
      });
    }

    // Find ticket
    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    // =================================================
    // CREATE MESSAGE
    // =================================================

    const newMessage = await Message.create({
      ticket: ticketId,
      sender: req.user.id,
      senderRole: req.user.role,
      message: message.trim(),
    });

    // Populate sender information
    const populatedMessage = await Message.findById(
      newMessage._id
    ).populate(
      "sender",
      "name email role"
    );

    // =================================================
    // UPDATE TICKET RESPONSE
    // =================================================

    if (
      req.user.role === "agent" ||
      req.user.role === "admin"
    ) {
      ticket.agentResponse = message.trim();
    }

    await ticket.save();

    // =================================================
    // RESPONSE
    // =================================================

    res.status(201).json({
      message: "Message sent successfully",
      newMessage: populatedMessage,
    });
  } catch (error) {
    console.error(
      "❌ Send message error:",
      error
    );

    res.status(500).json({
      message: "Failed to send message",
      error: error.message,
    });
  }
});

// =====================================================
// EXPORT ROUTER
// =====================================================

module.exports = router;