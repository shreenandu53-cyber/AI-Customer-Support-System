# 🤖 AI Customer Support System

An AI-powered customer support ticket management system that helps businesses manage customer issues efficiently.

The system allows customers to create support tickets, while support agents can view, categorize, prioritize, assign, and respond to tickets. Gemini AI analyzes customer issues and generates suggested responses for support agents.

---

## 🚀 Features

### 👤 Customer Features

- Customer registration and login
- Secure authentication using JWT
- Create support tickets
- View previously created tickets
- View ticket status
- View ticket category
- View ticket urgency
- View assigned support agent
- View AI-generated suggested responses
- View agent responses
- Send messages to support agents
- View ticket conversation history
- Logout functionality

### 🧑‍💼 Support Agent Features

- Agent login
- Agent dashboard
- View all customer support tickets
- Search tickets
- Filter tickets by:
  - Status
  - Urgency
  - Category
- View customer information
- View ticket details
- Assign tickets to agents
- Update ticket status
- View AI-generated suggested responses
- Send responses to customers
- View customer-agent conversations
- Refresh ticket information
- Dashboard statistics

### 🤖 AI Features

- Automatically analyzes customer support issues
- Generates ticket categories
- Determines ticket urgency
- Generates suggested responses
- Helps support agents respond faster
- Uses Google Gemini AI for intelligent ticket analysis

---

## 🛠️ Tech Stack

### Frontend

- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- React Router

### Backend

- Node.js
- Express.js
- REST API
- JWT Authentication
- Mongoose

### Database

- MongoDB Atlas

### AI

- Google Gemini API

### Development Tools

- Visual Studio Code
- Git
- GitHub
- npm

---

## 🏗️ Project Architecture

```text
AI-Customer-Support-System
│
├── backend
│   │
│   ├── controllers
│   │   ├── agentController.js
│   │   ├── authController.js
│   │   └── ticketController.js
│   │
│   ├── middleware
│   │   └── authMiddleware.js
│   │
│   ├── models
│   │   ├── Message.js
│   │   ├── Ticket.js
│   │   └── User.js
│   │
│   ├── routes
│   │   ├── agentRoutes.js
│   │   ├── authRoutes.js
│   │   ├── messageRoutes.js
│   │   └── ticketRoutes.js
│   │
│   ├── services
│   │   └── geminiService.js
│   │
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── frontend
│   │
│   ├── public
│   │
│   ├── src
│   │   ├── assets
│   │   ├── components
│   │   │   ├── MessageBox.jsx
│   │   │   └── TicketChat.jsx
│   │   │
│   │   ├── pages
│   │   │   ├── AgentDashboard.jsx
│   │   │   ├── CustomerDashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   │
│   │   ├── services
│   │   │   ├── api.js
│   │   │   └── messageService.js
│   │   │
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
└── README.md