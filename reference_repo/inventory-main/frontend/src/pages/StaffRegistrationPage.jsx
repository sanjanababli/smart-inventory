import { useState } from "react";
import { authAPI } from "../services/api.js";

const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/;

const StaffRegistrationPage = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [deregisterEmail, setDeregisterEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!strongPasswordRegex.test(password)) {
      setError("Password must be at least 8 characters and include uppercase, lowercase, and special character.");
      return;
    }

    setLoading(true);

    try {
      await authAPI.registerStaff({ name, email, password });
      setSuccess("Staff member registered successfully!");
      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDeregister = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    if (!window.confirm(`Are you sure you want to deregister staff: ${deregisterEmail}?`)) {
      setLoading(false);
      return;
    }

    try {
      await authAPI.deregisterStaff({ email: deregisterEmail });
      setSuccess("Staff member deregistered successfully!");
      setDeregisterEmail("");
    } catch (err) {
      setError(err.response?.data?.message || "Deregistration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-section">
      <div className="auth-card">
        <h2>Register Staff</h2>
        <p>Register a new employee under your account.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name:</label>
            <input value={name} onChange={(event) => setName(event.target.value)} required />
          </div>
          <div className="form-group">
            <label>Email:</label>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password:</label>
            <input
              type="password"
              minLength="8"
              pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}"
              title="Minimum 8 characters with 1 uppercase, 1 lowercase, and 1 special character."
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <small>Min 8 chars, 1 capital, 1 small, 1 special character.</small>
          </div>
          {error ? <p className="error-text">{error}</p> : null}
          {success ? <p className="success-text">{success}</p> : null}
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Registering..." : "Register Staff"}
          </button>
        </form>

        <hr className="divider" style={{ margin: "2rem 0" }} />

        <h2>Deregister Staff</h2>
        <p>Permanently remove an employee by their email.</p>
        <form className="auth-form" onSubmit={handleDeregister}>
          <div className="form-group">
            <label>Staff Email:</label>
            <input
              type="email"
              value={deregisterEmail}
              onChange={(event) => setDeregisterEmail(event.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-danger"
            style={{ backgroundColor: "#dc3545", color: "white" }}
          >
            {loading ? "Removing..." : "Deregister Staff"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default StaffRegistrationPage;
