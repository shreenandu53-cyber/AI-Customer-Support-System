const express = require("express");

const {
  createTicket,
  getMyTickets,
  getTicketById,
  getAllTickets,
  assignTicket,
  updateTicketStatus,
  addAgentResponse,
} = require("../controllers/ticketController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// =====================================================
// CUSTOMER ROUTES
// =====================================================

// CREATE TICKET
// POST /api/tickets
router.post("/", protect, createTicket);

// GET LOGGED-IN CUSTOMER'S TICKETS
// GET /api/tickets/my
router.get("/my", protect, getMyTickets);

// GET SINGLE CUSTOMER TICKET
// GET /api/tickets/:id
router.get("/:id", protect, getTicketById);


// =====================================================
// AGENT ROUTES
// =====================================================

// GET ALL TICKETS
// GET /api/tickets
router.get("/", protect, getAllTickets);

// ASSIGN TICKET TO AGENT
// PUT /api/tickets/:id/assign
router.put("/:id/assign", protect, assignTicket);

// UPDATE TICKET STATUS
// PUT /api/tickets/:id/status
router.put("/:id/status", protect, updateTicketStatus);

// ADD AGENT RESPONSE
// PUT /api/tickets/:id/response
router.put("/:id/response", protect, addAgentResponse);


module.exports = router;