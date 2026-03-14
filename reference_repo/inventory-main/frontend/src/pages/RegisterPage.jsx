import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/;

const RegisterPage = ({ setCurrentPage }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!strongPasswordRegex.test(password)) {
      setError("Password must be at least 8 characters and include uppercase, lowercase, and special character.");
      return;
    }

    setLoading(true);

    const result = await register({ name, email, password, role: "owner" });

    if (result.success) {
      setSuccess("Registration complete. You can log in now.");
      setTimeout(() => {
        setCurrentPage("login");
      }, 600);
    } else {
      setError(result.message);
    }

    setLoading(false);
  };

  return (
    <section className="auth-section">
      <div className="auth-card">
        <h2>Register</h2>
        <p>Create a user, then log in to open protected pages.</p>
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
            {loading ? "Registering..." : "Register"}
          </button>
        </form>
        <p>
          Already have an account?{" "}
          <button type="button" className="inline-button" onClick={() => setCurrentPage("login")}>
            Login
          </button>
        </p>
      </div>
    </section>
  );
};

export default RegisterPage;
