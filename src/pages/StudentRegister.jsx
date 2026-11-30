import React, { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";
import { api } from "../api";
import "../account.css";

/**
 * Application form.
 *  - Student  : /Enroll  (a course can be pre-selected from the course cards)
 *  - Academy  : /BecomeATP (accountType="academy")
 * Every new application starts as "pending" and needs an admin to approve it.
 */
const FALLBACK_COURSES = [
  "First Aid & CPR",
  "24 Hours HAZWOPER Training",
  "Fire Warden",
  "Scaffolding Inspector",
  "Level 3 Award in Environmental Management",
];

export default function StudentRegister({ accountType = "student" }) {
  const location = useLocation();
  const isAcademy = accountType === "academy";
  const [params] = useSearchParams();
  const preset =
    (location.state && location.state.courseName) || params.get("course") || "";

  const [courses, setCourses] = useState(FALLBACK_COURSES);
  const [groups, setGroups] = useState([]);
  const [form, setForm] = useState({
    name: "", dob: "", email: "", course: preset, academy: "", phone: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  useEffect(() => {
    if (preset) setForm((f) => ({ ...f, course: preset }));
  }, [preset]);

  useEffect(() => {
    api.courses()
      .then((r) => {
        if (r.courses && r.courses.length) setCourses(r.courses);
        if (r.groups) setGroups(r.groups);
      })
      .catch(() => {});
  }, []);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  /* A course clicked on the site may not be in the API list yet — keep it visible and selected. */
  const known = [...courses, ...groups.flatMap((g) => g.courses || [])];
  const extraOption = preset && !known.includes(preset) ? preset : "";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const r = await api.register({ ...form, type: accountType });
      setDone(r.registration);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Header />
      <main className="acct-page">
        <div className="acct-wrap">
          {done ? (
            <div className="acct-card" style={{ maxWidth: 640, margin: "0 auto" }}>
              <div className="acct-head" style={{ marginBottom: 18 }}>
                <span className="eyebrow">Application received</span>
                <h1>Waiting for admin approval</h1>
                <p>
                  Your application is saved for <b>{done.email}</b>. When an admin
                  approves it, your password is sent to that email.
                </p>
              </div>

              <div className="portal-panel">
                <div className="portal-panel-body">
                  <table className="portal-table" style={{ minWidth: 0 }}>
                    <tbody>
                      <tr><td><strong>Name</strong></td><td>{done.name}</td></tr>
                      <tr><td><strong>Course</strong></td><td>{done.course}</td></tr>
                      <tr><td><strong>Date of birth</strong></td><td>{done.dob}</td></tr>
                      <tr><td><strong>Email</strong></td><td>{done.email}</td></tr>
                      <tr><td><strong>Status</strong></td><td><span className="pill pill-pending">Pending</span></td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="acct-alert" style={{ marginTop: 18 }}>
                You cannot sign in before approval. Your password comes by email
                after an admin approves this application.
              </div>

              <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 18, flexWrap: "wrap" }}>
                <Link className="acct-btn" to="/login">Go to sign in</Link>
                <Link className="acct-btn ghost" to="/">Back to home</Link>
              </div>
            </div>
          ) : (
            <div className="acct-split">
              <div className="acct-aside">
                <span className="eyebrow">{isAcademy ? "Training provider" : "New application"}</span>
                <h2>{isAcademy ? "Become an ATP" : "Apply for a certificate"}</h2>
                <p style={{ color: "var(--text-2)", fontSize: ".93rem", lineHeight: 1.65 }}>
                  {isAcademy
                    ? "Register your academy to issue OSHEQ / OSHAS certificates for your own students."
                    : "Fill in your name, date of birth, email and course. An admin checks the details before approving."}
                </p>
                <ul>
                  <li>Approval is required — you cannot sign in before it.</li>
                  <li>Your course decides the certificate design.</li>
                  <li>Everything is checked again before a certificate is issued.</li>
                </ul>
              </div>

              <form className="acct-card" onSubmit={submit}>
                <div className="acct-head" style={{ marginBottom: 14 }}>
                  <h1>{isAcademy ? "Academy registration" : "Student registration"}</h1>
                  <p>{isAcademy ? "One account per academy email." : "One account per email."}</p>
                </div>

                <div className="acct-grid">
                  <div className="acct-field full">
                    <label htmlFor="name">Full name *</label>
                    <input id="name" name="name" value={form.name} onChange={set} required placeholder="As you want it on the certificate" />
                  </div>

                  <div className="acct-field">
                    <label htmlFor="dob">Date of birth *</label>
                    <input id="dob" name="dob" type="date" value={form.dob} onChange={set} required />
                  </div>

                  <div className="acct-field">
                    <label htmlFor="email">Email address *</label>
                    <input id="email" name="email" type="email" value={form.email} onChange={set} required placeholder="you@example.com" />
                  </div>

                  <div className="acct-field full">
                    <label htmlFor="course">Course *</label>
                    <select id="course" name="course" value={form.course} onChange={set} required>
                      <option value="">Select a course</option>
                      {extraOption && <option value={extraOption}>{extraOption}</option>}
                      {groups.length
                        ? groups.map((g) => (
                            <optgroup key={g.group} label={g.group}>
                              {g.courses.map((c) => <option key={c} value={c}>{c}</option>)}
                            </optgroup>
                          ))
                        : courses.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>

                  <div className="acct-field">
                    <label htmlFor="academy">{isAcademy ? "Academy name *" : "Academy / institute (optional)"}</label>
                    <input id="academy" name="academy" value={form.academy} onChange={set} placeholder="Academy name" required={isAcademy} />
                  </div>

                  <div className="acct-field">
                    <label htmlFor="phone">Phone (optional)</label>
                    <input id="phone" name="phone" value={form.phone} onChange={set} placeholder="+92 300 0000000" />
                  </div>
                </div>

                {error && <div className="acct-alert" style={{ marginTop: 12 }}>{error}</div>}

                <button className="acct-btn" type="submit" disabled={busy} style={{ marginTop: 16, width: "100%" }}>
                  {busy ? "Sending…" : isAcademy ? "Submit academy application" : "Submit application"}
                </button>

                <p style={{ marginTop: 12, fontSize: ".86rem", color: "var(--text-2)" }}>
                  Already approved? <Link to="/login">Sign in</Link>.
                </p>
              </form>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
