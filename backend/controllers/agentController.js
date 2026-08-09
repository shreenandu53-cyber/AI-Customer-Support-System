const Ticket = require("../models/Ticket");

// ========================================
// GET ALL TICKETS
// ========================================

const getAllTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find()
      .populate("customer", "name email")
      .populate("assignedAgent", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      tickets
    });

  } catch (error) {
    console.error("❌ Get All Tickets Error:", error);

    res.status(500).json({
      message: "Server error while fetching tickets"
    });
  }
};


// ========================================
// UPDATE TICKET STATUS
// ========================================

const updateTicketStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Open",
      "In Progress",
      "Resolved",
      "Closed"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid ticket status"
      });
    }

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found"
      });
    }

    res.status(200).json({
      message: "Ticket status updated successfully",
      ticket
    });

  } catch (error) {
    console.error("❌ Update Status Error:", error);

    res.status(500).json({
      message: "Server error while updating status"
    });
  }
};


// ========================================
// ASSIGN TICKET TO AGENT
// ========================================

const assignTicket = async (req, res) => {
  try {
    const { agentId } = req.body;

    if (!agentId) {
      return res.status(400).json({
        message: "Agent ID is required"
      });
    }

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      {
        assignedAgent: agentId,
        status: "In Progress"
      },
      { new: true }
    )
      .populate("customer", "name email")
      .populate("assignedAgent", "name email");

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found"
      });
    }

    res.status(200).json({
      message: "Ticket assigned successfully",
      ticket
    });

  } catch (error) {
    console.error("❌ Assign Ticket Error:", error);

    res.status(500).json({
      message: "Server error while assigning ticket"
    });
  }
};


// ========================================
// AGENT RESPONSE
// ========================================

const respondToTicket = async (req, res) => {
  try {
    const { agentResponse } = req.body;

    if (!agentResponse) {
      return res.status(400).json({
        message: "Agent response is required"
      });
    }

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      {
        agentResponse,
        status: "Resolved"
      },
      { new: true }
    )
      .populate("customer", "name email")
      .populate("assignedAgent", "name email");

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found"
      });
    }

    res.status(200).json({
      message: "Response added successfully",
      ticket
    });

  } catch (error) {
    console.error("❌ Agent Response Error:", error);

    res.status(500).json({
      message: "Server error while responding to ticket"
    });
  }
};


module.exports = {
  getAllTickets,
  updateTicketStatus,
  assignTicket,
  respondToTicket
};