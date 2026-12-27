# Zerodha Clone

Full-stack stock trading platform clone built with React, Node.js, Express, and MongoDB.

## Project Structure

```text
Zerodha-main/
├── backend/                   # Express + Mongoose API server
│   ├── model/                 # Mongoose models (Holdings, Orders, Positions)
│   ├── schemas/               # Mongoose schemas
│   ├── .env.example           # Environment variable template (copy to .env)
│   ├── index.js               # Server entry point
│   └── package.json
└── frontend/                  # React frontend (Create React App)
    ├── public/
    ├── src/
    │   └── landing_page/      # Home, About, Pricing, Products, Signup, Support
    └── package.json
```

## Local Setup

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Set MONGO_URL in .env
npm start
```

### Frontend

```bash
cd frontend
npm install
npm start
```
