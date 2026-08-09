import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function AgentDashboard() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [urgencyFilter, setUrgencyFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [selectedStatus, setSelectedStatus] = useState({});
  const [messageText, setMessageText] = useState({});

  const [messages, setMessages] = useState({});
  const [loadingMessages, setLoadingMessages] = useState({});
  const [sendingMessage, setSendingMessage] = useState({});

  const token = localStorage.getItem("token");

  // =====================================================
  // API REQUEST
  // =====================================================

  const apiRequest = async (url, options = {}) => {
    if (!token) {
      throw new Error("Login token not found. Please login again.");
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });

    const text = await response.text();

    let data = {};

    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(
          `Server returned ${response.status}: ${text.substring(0, 200)}`
        );
      }
    }

    if (!response.ok) {
      throw new Error(
        data.message || `Request failed with status ${response.status}`
      );
    }

    return data;
  };

  // =====================================================
  // FETCH ALL TICKETS
  // =====================================================

  const fetchTickets = async () => {
    if (!token) {
      setError("Login token not found. Please login again.");
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await apiRequest(`${API_URL}/tickets`, {
        method: "GET",
      });

      if (Array.isArray(data)) {
        setTickets(data);
      } else if (Array.isArray(data.tickets)) {
        setTickets(data.tickets);
      } else {
        setTickets([]);
      }
    } catch (err) {
      console.error("Fetch tickets error:", err);
      setError(err.message);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  // =====================================================
  // LOAD MESSAGES
  // =====================================================

  const loadMessages = async (ticketId) => {
    try {
      setLoadingMessages((prev) => ({
        ...prev,
        [ticketId]: true,
      }));

      const data = await apiRequest(
        `${API_URL}/messages/${ticketId}`,
        {
          method: "GET",
        }
      );

      setMessages((prev) => ({
        ...prev,
        [ticketId]: data.messages || [],
      }));
    } catch (err) {
      console.error("Load messages error:", err);
      setError(err.message);
    } finally {
      setLoadingMessages((prev) => ({
        ...prev,
        [ticketId]: false,
      }));
    }
  };

  // =====================================================
  // SEND MESSAGE
  // =====================================================

  const sendMessage = async (ticketId) => {
    const text = messageText[ticketId];

    if (!text || !text.trim()) {
      setError("Please enter a message before sending.");
      return;
    }

    try {
      setError("");
      setSuccess("");

      setSendingMessage((prev) => ({
        ...prev,
        [ticketId]: true,
      }));

      await apiRequest(`${API_URL}/messages/${ticketId}`, {
        method: "POST",
        body: JSON.stringify({
          message: text.trim(),
        }),
      });

      setMessageText((prev) => ({
        ...prev,
        [ticketId]: "",
      }));

      setSuccess("Message sent successfully!");

      await loadMessages(ticketId);
      await fetchTickets();
    } catch (err) {
      console.error("Send message error:", err);
      setError(err.message);
    } finally {
      setSendingMessage((prev) => ({
        ...prev,
        [ticketId]: false,
      }));
    }
  };

  // =====================================================
  // ASSIGN TICKET
  // =====================================================

  const assignTicket = async (ticketId) => {
    try {
      setError("");
      setSuccess("");

      const payload = JSON.parse(
        atob(token.split(".")[1])
      );

      const agentId =
        payload.id ||
        payload._id ||
        payload.userId;

      if (!agentId) {
        throw new Error("Agent ID not found in login token.");
      }

      await apiRequest(
        `${API_URL}/tickets/${ticketId}/assign`,
        {
          method: "PUT",
          body: JSON.stringify({
            agentId,
          }),
        }
      );

      setSuccess("Ticket assigned successfully!");

      await fetchTickets();
    } catch (err) {
      console.error("Assign ticket error:", err);
      setError(err.message);
    }
  };

  // =====================================================
  // UPDATE STATUS
  // =====================================================

  const updateStatus = async (ticketId) => {
    const status = selectedStatus[ticketId];

    if (!status) {
      setError("Please select a status.");
      return;
    }

    try {
      setError("");
      setSuccess("");

      await apiRequest(
        `${API_URL}/tickets/${ticketId}/status`,
        {
          method: "PUT",
          body: JSON.stringify({
            status,
          }),
        }
      );

      setSuccess("Ticket status updated successfully!");

      await fetchTickets();
    } catch (err) {
      console.error("Update status error:", err);
      setError(err.message);
    }
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  // =====================================================
  // FILTER
  // =====================================================

  const filteredTickets = tickets.filter((ticket) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      !search ||
      ticket.subject?.toLowerCase().includes(search) ||
      ticket.description?.toLowerCase().includes(search) ||
      ticket.customer?.name?.toLowerCase().includes(search) ||
      ticket.customer?.email?.toLowerCase().includes(search) ||
      ticket.category?.toLowerCase().includes(search) ||
      ticket.urgency?.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" ||
      (ticket.status || "Open").toLowerCase() ===
        statusFilter.toLowerCase();

    const matchesUrgency =
      urgencyFilter === "All" ||
      (ticket.urgency || "").toLowerCase() ===
        urgencyFilter.toLowerCase();

    const matchesCategory =
      categoryFilter === "All" ||
      (ticket.category || "").toLowerCase() ===
        categoryFilter.toLowerCase();

    return (
      matchesSearch &&
      matchesStatus &&
      matchesUrgency &&
      matchesCategory
    );
  });

  // =====================================================
  // RESET FILTERS
  // =====================================================

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setUrgencyFilter("All");
    setCategoryFilter("All");
  };

  // =====================================================
  // STATISTICS
  // =====================================================

  const totalTickets = tickets.length;

  const openTickets = tickets.filter(
    (ticket) =>
      (ticket.status || "Open").toLowerCase() === "open"
  ).length;

  const inProgressTickets = tickets.filter(
    (ticket) =>
      (ticket.status || "").toLowerCase() === "in progress"
  ).length;

  const resolvedTickets = tickets.filter(
    (ticket) =>
      (ticket.status || "").toLowerCase() === "resolved"
  ).length;

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div>
      {/* HEADER */}

      <header className="dashboard-header">
        <div>
          <h1>AI Customer Support</h1>

          <p>
            Support Agent Dashboard
          </p>
        </div>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>
      </header>

      <main className="dashboard-content">

        {/* STATISTICS */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "18px",
            marginBottom: "30px",
          }}
        >
          <div
            style={{
              background: "white",
              padding: "22px",
              borderRadius: "15px",
              boxShadow:
                "0 8px 25px rgba(0,0,0,0.07)",
              borderLeft: "5px solid #6366f1",
            }}
          >
            <p>Total Tickets</p>
            <h2>{totalTickets}</h2>
          </div>

          <div
            style={{
              background: "white",
              padding: "22px",
              borderRadius: "15px",
              boxShadow:
                "0 8px 25px rgba(0,0,0,0.07)",
              borderLeft: "5px solid #2563eb",
            }}
          >
            <p>Open Tickets</p>
            <h2>{openTickets}</h2>
          </div>

          <div
            style={{
              background: "white",
              padding: "22px",
              borderRadius: "15px",
              boxShadow:
                "0 8px 25px rgba(0,0,0,0.07)",
              borderLeft: "5px solid #d97706",
            }}
          >
            <p>In Progress</p>
            <h2>{inProgressTickets}</h2>
          </div>

          <div
            style={{
              background: "white",
              padding: "22px",
              borderRadius: "15px",
              boxShadow:
                "0 8px 25px rgba(0,0,0,0.07)",
              borderLeft: "5px solid #16a34a",
            }}
          >
            <p>Resolved</p>
            <h2>{resolvedTickets}</h2>
          </div>
        </div>

        {/* TICKETS SECTION */}

        <div className="tickets-section">

          <div className="section-title">
            <div>
              <h2>Support Tickets</h2>

              <p>
                Manage and respond to customer
                support requests.
              </p>
            </div>

            <button onClick={fetchTickets}>
              Refresh
            </button>
          </div>

          {/* SEARCH */}

          <div
            style={{
              marginTop: "25px",
              marginBottom: "20px",
            }}
          >
            <label>
              <strong>
                🔎 Search Tickets
              </strong>
            </label>

            <input
              type="text"
              placeholder="Search by subject, customer, email, category, urgency..."
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(e.target.value)
              }
              style={{
                width: "100%",
                marginTop: "8px",
                padding: "13px",
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
                boxSizing: "border-box",
              }}
            />
          </div>

          {/* FILTERS */}

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "15px",
              marginBottom: "25px",
              padding: "18px",
              background: "#f8fafc",
              borderRadius: "10px",
              border: "1px solid #e2e8f0",
            }}
          >
            <div>
              <label>
                <strong>Status</strong>
              </label>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value)
                }
                style={{
                  width: "100%",
                  marginTop: "7px",
                  padding: "10px",
                }}
              >
                <option value="All">
                  All Statuses
                </option>

                <option value="Open">
                  Open
                </option>

                <option value="In Progress">
                  In Progress
                </option>

                <option value="Resolved">
                  Resolved
                </option>
              </select>
            </div>

            <div>
              <label>
                <strong>Urgency</strong>
              </label>

              <select
                value={urgencyFilter}
                onChange={(e) =>
                  setUrgencyFilter(e.target.value)
                }
                style={{
                  width: "100%",
                  marginTop: "7px",
                  padding: "10px",
                }}
              >
                <option value="All">
                  All Urgency
                </option>

                <option value="Low">
                  Low
                </option>

                <option value="Medium">
                  Medium
                </option>

                <option value="High">
                  High
                </option>
              </select>
            </div>

            <div>
              <label>
                <strong>Category</strong>
              </label>

              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value)
                }
                style={{
                  width: "100%",
                  marginTop: "7px",
                  padding: "10px",
                }}
              >
                <option value="All">
                  All Categories
                </option>

                <option value="Technical">
                  Technical
                </option>

                <option value="Billing">
                  Billing
                </option>

                <option value="Account">
                  Account
                </option>

                <option value="Other">
                  Other
                </option>
              </select>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "end",
              }}
            >
              <button
                onClick={resetFilters}
                style={{
                  width: "100%",
                }}
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* RESULT COUNT */}

          {!loading && (
            <p
              style={{
                color: "#64748b",
              }}
            >
              Showing{" "}
              <strong>
                {filteredTickets.length}
              </strong>{" "}
              of{" "}
              <strong>
                {tickets.length}
              </strong>{" "}
              tickets
            </p>
          )}

          {/* ERROR */}

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* SUCCESS */}

          {success && (
            <div className="success-message">
              {success}
            </div>
          )}

          {/* LOADING */}

          {loading && (
            <div className="empty-tickets">
              <h3>
                Loading tickets...
              </h3>
            </div>
          )}

          {/* NO TICKETS */}

          {!loading &&
            filteredTickets.length === 0 && (
              <div className="empty-tickets">
                <h3>
                  No tickets found
                </h3>

                <p>
                  Try changing your search
                  or filters.
                </p>
              </div>
            )}

          {/* TICKET LIST */}

          {!loading &&
            filteredTickets.map((ticket) => {

              const ticketMessages =
                messages[ticket._id] || [];

              return (
                <div
                  className="ticket-card"
                  key={ticket._id}
                >

                  {/* TOP */}

                  <div className="ticket-top">

                    <h3>
                      {ticket.subject}
                    </h3>

                    <span
                      className={`status ${
                        ticket.status
                          ? ticket.status
                              .toLowerCase()
                              .replace(/\s+/g, "-")
                          : "open"
                      }`}
                    >
                      {ticket.status || "Open"}
                    </span>

                  </div>

                  {/* CUSTOMER */}

                  <p>
                    <strong>
                      Customer:
                    </strong>{" "}
                    {ticket.customer?.name ||
                      "Unknown"}
                  </p>

                  <p>
                    <strong>
                      Email:
                    </strong>{" "}
                    {ticket.customer?.email ||
                      "Not available"}
                  </p>

                  {/* DESCRIPTION */}

                  <p className="ticket-description">
                    {ticket.description}
                  </p>

                  {/* CATEGORY */}

                  <div className="ticket-info">

                    <span>
                      Category:{" "}
                      <strong>
                        {ticket.category ||
                          "Other"}
                      </strong>
                    </span>

                    <span>
                      Urgency:{" "}
                      <strong>
                        {ticket.urgency ||
                          "Low"}
                      </strong>
                    </span>

                  </div>

                  {/* ASSIGNED AGENT */}

                  <p>
                    <strong>
                      Assigned Agent:
                    </strong>{" "}

                    {ticket.assignedAgent
                      ? ticket.assignedAgent.name
                      : "Not assigned"}
                  </p>

                  {/* ASSIGN */}

                  {!ticket.assignedAgent && (
                    <button
                      onClick={() =>
                        assignTicket(
                          ticket._id
                        )
                      }
                    >
                      Assign to Me
                    </button>
                  )}

                  {/* STATUS */}

                  <div
                    style={{
                      marginTop: "20px",
                      display: "flex",
                      gap: "10px",
                      alignItems: "center",
                      flexWrap: "wrap",
                    }}
                  >

                    <select
                      value={
                        selectedStatus[
                          ticket._id
                        ] ||
                        ticket.status ||
                        "Open"
                      }
                      onChange={(e) =>
                        setSelectedStatus(
                          (prev) => ({
                            ...prev,
                            [ticket._id]:
                              e.target.value,
                          })
                        )
                      }
                    >
                      <option value="Open">
                        Open
                      </option>

                      <option value="In Progress">
                        In Progress
                      </option>

                      <option value="Resolved">
                        Resolved
                      </option>
                    </select>

                    <button
                      onClick={() =>
                        updateStatus(
                          ticket._id
                        )
                      }
                    >
                      Update Status
                    </button>

                  </div>

                  {/* AI RESPONSE */}

                  {ticket.aiSuggestedResponse && (
                    <div className="ai-response">

                      <h4>
                        🤖 AI Suggested Response
                      </h4>

                      <p>
                        {
                          ticket.aiSuggestedResponse
                        }
                      </p>

                    </div>
                  )}

                  {/* AGENT RESPONSE */}

                  {ticket.agentResponse && (
                    <div className="agent-response">

                      <h4>
                        💬 Agent Response
                      </h4>

                      <p>
                        {ticket.agentResponse}
                      </p>

                    </div>
                  )}

                  {/* =================================================
                      CONVERSATION
                  ================================================= */}

                  <div
                    style={{
                      marginTop: "25px",
                      padding: "20px",
                      background: "#f8fafc",
                      borderRadius: "12px",
                      border:
                        "1px solid #e2e8f0",
                    }}
                  >

                    <div
                      style={{
                        display: "flex",
                        justifyContent:
                          "space-between",
                        alignItems: "center",
                        gap: "10px",
                        flexWrap: "wrap",
                      }}
                    >

                      <h3
                        style={{
                          margin: 0,
                        }}
                      >
                        💬 Customer Conversation
                      </h3>

                      <button
                        onClick={() =>
                          loadMessages(
                            ticket._id
                          )
                        }
                        disabled={
                          loadingMessages[
                            ticket._id
                          ]
                        }
                      >
                        {loadingMessages[
                          ticket._id
                        ]
                          ? "Loading..."
                          : "Load Messages"}
                      </button>

                    </div>

                    {/* MESSAGES */}

                    {ticketMessages.length > 0 && (

                      <div
                        style={{
                          marginTop: "18px",
                          display: "flex",
                          flexDirection:
                            "column",
                          gap: "12px",
                        }}
                      >

                        {ticketMessages.map(
                          (msg) => {

                            const isAgent =
                              msg.senderRole ===
                              "agent" ||
                              msg.senderRole ===
                              "admin";

                            return (
                              <div
                                key={msg._id}
                                style={{
                                  padding: "14px",
                                  borderRadius:
                                    "10px",
                                  background:
                                    isAgent
                                      ? "#ecfdf5"
                                      : "#eef2ff",
                                  border:
                                    "1px solid #e2e8f0",
                                }}
                              >

                                <div
                                  style={{
                                    display: "flex",
                                    justifyContent:
                                      "space-between",
                                    gap: "10px",
                                    marginBottom:
                                      "7px",
                                  }}
                                >

                                  <strong>
                                    {isAgent
                                      ? "You / Support Agent"
                                      : msg.sender
                                          ?.name ||
                                        "Customer"}
                                  </strong>

                                  {msg.createdAt && (
                                    <small
                                      style={{
                                        color:
                                          "#64748b",
                                      }}
                                    >
                                      {new Date(
                                        msg.createdAt
                                      ).toLocaleString()}
                                    </small>
                                  )}

                                </div>

                                <p
                                  style={{
                                    margin: 0,
                                    lineHeight:
                                      "1.6",
                                  }}
                                >
                                  {msg.message}
                                </p>

                              </div>
                            );
                          }
                        )}

                      </div>

                    )}

                    {ticketMessages.length === 0 &&
                      !loadingMessages[
                        ticket._id
                      ] && (
                        <p
                          style={{
                            color: "#64748b",
                            marginTop: "15px",
                          }}
                        >
                          Click "Load Messages" to
                          view the conversation.
                        </p>
                      )}

                    {/* SEND MESSAGE */}

                    <div
                      style={{
                        marginTop: "20px",
                      }}
                    >

                      <label>
                        <strong>
                          Reply to Customer
                        </strong>
                      </label>

                      <textarea
                        rows="4"
                        placeholder="Write your response to the customer..."
                        value={
                          messageText[
                            ticket._id
                          ] || ""
                        }
                        onChange={(e) =>
                          setMessageText(
                            (prev) => ({
                              ...prev,
                              [ticket._id]:
                                e.target.value,
                            })
                          )
                        }
                        style={{
                          width: "100%",
                          marginTop: "8px",
                          padding: "12px",
                          borderRadius: "8px",
                          border:
                            "1px solid #cbd5e1",
                          resize: "vertical",
                          boxSizing:
                            "border-box",
                          fontFamily:
                            "Arial, sans-serif",
                        }}
                      />

                      <button
                        onClick={() =>
                          sendMessage(
                            ticket._id
                          )
                        }
                        disabled={
                          sendingMessage[
                            ticket._id
                          ]
                        }
                        style={{
                          marginTop: "10px",
                        }}
                      >
                        {sendingMessage[
                          ticket._id
                        ]
                          ? "Sending..."
                          : "Send Message"}
                      </button>

                    </div>

                  </div>

                </div>
              );
            })}

        </div>

      </main>
    </div>
  );
}

export default AgentDashboard;