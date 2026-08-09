const API_URL = "http://localhost:5000/api";

const getToken = () => {
  return localStorage.getItem("token");
};

// Get messages for a ticket
export const getMessages = async (ticketId) => {
  const token = getToken();

  const response = await fetch(
    `${API_URL}/messages/${ticketId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to load messages"
    );
  }

  return data.messages || [];
};

// Send a message
export const sendMessage = async (
  ticketId,
  message
) => {
  const token = getToken();

  const response = await fetch(
    `${API_URL}/messages/${ticketId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        message,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to send message"
    );
  }

  return data.newMessage;
};