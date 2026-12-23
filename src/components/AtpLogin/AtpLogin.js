import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, studentToken, studentInfo } from "../../api";
import "./AtpLogin.css";
import AuthStage from "../AuthStage/AuthStage";

/**
 * ATP (academy) sign-in. This is the only place an academy signs in —
 * the normal sign-in page is for students only.
 */
export default function AtpLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const r = await api.login(email.trim().toLowerCase(), password, "academy");
      studentToken.set(r.token);
      studentInfo.set(r.user || { email: email.trim().toLowerCase() });
      navigate("/portal", { replace: true });
    } catch (err) {
      setError(err.message || "Sign in failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="atp-login-container">
      <AuthStage
        variant="academy"
        holder="Your student"
        title="Your academy, your certificates"
        lead="Sign in to manage your academy, your students and the certificates you issue."
        points={["Issue certificates for your students", "Edit your academy details", "Track every certificate you requested"]}
      >
      <div className="atp-login-card">
        <div className="login-header">
          <div className="login-icon">ATP</div>
          <h2>Academy sign in</h2>
          <p>Use the email and password from your approval email</p>
        </div>

        <form className="login-form" onSubmit={submit}>
          {error && <div className="login-error">{error}</div>}

          <div className="input-group">
            <label htmlFor="atp-email">Email address</label>
            <input
              id="atp-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="academy@example.com"
              autoComplete="username"
            />
          </div>

          <div className="input-group">
            <label htmlFor="atp-password">Password</label>
            <input
              id="atp-password"
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              autoComplete="current-password"
            />
            <button type="button" className="show-btn" onClick={() => setShow(!show)}>
              {show ? "Hide" : "Show"}
            </button>
          </div>

          <button className="btn btn-primary login-submit" type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>

          <p className="login-foot">
            New here? <Link to="/BecomeATP">Register your academy</Link>.
            Student? <Link to="/login">Use the student sign in</Link>.
          </p>
        </form>
      </div>
      </AuthStage>
    </div>
  );
}
