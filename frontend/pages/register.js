import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "member" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await register(form.name, form.email, form.password, form.role);
      router.push(user.role === "manager" ? "/dashboard" : "/reports");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--paper)",
      }}
    >
      <div className="card" style={{ width: 400 }}>
        <h2>Create account</h2>
        <p style={{ color: "var(--ink-soft)", fontSize: 13, marginTop: -6, marginBottom: 20 }}>
          Join your team&apos;s weekly reporting workspace
        </p>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Full name</label>
            <input value={form.name} onChange={(e) => update("name", e.target.value)} required />
          </div>
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input
              type="password"
              minLength={6}
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>Role</label>
            <select value={form.role} onChange={(e) => update("role", e.target.value)}>
              <option value="member">Team Member</option>
              <option value="manager">Manager / Admin</option>
            </select>
          </div>
          <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }} disabled={submitting}>
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 16, textAlign: "center" }}>
          Already have an account? <Link href="/login"><span style={{ color: "var(--brand)", fontWeight: 600 }}>Sign in</span></Link>
        </p>
      </div>
    </div>
  );
}
