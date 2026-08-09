import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

function TicketChat({ ticketId }) {
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  // ============================================
  // LOAD MESSAGES
  // ============================================

  const fetchMessages = async () => {
    if (!token || !ticketId) {
      return;
    }

    try {
      setLoading(true);
      setError("");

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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load messages"
        );
      }

      setMessages(data.messages || []);
    } catch (err) {
      console.error("Load messages error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // LOAD WHEN COMPONENT OPENS
  // ============================================

  useEffect(() => {
    fetchMessages();
  }, [ticketId]);

  // ============================================
  // SEND MESSAGE
  // ============================================

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!messageText.trim()) {
      return;
    }

    if (!token) {
      setError("Login token not found.");
      return;
    }

    try {
      setSending(true);
      setError("");

      const response = await fetch(
        `${API_URL}/messages/${ticketId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: messageText.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to send message"
        );
      }

      setMessages((prev) => [
        ...prev,
        data.newMessage,
      ]);

      setMessageText("");
    } catch (err) {
      console.error("Send message error:", err);
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  // ============================================
  // UI
  // ============================================

  return (
    <div
      style={{
        marginTop: "20px",
        padding: "20px",
        background: "#f8fafc",
        borderRadius: "12px",
        border: "1px solid #e2e8f0",
      }}
    >
      <h3 style={{ marginTop: 0 }}>
        💬 Support Conversation
      </h3>

      {error && (
        <div
          style={{
            padding: "10px",
            marginBottom: "12px",
            background: "#fee2e2",
            color: "#b91c1c",
            borderRadius: "8px",
          }}
        >
          {error}
        </div>
      )}

      {loading ? (
        <p>Loading messages...</p>
      ) : messages.length === 0 ? (
        <p style={{ color: "#64748b" }}>
          No messages yet. Start the conversation.
        </p>
      ) : (
        <div
          style={{
            maxHeight: "350px",
            overflowY: "auto",
            marginBottom: "15px",
          }}
        >
          {messages.map((msg) => (
            <div
              key={msg._id}
              style={{
                background: "white",
                padding: "12px",
                borderRadius: "10px",
                marginBottom: "10px",
                border: "1px solid #e2e8f0",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "6px",
                }}
              >
                <strong>
                  {msg.sender?.name ||
                    (msg.senderRole === "agent"
                      ? "Support Agent"
                      : "Customer")}
                </strong>

                <span
                  style={{
                    fontSize: "12px",
                    color: "#64748b",
                  }}
                >
                  {msg.senderRole}
                </span>
              </div>

              <p
                style={{
                  margin: 0,
                  lineHeight: "1.5",
                }}
              >
                {msg.message}
              </p>

              {msg.createdAt && (
                <small
                  style={{
                    display: "block",
                    marginTop: "7px",
                    color: "#94a3b8",
                  }}
                >
                  {new Date(
                    msg.createdAt
                  ).toLocaleString()}
                </small>
              )}
            </div>
          ))}
        </div>
      )}

      <form onSubmit={sendMessage}>
        <textarea
          rows="3"
          value={messageText}
          onChange={(e) =>
            setMessageText(e.target.value)
          }
          placeholder="Type your message..."
          style={{
            width: "100%",
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            resize: "vertical",
            boxSizing: "border-box",
            fontFamily: "Arial, sans-serif",
          }}
        />

        <button
          type="submit"
          disabled={sending}
          style={{
            marginTop: "10px",
          }}
        >
          {sending
            ? "Sending..."
            : "Send Message"}
        </button>
      </form>
    </div>
  );
}

export default TicketChat;