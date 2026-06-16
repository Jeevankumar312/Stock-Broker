import { useEffect, useMemo, useState } from "react";
import {
  getSubscriptions,
  saveSubscriptions as saveSubscriptionsRequest,
} from "../services/api.js";
import { createSocket } from "../services/socket.js";

const SUPPORTED_STOCKS = ["GOOG", "TSLA", "AMZN", "META", "NVDA"];
const INITIAL_PRICES = {
  GOOG: { symbol: "GOOG", price: 1000, previousPrice: 1000, trend: "same" },
  TSLA: { symbol: "TSLA", price: 800, previousPrice: 800, trend: "same" },
  AMZN: { symbol: "AMZN", price: 1500, previousPrice: 1500, trend: "same" },
  META: { symbol: "META", price: 900, previousPrice: 900, trend: "same" },
  NVDA: { symbol: "NVDA", price: 1200, previousPrice: 1200, trend: "same" },
};

export default function Dashboard({ user, onUserChange, onLogout }) {
  const [subscriptions, setSubscriptions] = useState(user.subscriptions || []);
  const [prices, setPrices] = useState(INITIAL_PRICES);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [message, setMessage] = useState("");

  const socket = useMemo(() => createSocket(), []);

  useEffect(() => {
    socket.emit("user:join", { email: user.email });

    socket.on("stocks:update", ({ stocks, updatedAt }) => {
      setPrices((currentPrices) => {
        const nextPrices = { ...currentPrices };
        stocks.forEach((stock) => {
          nextPrices[stock.symbol] = stock;
        });
        return nextPrices;
      });
      setLastUpdated(updatedAt);
    });

    socket.on("subscriptions:updated", ({ subscriptions: nextSubscriptions }) => {
      setSubscriptions(nextSubscriptions);
    });

    socket.on("socket:error", ({ message: socketMessage }) => {
      setMessage(socketMessage);
    });

    return () => {
      socket.disconnect();
    };
  }, [socket, user.email]);

  useEffect(() => {
    const fetchSubscriptions = async () => {
      const data = await getSubscriptions(user.email);
      setSubscriptions(data.subscriptions);
      onUserChange(data);
    };

    fetchSubscriptions().catch(() => {
      setMessage("Could not load subscriptions.");
    });
  }, [onUserChange, user.email]);

  const saveSubscriptions = async (nextSubscriptions) => {
    setSubscriptions(nextSubscriptions);
    setMessage("");

    try {
      const data = await saveSubscriptionsRequest(user.email, nextSubscriptions);
      setSubscriptions(data.subscriptions);
      onUserChange(data);
      socket.emit("subscriptions:refresh", { email: user.email });
    } catch {
      setMessage("Could not save subscriptions.");
      setSubscriptions(subscriptions);
    }
  };

  const handleToggle = (symbol) => {
    const selected = new Set(subscriptions);

    if (selected.has(symbol)) {
      selected.delete(symbol);
    } else {
      selected.add(symbol);
    }

    saveSubscriptions([...selected]);
  };

  const rows = subscriptions.map((symbol) => prices[symbol] || INITIAL_PRICES[symbol]);

  return (
    <main className="dashboard-page">
      <header className="topbar">
        <div>
          <p className="eyebrow">Live portfolio</p>
          <h1>Stock Broker Dashboard</h1>
          <p className="muted">Signed in as {user.email}</p>
        </div>
        <button className="secondary" type="button" onClick={onLogout}>
          Logout
        </button>
      </header>

      <section className="summary-grid" aria-label="Dashboard summary">
        <div className="metric">
          <span>Subscribed</span>
          <strong>{subscriptions.length}</strong>
        </div>
        <div className="metric">
          <span>Supported Stocks</span>
          <strong>{SUPPORTED_STOCKS.length}</strong>
        </div>
        <div className="metric">
          <span>Last Updated</span>
          <strong>{formatTime(lastUpdated)}</strong>
        </div>
      </section>

      <div className="content-grid">
        <aside className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Subscriptions</p>
              <h2>Supported Stocks</h2>
            </div>
            <span className="status-pill">Socket.IO live</span>
          </div>

          <div className="checkbox-list">
            {SUPPORTED_STOCKS.map((symbol) => (
              <label className="stock-check" key={symbol}>
                <input
                  type="checkbox"
                  checked={subscriptions.includes(symbol)}
                  onChange={() => handleToggle(symbol)}
                />
                <span>{symbol}</span>
                <small>{formatCurrency(prices[symbol]?.price)}</small>
              </label>
            ))}
          </div>

          {message && <p className="error">{message}</p>}
        </aside>

        <section className="panel table-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Market feed</p>
              <h2>Live Stock Table</h2>
            </div>
            <span className="muted">Updates every second</span>
          </div>

          {rows.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Stock</th>
                    <th>Price</th>
                    <th>Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((stock) => (
                    <tr key={stock.symbol}>
                      <td>{stock.symbol}</td>
                      <td>{formatCurrency(stock.price)}</td>
                      <td>
                        <span className={`trend ${stock.trend}`}>
                          {stock.trend === "up" && "↑"}
                          {stock.trend === "down" && "↓"}
                          {stock.trend === "same" && "—"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="empty-state">
              Select one or more stocks to begin receiving user-specific updates.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

function formatCurrency(value = 0) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatTime(value) {
  if (!value) {
    return "Waiting";
  }

  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(value));
}
