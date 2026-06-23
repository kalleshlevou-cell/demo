const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const initDb = require('./db');

const app = express();
const server = http.createServer(app);

// Socket.io for real-time updates
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// Initialize DB
const db = initDb();

// ─── Routes ──────────────────────────────────────────────────────────────────

/**
 * GET /api/dishes
 * Returns all dishes from the database.
 */
app.get('/api/dishes', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM dishes').all();
    // Convert SQLite integer back to boolean
    const dishes = rows.map((r) => ({ ...r, isPublished: r.isPublished === 1 }));
    res.json({ success: true, data: dishes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch dishes' });
  }
});

/**
 * PATCH /api/dishes/:dishId/toggle
 * Toggles the isPublished status of a dish and broadcasts the update via Socket.io.
 */
app.patch('/api/dishes/:dishId/toggle', (req, res) => {
  const { dishId } = req.params;

  try {
    const dish = db.prepare('SELECT * FROM dishes WHERE dishId = ?').get(dishId);

    if (!dish) {
      return res.status(404).json({ success: false, message: 'Dish not found' });
    }

    const newStatus = dish.isPublished === 1 ? 0 : 1;
    db.prepare('UPDATE dishes SET isPublished = ? WHERE dishId = ?').run(newStatus, dishId);

    const updated = { ...dish, isPublished: newStatus === 1 };

    // Emit real-time update to all connected clients
    io.emit('dish:updated', updated);

    res.json({ success: true, data: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to toggle dish status' });
  }
});

// ─── Socket.io ───────────────────────────────────────────────────────────────

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);
  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
