import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";
import { api, studentInfo, studentToken } from "../api";
import "../account.css";

/**
 * Academy panel: the academy signs in with its own email/password and manages
 * ITS OWN students only. Every student created here carries this academy's name,
 * so the same records show up under this academy in the admin dashboard.
 */
export default function AcademyStudents() {
  const navigate = useNavigate();
  const [me, setMe] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", dob: "", course: "" });

  const load = useCallback(async () => {
    if (!studentToken.get()) { navigate("/login"); return; }
    setLoading(true);
    try {
      const info = studentInfo.get();
      if (!info || info.type !== "academy") { navigate("/portal", { replace: true }); return; }
      setMe(info);
      const r = await api.academyStudents();
      setData(r);
      setError("");
    } catch (e) {
      setError(e.message || "Could not load your students.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    setMsg(""); setError("");
    if (!form.name.trim() || !form.email.trim() || !form.course.trim()) {
      setError("Name, email and course are required.");
      return;
    }
    setBusy(true);
    try {
      const r = await api.academyAddStudent(form);
      setMsg(`${r.registration?.name || form.name} added. The admin will approve and the password goes to their email.`);
      setForm({ name: "", email: "", dob: "", course: "" });
      load();
    } catch (err) {
      setError(err.message || "Could not add the student.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Header />
      <main className="acct-page">
        <div className="acct-wrap">
          <div className="acct-head" style={{ marginBottom: 16 }}>
            <h1>My students</h1>
            <p>{data?.academy ? `Academy: ${data.academy}` : "Only the students of your own academy are shown here."}</p>
          </div>

          {error ? <div className="acct-alert bad">{error}</div> : null}
          {msg ? <div className="acct-alert ok">{msg}</div> : null}

          <div className="acct-card" style={{ marginBottom: 22 }}>
            <h2 style={{ marginTop: 0, fontSize: "1.05rem" }}>Add a student</h2>
            <form onSubmit={submit} className="acct-grid">
              <div className="acct-field">
                <label>Student name *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Student full name" />
              </div>
              <div className="acct-field">
                <label>Email *</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="student@example.com" />
              </div>
              <div className="acct-field">
                <label>Date of birth</label>
                <input value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} placeholder="12-05-1990" />
              </div>
              <div className="acct-field">
                <label>Course *</label>
                <input value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} placeholder="e.g. Fire Warden" />
              </div>
              <div className="acct-field" style={{ gridColumn: "1 / -1" }}>
                <button className="acct-btn" type="submit" disabled={busy}>
                  {busy ? "Saving…" : "Add student"}
                </button>
              </div>
            </form>
          </div>

          <div className="acct-card">
            <h2 style={{ marginTop: 0, fontSize: "1.05rem" }}>
              Students {data ? `(${data.total})` : ""}
            </h2>
            {loading ? <p>Loading…</p> : null}
            {!loading && data && data.students.length === 0 ? (
              <p>No students yet. Add the first one above.</p>
            ) : null}
            {!loading && data && data.students.length > 0 ? (
              <div style={{ overflowX: "auto" }}>
                <table className="acct-table">
                  <thead>
                    <tr><th>Name</th><th>Email</th><th>Course</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {data.students.map((s) => (
                      <tr key={s.id}>
                        <td>{s.name}</td>
                        <td>{s.email}</td>
                        <td>{s.course}</td>
                        <td>{s.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
