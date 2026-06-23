import React, { useEffect, useState, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import DishCard from './components/DishCard';
import Header from './components/Header';
import Toast from './components/Toast';
import './App.css';

const BACKEND_URL = 'http://localhost:4000';

function App() {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [togglingIds, setTogglingIds] = useState(new Set());
  const [toast, setToast] = useState(null);
  const [connected, setConnected] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all' | 'published' | 'unpublished'
  const socketRef = useRef(null);

  // Show a toast notification
  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  // Fetch all dishes from the API
  const fetchDishes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${BACKEND_URL}/api/dishes`);
      if (!res.ok) throw new Error(`Server responded with ${res.status}`);
      const { data } = await res.json();
      setDishes(data);
    } catch (err) {
      setError('Cannot connect to the backend. Make sure the server is running on port 4000.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Toggle published status via API
  const handleToggle = useCallback(
    async (dishId) => {
      if (togglingIds.has(dishId)) return;

      setTogglingIds((prev) => new Set(prev).add(dishId));
      try {
        const res = await fetch(`${BACKEND_URL}/api/dishes/${dishId}/toggle`, {
          method: 'PATCH',
        });
        if (!res.ok) throw new Error('Failed to toggle dish');
        // State update comes via the socket event for real-time consistency
      } catch (err) {
        showToast(`Error: ${err.message}`, 'error');
        // Fallback: optimistically update locally if socket isn't connected
        if (!socketRef.current?.connected) {
          setDishes((prev) =>
            prev.map((d) =>
              d.dishId === dishId ? { ...d, isPublished: !d.isPublished } : d
            )
          );
        }
      } finally {
        setTogglingIds((prev) => {
          const next = new Set(prev);
          next.delete(dishId);
          return next;
        });
      }
    },
    [togglingIds, showToast]
  );

  // Socket.io: connect and listen for real-time updates
  useEffect(() => {
    const socket = io(BACKEND_URL, {
      autoConnect: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
    socketRef.current = socket;

    // Sync connected state — handle case where already connected before listeners attach
    if (socket.connected) setConnected(true);

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', () => setConnected(false));

    socket.on('dish:updated', (updatedDish) => {
      setDishes((prev) =>
        prev.map((d) => (d.dishId === updatedDish.dishId ? updatedDish : d))
      );
      const status = updatedDish.isPublished ? 'Published' : 'Hidden';
      showToast(
        `"${updatedDish.dishName}" is now ${status}`,
        updatedDish.isPublished ? 'success' : 'warning'
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [showToast]);

  // Initial data load
  useEffect(() => {
    fetchDishes();
  }, [fetchDishes]);

  // Filtered dishes
  const filteredDishes = dishes.filter((d) => {
    if (filter === 'published') return d.isPublished;
    if (filter === 'unpublished') return !d.isPublished;
    return true;
  });

  const publishedCount = dishes.filter((d) => d.isPublished).length;

  return (
    <div className="app">
      <Header
        totalCount={dishes.length}
        publishedCount={publishedCount}
        connected={connected}
        filter={filter}
        onFilterChange={setFilter}
      />

      <main className="main">
        {loading && (
          <div className="state-container">
            <div className="spinner" />
            <p>Loading dishes...</p>
          </div>
        )}

        {error && !loading && (
          <div className="state-container error-state">
            <span className="state-icon">⚠️</span>
            <p style={{ textAlign: 'center', maxWidth: '400px' }}>{error}</p>
            <code style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.25rem' }}>
              cd backend &amp;&amp; npm start
            </code>
            <button className="retry-btn" onClick={fetchDishes}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && filteredDishes.length === 0 && (
          <div className="state-container">
            <span className="state-icon">🍽️</span>
            <p>No dishes found</p>
          </div>
        )}

        {!loading && !error && filteredDishes.length > 0 && (
          <div className="grid">
            {filteredDishes.map((dish) => (
              <DishCard
                key={dish.dishId}
                dish={dish}
                isToggling={togglingIds.has(dish.dishId)}
                onToggle={handleToggle}
              />
            ))}
          </div>
        )}
      </main>

      {toast && (
        <Toast key={toast.id} message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}

export default App;
