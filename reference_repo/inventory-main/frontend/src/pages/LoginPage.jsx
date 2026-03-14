import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

const LoginPage = ({ setCurrentPage }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    const result = await login(email, password);

    if (result.success) {
      setCurrentPage("dashboard");
    } else {
      setError(result.message);
    }

    setLoading(false);
  };

  return (
    <section className="auth-section">
      <div className="auth-card">
        <h2>Login</h2>
        <p>Sign in to test JWT auth and protected inventory requests.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email:</label>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password:</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          {error ? <p className="error-text">{error}</p> : null}
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
        <p>
          Need an account?{" "}
          <button type="button" className="inline-button" onClick={() => setCurrentPage("register")}>
            Register
          </button>
        </p>
      </div>
    </section>
  );
};

export default LoginPage;
