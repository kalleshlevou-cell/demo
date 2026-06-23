# Dish Dashboard

A full-stack dish management dashboard with real-time updates.

## Tech Stack

| Layer    | Technology                  |
|----------|-----------------------------|
| Frontend | React 18 + Vite             |
| Backend  | Node.js + Express           |
| Database | SQLite (via better-sqlite3) |
| Realtime | Socket.io (WebSockets)      |

## Project Structure

```
.
├── backend/
│   ├── data/dishes.json   # Seed data
│   ├── db.js              # SQLite init & seeding
│   ├── server.js          # Express + Socket.io server
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/    # Header, DishCard, Toast
    │   ├── App.jsx        # Main app with Socket.io client
    │   └── main.jsx
    └── package.json
```

## Getting Started

### 1. Start the Backend

```bash
cd backend
npm install
npm start
```

Server runs on **http://localhost:4000**

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

Dashboard opens on **http://localhost:3000**

## API Reference

| Method  | Endpoint                          | Description              |
|---------|-----------------------------------|--------------------------|
| GET     | `/api/dishes`                     | Fetch all dishes         |
| PATCH   | `/api/dishes/:dishId/toggle`      | Toggle isPublished status|

## Features

- Display all dishes with image, name, and publish status
- Toggle published/unpublished from the dashboard
- Filter dishes by All / Published / Unpublished
- **Real-time updates via WebSockets** — if a dish is toggled directly on the backend (e.g., via curl), the dashboard reflects the change instantly without a page refresh
- Toast notifications for every status change
- Live connection indicator

## Real-Time Demo

To simulate a backend-only change (bonus requirement), run this while the dashboard is open:

```bash
curl -X PATCH http://localhost:4000/api/dishes/3/toggle
```

The dashboard will update automatically.
