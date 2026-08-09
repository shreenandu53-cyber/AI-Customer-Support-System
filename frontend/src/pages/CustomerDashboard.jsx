import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

function CustomerDashboard() {
  const [tickets, setTickets] = useState([]);

  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingTickets, setLoadingTickets] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Message states
  const [messages, setMessages] = useState({});
  const [messageText, setMessageText] = useState({});
  const [loadingMessages, setLoadingMessages] = useState({});
  const [sendingMessage, setSendingMessage] = useState({});

  const token = localStorage.getItem("token");

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  // =====================================================
  // CHECK USER ROLE
  // =====================================================

  const isAgent =
    user.role === "agent" || user.role === "admin";

  // =====================================================
  // GO TO AGENT DASHBOARD
  // =====================================================

  const goToAgentDashboard = () => {
    window.location.href = "/agent-dashboard";
  };

  // =====================================================
  // GET MY TICKETS
  // =====================================================

  const fetchTickets = async () => {
    if (!token) {
      setError(
        "Login token not found. Please login again."
      );
      return;
    }

    try {
      setLoadingTickets(true);
      setError("");

      const response = await fetch(
        `${API_URL}/tickets/my`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const text = await response.text();

      let data = {};

      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error(
            "Backend returned an invalid response."
          );
        }
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load tickets."
        );
      }

      const ticketList = Array.isArray(data)
        ? data
        : data.tickets || [];

      setTickets(ticketList);
    } catch (err) {
      console.error(
        "Fetch tickets error:",
        err
      );

      setError(err.message);
    } finally {
      setLoadingTickets(false);
    }
  };

  // =====================================================
  // LOAD TICKETS
  // =====================================================

  useEffect(() => {
    fetchTickets();
  }, []);

  // =====================================================
  // CREATE TICKET
  // =====================================================

  const createTicket = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (
      !subject.trim() ||
      !description.trim()
    ) {
      setError(
        "Subject and description are required."
      );
      return;
    }

    if (!token) {
      setError(
        "Login token not found. Please login again."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/tickets`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            subject: subject.trim(),
            description: description.trim(),
          }),
        }
      );

      const text = await response.text();

      let data = {};

      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error(
            "Backend returned an invalid response."
          );
        }
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to create ticket."
        );
      }

      setMessage(
        "Ticket created successfully!"
      );

      setSubject("");
      setDescription("");

      await fetchTickets();
    } catch (err) {
      console.error(
        "Create ticket error:",
        err
      );

      setMessage("");
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOAD MESSAGES FOR TICKET
  // =====================================================

  const loadMessages = async (ticketId) => {
    if (!token) {
      setError(
        "Login token not found. Please login again."
      );
      return;
    }

    try {
      setLoadingMessages((prev) => ({
        ...prev,
        [ticketId]: true,
      }));

      const response = await fetch(
        `${API_URL}/messages/${ticketId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const text = await response.text();

      let data = {};

      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error(
            "Backend returned an invalid message response."
          );
        }
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to load messages."
        );
      }

      setMessages((prev) => ({
        ...prev,
        [ticketId]: data.messages || [],
      }));
    } catch (err) {
      console.error(
        "Load messages error:",
        err
      );

      setError(err.message);
    } finally {
      setLoadingMessages((prev) => ({
        ...prev,
        [ticketId]: false,
      }));
    }
  };

  // =====================================================
  // SEND CUSTOMER MESSAGE
  // =====================================================

  const sendMessage = async (ticketId) => {
    const text = messageText[ticketId];

    if (!text || !text.trim()) {
      setError(
        "Please enter a message before sending."
      );
      return;
    }

    if (!token) {
      setError(
        "Login token not found. Please login again."
      );
      return;
    }

    try {
      setError("");

      setSendingMessage((prev) => ({
        ...prev,
        [ticketId]: true,
      }));

      const response = await fetch(
        `${API_URL}/messages/${ticketId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: text.trim(),
          }),
        }
      );

      const responseText =
        await response.text();

      let data = {};

      if (responseText) {
        try {
          data = JSON.parse(responseText);
        } catch {
          throw new Error(
            "Backend returned an invalid response."
          );
        }
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to send message."
        );
      }

      setMessageText((prev) => ({
        ...prev,
        [ticketId]: "",
      }));

      await loadMessages(ticketId);

      setMessage(
        "Message sent successfully!"
      );

      await fetchTickets();
    } catch (err) {
      console.error(
        "Send message error:",
        err
      );

      setError(err.message);
    } finally {
      setSendingMessage((prev) => ({
        ...prev,
        [ticketId]: false,
      }));
    }
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "/login";
  };

  // =====================================================
  // STATISTICS
  // =====================================================

  const totalTickets = tickets.length;

  const openTickets = tickets.filter(
    (ticket) =>
      (ticket.status || "Open").toLowerCase() ===
      "open"
  ).length;

  const inProgressTickets = tickets.filter(
    (ticket) =>
      (ticket.status || "").toLowerCase() ===
      "in progress"
  ).length;

  const resolvedTickets = tickets.filter(
    (ticket) =>
      (ticket.status || "").toLowerCase() ===
      "resolved"
  ).length;

  // =====================================================
  // STATUS CLASS
  // =====================================================

  const getStatusClass = (status) => {
    return (status || "Open")
      .toLowerCase()
      .replace(/\s+/g, "-");
  };

  // =====================================================
  // URGENCY CLASS
  // =====================================================

  const getUrgencyClass = (urgency) => {
    return (urgency || "Low").toLowerCase();
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div>

      {/* =================================================
          HEADER
      ================================================= */}

      <header className="dashboard-header">

        <div>

          <h1>
            AI Customer Support
          </h1>

          <p>
            Welcome,{" "}
            {user.name || "Customer"}
          </p>

        </div>

        <div
          style={{
            display: "flex",
            gap: "10px",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >

          {/* AGENT DASHBOARD BUTTON */}

          {isAgent && (
            <button
              type="button"
              onClick={goToAgentDashboard}
              style={{
                padding: "10px 16px",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "600",
              }}
            >
              🛠️ Agent Dashboard
            </button>
          )}

          {/* LOGOUT */}

          <button
            className="logout-button"
            onClick={logout}
          >
            Logout
          </button>

        </div>

      </header>


      {/* =================================================
          MAIN
      ================================================= */}

      <main className="dashboard-content">


        {/* =================================================
            STATISTICS
        ================================================= */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "18px",
            marginBottom: "30px",
          }}
        >

          {/* TOTAL */}

          <div
            style={{
              background: "white",
              padding: "22px",
              borderRadius: "15px",
              boxShadow:
                "0 8px 25px rgba(0,0,0,0.07)",
            }}
          >

            <p
              style={{
                margin: 0,
                color: "#64748b",
              }}
            >
              Total Tickets
            </p>

            <h2
              style={{
                margin: "8px 0 0",
                color: "#1e1b4b",
              }}
            >
              {totalTickets}
            </h2>

          </div>


          {/* OPEN */}

          <div
            style={{
              background: "white",
              padding: "22px",
              borderRadius: "15px",
              boxShadow:
                "0 8px 25px rgba(0,0,0,0.07)",
            }}
          >

            <p
              style={{
                margin: 0,
                color: "#64748b",
              }}
            >
              Open
            </p>

            <h2
              style={{
                margin: "8px 0 0",
                color: "#2563eb",
              }}
            >
              {openTickets}
            </h2>

          </div>


          {/* IN PROGRESS */}

          <div
            style={{
              background: "white",
              padding: "22px",
              borderRadius: "15px",
              boxShadow:
                "0 8px 25px rgba(0,0,0,0.07)",
            }}
          >

            <p
              style={{
                margin: 0,
                color: "#64748b",
              }}
            >
              In Progress
            </p>

            <h2
              style={{
                margin: "8px 0 0",
                color: "#d97706",
              }}
            >
              {inProgressTickets}
            </h2>

          </div>


          {/* RESOLVED */}

          <div
            style={{
              background: "white",
              padding: "22px",
              borderRadius: "15px",
              boxShadow:
                "0 8px 25px rgba(0,0,0,0.07)",
            }}
          >

            <p
              style={{
                margin: 0,
                color: "#64748b",
              }}
            >
              Resolved
            </p>

            <h2
              style={{
                margin: "8px 0 0",
                color: "#16a34a",
              }}
            >
              {resolvedTickets}
            </h2>

          </div>

        </div>


        {/* =================================================
            CREATE TICKET
        ================================================= */}

        <section className="ticket-form-card">

          <h2>
            Create Support Ticket
          </h2>

          <p>
            Describe your problem and our AI
            will analyze it automatically.
          </p>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {message && (
            <div className="success-message">
              {message}
            </div>
          )}

          <form onSubmit={createTicket}>

            <div className="form-group">

              <label>
                Subject
              </label>

              <input
                type="text"
                placeholder="Example: Unable to login"
                value={subject}
                onChange={(e) =>
                  setSubject(e.target.value)
                }
                required
              />

            </div>


            <div className="form-group">

              <label>
                Description
              </label>

              <textarea
                rows="6"
                placeholder="Explain your issue in detail..."
                value={description}
                onChange={(e) =>
                  setDescription(
                    e.target.value
                  )
                }
                required
              />

            </div>


            <button
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Creating Ticket..."
                : "Create Ticket"}
            </button>

          </form>

        </section>


        {/* =================================================
            MY TICKETS
        ================================================= */}

        <section className="tickets-section">

          <div className="section-title">

            <div>

              <h2>
                My Tickets
              </h2>

              <p>
                View your previous support requests.
              </p>

            </div>

            <button
              onClick={fetchTickets}
              disabled={loadingTickets}
            >
              {loadingTickets
                ? "Loading..."
                : "Refresh"}
            </button>

          </div>


          {/* LOADING */}

          {loadingTickets &&
            tickets.length === 0 && (
              <div className="empty-tickets">

                <p>
                  Loading your tickets...
                </p>

              </div>
            )}


          {/* NO TICKETS */}

          {!loadingTickets &&
            tickets.length === 0 && (
              <div className="empty-tickets">

                <h3>
                  No tickets yet
                </h3>

                <p>
                  Create your first support
                  ticket above.
                </p>

              </div>
            )}


          {/* =================================================
              TICKET LIST
          ================================================= */}

          {tickets.map((ticket) => {

            const status =
              ticket.status || "Open";

            const urgency =
              ticket.urgency || "Low";

            const ticketMessages =
              messages[ticket._id] || [];

            return (

              <div
                className="ticket-card"
                key={ticket._id}
              >

                {/* TICKET TOP */}

                <div className="ticket-top">

                  <h3>
                    {ticket.subject}
                  </h3>

                  <span
                    className={`status ${getStatusClass(
                      status
                    )}`}
                  >
                    {status}
                  </span>

                </div>


                {/* DESCRIPTION */}

                <p className="ticket-description">
                  {ticket.description}
                </p>


                {/* CATEGORY + URGENCY */}

                <div
                  className="ticket-info"
                  style={{
                    alignItems: "center",
                  }}
                >

                  <span>
                    Category:{" "}
                    <strong>
                      {ticket.category ||
                        "Pending"}
                    </strong>
                  </span>

                  <span>
                    Urgency:{" "}

                    <span
                      className={`urgency-badge ${getUrgencyClass(
                        urgency
                      )}`}
                    >
                      {urgency}
                    </span>

                  </span>

                </div>


                {/* ASSIGNED AGENT */}

                {ticket.assignedAgent && (

                  <div className="ticket-info">

                    <span>
                      👤 Assigned Agent:{" "}

                      <strong>
                        {ticket.assignedAgent.name ||
                          "Support Agent"}
                      </strong>

                    </span>

                  </div>

                )}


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
                    MESSAGES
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
                      💬 Conversation
                    </h3>

                    <button
                      type="button"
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


                  {/* MESSAGE LIST */}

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

                          const isCustomer =
                            msg.senderRole ===
                            "customer";

                          return (

                            <div
                              key={msg._id}
                              style={{
                                padding: "14px",
                                borderRadius:
                                  "10px",
                                background:
                                  isCustomer
                                    ? "#eef2ff"
                                    : "#ecfdf5",
                                border:
                                  "1px solid #e2e8f0",
                              }}
                            >

                              <div
                                style={{
                                  display:
                                    "flex",
                                  justifyContent:
                                    "space-between",
                                  gap: "10px",
                                  marginBottom:
                                    "7px",
                                }}
                              >

                                <strong>
                                  {isCustomer
                                    ? "You"
                                    : msg.sender
                                        ?.name ||
                                      "Support Agent"}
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


                  {/* NO MESSAGES */}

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
                        Send Message to Support
                      </strong>
                    </label>

                    <textarea
                      rows="4"
                      placeholder="Write a message to the support agent..."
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
                        boxSizing: "border-box",
                        fontFamily:
                          "Arial, sans-serif",
                      }}
                    />

                    <button
                      type="button"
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


                {/* DATE */}

                {ticket.createdAt && (

                  <p
                    style={{
                      marginTop: "18px",
                      fontSize: "13px",
                      color: "#64748b",
                    }}
                  >
                    🕐 Created:{" "}
                    {new Date(
                      ticket.createdAt
                    ).toLocaleString()}
                  </p>

                )}

              </div>

            );
          })}

        </section>

      </main>

    </div>
  );
}

export default CustomerDashboard;