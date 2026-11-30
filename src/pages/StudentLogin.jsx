import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";
import { api, studentToken, studentInfo } from "../api";
import "../account.css";

/**
 * Sign in — email + password only.
 * There is no role picker here: students use this page, academies (ATP)
 * sign in from the ATP portal.
 */
export default function StudentLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [state, setState] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setState(null);
    setBusy(true);
    const mail = email.trim().toLowerCase();
    try {
      const r = await api.login(mail, password);
      studentToken.set(r.token);
      studentInfo.set(r.user || { email: mail });
      navigate("/portal", { replace: true });
    } catch (err) {
      const st = (err.data && err.data.status) || null;
      if (st === "pending" || st === "rejected") {
        try {
          const s = await api.registrationStatus(mail);
          setState({ ...s, status: st });
        } catch {
          setState({ status: st });
        }
      } else {
        setError(err.message);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Header />
      <main className="acct-page">
        <div className="acct-wrap">
          <div className="acct-split">
            <div className="acct-aside">
              <span className="eyebrow">Student portal</span>
              <h2>Your certificates, in one place</h2>
              <p style={{ color: "var(--text-2)", fontSize: ".93rem", lineHeight: 1.65 }}>
                Sign in to check your application, ask for a certificate and download
                the ones that are ready.
              </p>
              <ul>
                <li>You can sign in only after an admin approves your account.</li>
                <li>Your password is sent to the email you registered with.</li>
                <li>Every certificate carries a QR code anyone can check.</li>
              </ul>
            </div>

            <form className="acct-card" onSubmit={submit}>
              <div className="acct-head" style={{ marginBottom: 18 }}>
                <h1>Sign in</h1>
                <p>Use the email and password from your approval email.</p>
              </div>

              <div className="acct-grid" style={{ gridTemplateColumns: "1fr" }}>
                <div className="acct-field">
                  <label htmlFor="email">Email address</label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="you@example.com"
                    autoComplete="username"
                  />
                </div>

                <div className="acct-field">
                  <label htmlFor="password">Password</label>
                  <div style={{ position: "relative" }}>
                    <input
                      id="password"
                      type={show ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="Your password"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShow(!show)}
                      style={{
                        position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
                        border: 0, background: "transparent", cursor: "pointer",
                        fontSize: ".74rem", color: "var(--sienna-700)", fontWeight: 700,
                      }}
                    >
                      {show ? "HIDE" : "SHOW"}
                    </button>
                  </div>
                </div>
              </div>

              {error && <div className="acct-alert">{error}</div>}

              {state && (
                <div
                  className="acct-card"
                  style={{
                    marginTop: 16, padding: 18, boxShadow: "none",
                    background: state.status === "rejected" ? "#fbe6de" : "#fdf1d8",
                  }}
                >
                  <div className="acct-head" style={{ marginBottom: 8 }}>
                    <span className="eyebrow">
                      {state.status === "rejected" ? "Rejected" : "Waiting for approval"}
                    </span>
                    <h3 style={{ margin: "6px 0" }}>
                      {state.status === "rejected"
                        ? "Your application was rejected"
                        : "Your application is still pending"}
                    </h3>
                    <p style={{ margin: 0 }}>
                      {state.status === "rejected"
                        ? `An admin rejected this application.${state.reason ? ` Reason: ${state.reason}` : ""}`
                        : "An admin has not approved this account yet. When it is approved, your password arrives by email."}
                    </p>
                  </div>
                </div>
              )}

              <button className="acct-btn" type="submit" disabled={busy} style={{ marginTop: 16, width: "100%" }}>
                {busy ? "Signing in…" : "Sign in"}
              </button>

              <p style={{ marginTop: 14, fontSize: ".86rem", color: "var(--text-2)" }}>
                No account yet? <Link to="/Enroll">Apply for a course</Link>. A training
                provider? <Link to="/BecomeATP">Become an ATP</Link>.
              </p>
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
