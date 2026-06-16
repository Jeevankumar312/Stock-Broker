import { useState } from "react";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await onLogin(email.trim().toLowerCase());
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div>
          <p className="eyebrow">Client access</p>
          <h1>Stock Broker Dashboard</h1>
          <p className="muted">
            Sign in with your email to manage stock subscriptions and receive
            real-time market updates.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>
          <div className="auth-row">
            <input
              id="email"
              type="email"
              value={email}
              placeholder="user1@gmail.com"
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <button type="submit" disabled={isLoading}>
              {isLoading ? "Logging in..." : "Login"}
            </button>
          </div>
          {error && <p className="error">{error}</p>}
        </form>
      </section>
    </main>
  );
}
