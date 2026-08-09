import React, { useEffect, useState } from "react";
import {
  getMessages,
  sendMessage,
} from "../services/messageService";

function MessageBox({ ticketId }) {
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // Load messages
  const loadMessages = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMessages(ticketId);
      setMessages(data);
    } catch (err) {
      console.error("❌ Load messages error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ticketId) {
      loadMessages();
    }
  }, [ticketId]);

  // Send message
  const handleSend = async (e) => {
    e.preventDefault();

    if (!messageText.trim()) {
      return;
    }

    try {
      setSending(true);
      setError("");

      const newMessage = await sendMessage(
        ticketId,
        messageText.trim()
      );

      setMessages((prev) => [
        ...prev,
        newMessage,
      ]);

      setMessageText("");
    } catch (err) {
      console.error("❌ Send message error:", err);
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      style={{
        marginTop: "25px",
        padding: "18px",
        background: "#f8fafc",
        borderRadius: "12px",
        border: "1px solid #e2e8f0",
      }}
    >
      <h4
        style={{
          marginTop: 0,
          marginBottom: "15px",
        }}
      >
        💬 Conversation
      </h4>

      {/* Messages */}
      <div
        style={{
          maxHeight: "300px",
          overflowY: "auto",
          padding: "10px",
          background: "white",
          borderRadius: "10px",
          border: "1px solid #e2e8f0",
        }}
      >
        {loading && (
          <p style={{ color: "#64748b" }}>
            Loading messages...
          </p>
        )}

        {!loading && messages.length === 0 && (
          <p style={{ color: "#64748b" }}>
            No messages yet.
          </p>
        )}

        {!loading &&
          messages.map((msg) => {
            const isAgent =
              msg.senderRole === "agent" ||
              msg.senderRole === "admin";

            return (
              <div
                key={msg._id}
                style={{
                  marginBottom: "15px",
                  padding: "12px",
                  borderRadius: "10px",
                  background: isAgent
                    ? "#eef2ff"
                    : "#f1f5f9",
                  borderLeft: isAgent
                    ? "4px solid #6366f1"
                    : "4px solid #64748b",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent:
                      "space-between",
                    gap: "10px",
                    marginBottom: "5px",
                  }}
                >
                  <strong>
                    {msg.sender?.name ||
                      (isAgent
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
                    whiteSpace: "pre-wrap",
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
            );
          })}
      </div>

      {/* Error */}
      {error && (
        <div
          style={{
            marginTop: "10px",
            padding: "10px",
            background: "#fee2e2",
            color: "#b91c1c",
            borderRadius: "8px",
          }}
        >
          {error}
        </div>
      )}

      {/* Send message */}
      <form
        onSubmit={handleSend}
        style={{
          marginTop: "15px",
        }}
      >
        <textarea
          rows="3"
          value={messageText}
          onChange={(e) =>
            setMessageText(e.target.value)
          }
          placeholder="Write a message to the customer..."
          disabled={sending}
          style={{
            width: "100%",
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            resize: "vertical",
            boxSizing: "border-box",
            fontFamily:
              "Arial, sans-serif",
          }}
        />

        <button
          type="submit"
          disabled={
            sending || !messageText.trim()
          }
          style={{
            marginTop: "10px",
            padding: "10px 18px",
            border: "none",
            borderRadius: "8px",
            cursor:
              sending || !messageText.trim()
                ? "not-allowed"
                : "pointer",
            opacity:
              sending || !messageText.trim()
                ? 0.6
                : 1,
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

export default MessageBox;