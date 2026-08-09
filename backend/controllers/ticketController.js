const Ticket = require("../models/Ticket");
const { analyzeTicket } = require("../services/geminiService");


// =====================================================
// CREATE TICKET
// =====================================================

const createTicket = async (req, res) => {
  try {
    const { subject, description } = req.body;

    if (!subject || !description) {
      return res.status(400).json({
        message: "Subject and description are required",
      });
    }

    console.log("🤖 Analyzing ticket with Gemini AI...");

    const aiResult = await analyzeTicket(
      subject,
      description
    );

    console.log("🤖 AI Result:", aiResult);

    const ticket = await Ticket.create({
      customer: req.user.id,
      subject,
      description,
      category: aiResult.category,
      urgency: aiResult.urgency,
      aiSuggestedResponse: aiResult.aiSuggestedResponse,
    });

    res.status(201).json({
      message: "Ticket created successfully",
      ticket,
    });

  } catch (error) {
    console.error("❌ Create Ticket Error:", error);

    res.status(500).json({
      message: "Server error while creating ticket",
      error: error.message,
    });
  }
};


// =====================================================
// GET CUSTOMER TICKETS
// =====================================================

const getMyTickets = async (req, res) => {
  try {

    const tickets = await Ticket.find({
      customer: req.user.id,
    })
      .populate("customer", "name email")
      .populate("assignedAgent", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      tickets,
    });

  } catch (error) {

    console.error("❌ Get My Tickets Error:", error);

    res.status(500).json({
      message: "Server error while fetching tickets",
      error: error.message,
    });
  }
};


// =====================================================
// GET SINGLE TICKET
// =====================================================

const getTicketById = async (req, res) => {
  try {

    const ticket = await Ticket.findOne({
      _id: req.params.id,
      customer: req.user.id,
    })
      .populate("customer", "name email")
      .populate("assignedAgent", "name email");

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    res.status(200).json({
      ticket,
    });

  } catch (error) {

    console.error("❌ Get Ticket Error:", error);

    res.status(500).json({
      message: "Server error while fetching ticket",
      error: error.message,
    });
  }
};


// =====================================================
// GET ALL TICKETS - AGENT
// =====================================================

const getAllTickets = async (req, res) => {
  try {

    console.log("👨‍💼 Agent requesting all tickets...");

    const tickets = await Ticket.find()
      .populate("customer", "name email")
      .populate("assignedAgent", "name email")
      .sort({ createdAt: -1 });

    console.log(`🎫 Found ${tickets.length} tickets`);

    res.status(200).json({
      tickets,
    });

  } catch (error) {

    console.error("❌ Get All Tickets Error:", error);

    res.status(500).json({
      message: "Failed to get tickets",
      error: error.message,
    });
  }
};


// =====================================================
// ASSIGN TICKET TO AGENT
// =====================================================

const assignTicket = async (req, res) => {
  try {

    const { agentId } = req.body;

    if (!agentId) {
      return res.status(400).json({
        message: "Agent ID is required",
      });
    }

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    ticket.assignedAgent = agentId;

    await ticket.save();

    const updatedTicket = await Ticket.findById(ticket._id)
      .populate("customer", "name email")
      .populate("assignedAgent", "name email");

    res.status(200).json({
      message: "Ticket assigned successfully",
      ticket: updatedTicket,
    });

  } catch (error) {

    console.error("❌ Assign Ticket Error:", error);

    res.status(500).json({
      message: "Failed to assign ticket",
      error: error.message,
    });
  }
};


// =====================================================
// UPDATE TICKET STATUS
// =====================================================

const updateTicketStatus = async (req, res) => {
  try {

    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        message: "Status is required",
      });
    }

    const allowedStatuses = [
      "Open",
      "In Progress",
      "Resolved",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid ticket status",
      });
    }

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    ticket.status = status;

    await ticket.save();

    const updatedTicket = await Ticket.findById(ticket._id)
      .populate("customer", "name email")
      .populate("assignedAgent", "name email");

    res.status(200).json({
      message: "Ticket status updated successfully",
      ticket: updatedTicket,
    });

  } catch (error) {

    console.error("❌ Update Status Error:", error);

    res.status(500).json({
      message: "Failed to update ticket status",
      error: error.message,
    });
  }
};


// =====================================================
// ADD AGENT RESPONSE
// =====================================================

const addAgentResponse = async (req, res) => {
  try {

    const { agentResponse } = req.body;

    if (!agentResponse || !agentResponse.trim()) {
      return res.status(400).json({
        message: "Agent response is required",
      });
    }

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    ticket.agentResponse = agentResponse;

    await ticket.save();

    const updatedTicket = await Ticket.findById(ticket._id)
      .populate("customer", "name email")
      .populate("assignedAgent", "name email");

    res.status(200).json({
      message: "Agent response added successfully",
      ticket: updatedTicket,
    });

  } catch (error) {

    console.error("❌ Add Agent Response Error:", error);

    res.status(500).json({
      message: "Failed to add agent response",
      error: error.message,
    });
  }
};


// =====================================================
// EXPORT ALL CONTROLLERS
// =====================================================

module.exports = {
  createTicket,
  getMyTickets,
  getTicketById,
  getAllTickets,
  assignTicket,
  updateTicketStatus,
  addAgentResponse,
};