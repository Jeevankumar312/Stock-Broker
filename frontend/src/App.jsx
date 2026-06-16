import { useEffect, useState } from "react";
import Dashboard from "./components/Dashboard.jsx";
import Login from "./components/Login.jsx";
import { login } from "./services/api.js";

const STORAGE_KEY = "stockDashboard.user";

export default function App() {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  const handleLogin = async (email) => {
    const data = await login(email);
    setUser(data);
  };

  return user ? (
    <Dashboard
      user={user}
      onUserChange={setUser}
      onLogout={() => setUser(null)}
    />
  ) : (
    <Login onLogin={handleLogin} />
  );
}
