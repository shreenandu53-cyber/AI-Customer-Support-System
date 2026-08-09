const express = require("express");

const {
  getAllTickets,
  updateTicketStatus,
  assignTicket,
  respondToTicket
} = require("../controllers/agentController");

const {
  protect,
  agentOnly
} = require("../middleware/authMiddleware");

const router = express.Router();


// ========================================
// AGENT ROUTES
// ========================================

// Get all tickets
router.get(
  "/tickets",
  protect,
  agentOnly,
  getAllTickets
);


// Update ticket status
router.put(
  "/tickets/:id/status",
  protect,
  agentOnly,
  updateTicketStatus
);


// Assign ticket to agent
router.put(
  "/tickets/:id/assign",
  protect,
  agentOnly,
  assignTicket
);


// Agent response
router.put(
  "/tickets/:id/respond",
  protect,
  agentOnly,
  respondToTicket
);


module.exports = router;