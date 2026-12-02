import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";
import { api, studentInfo, studentToken } from "../api";
import "../account.css";

/**
 * Academy panel — the academy registers ITS OWN students and then accepts or
 * rejects them. Every student created here carries this academy's name, so the
 * same record shows under this academy in the admin dashboard, with the same
 * status (pending / approved / rejected).
 */
const LABEL = { pending: "Pending", approved: "Approved", rejected: "Rejected" };
const TONE = { pending: "#8a5a00", approved: "#0b6b45", rejected: "#b4232a" };
const BG = { pending: "#fdf1d8", approved: "#e6f6ec", rejected: "#fdecec" };

export default function AcademyStudents() {
  const navigate = useNavigate();
  const [me, setMe] = useState(null);
  const [rows, setRows] = useState([]);
  const [counts, setCounts] = useState({});
  const [certSummary, setCertSummary] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState("");
  const [tab, setTab] = useState("all");
  const [form, setForm] = useState({ name: "", email: "", dob: "", course: "" });
  const [confirm, setConfirm] = useState(null); // { action: "approve"|"reject", row }
  const [reason, setReason] = useState("");
  const [newPw, setNewPw] = useState(null); // { name, email, password }

  const load = useCallback(async () => {
    if (!studentToken.get()) { navigate("/login"); return; }
    setLoading(true);
    try {
      const info = studentInfo.get();
      if (!info || info.type !== "academy") { navigate("/portal", { replace: true }); return; }
      setMe(info);
      const r = await api.academyStudents();
      setRows(r.students || []);
      setCounts(r.counts || {});
      setCertSummary(r.certSummary || null);
      setError("");
    } catch (e) {
      setError(e.message || "Could not load your students.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    load();
    api.courses().then((r) => setCourses(r.courses || [])).catch(() => {});
  }, [load]);

  const visible = useMemo(
    () => (tab === "all" ? rows : rows.filter((r) => (r.status || "pending") === tab)),
    [rows, tab]
  );

  const submit = async (e) => {
    e.preventDefault();
    setMsg(""); setError("");
    if (!form.name.trim() || !form.email.trim() || !form.course.trim()) {
      setError("Student name, email and course are required.");
      return;
    }
    setBusy("new");
    try {
      await api.academyAddStudent({
        name: form.name.trim(), email: form.email.trim(),
        dob: form.dob.trim(), course: form.course.trim(),
      });
      setMsg("Student added. Accept it below and the password goes to the student's email.");
      setForm({ name: "", email: "", dob: "", course: "" });
      load();
    } catch (e2) {
      setError(e2.message || "Could not add the student.");
    } finally {
      setBusy("");
    }
  };

  const act = async () => {
    if (!confirm) return;
    setBusy(confirm.row.id); setError(""); setMsg("");
    try {
      if (confirm.action === "approve") {
        const r = await api.academyApproveStudent(confirm.row.id);
        if (r.credentials && r.credentials.password) {
          setNewPw({ name: confirm.row.name, email: confirm.row.email, password: r.credentials.password });
        }
        setMsg(`${confirm.row.name} accepted.`);
      } else {
        await api.academyRejectStudent(confirm.row.id, reason);
        setMsg(`${confirm.row.name} rejected.`);
      }
      setConfirm(null); setReason("");
      load();
    } catch (e) {
      setError(e.message || "Action failed.");
    } finally {
      setBusy("");
    }
  };

  return (
    <>
      <Header />
      <main className="acct-page">
        <div className="acct-wrap">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
            <div>
              <h1 style={{ margin: 0 }}>My students</h1>
              <p style={{ margin: "4px 0 0", color: "#5a6b7b" }}>
                Academy: <strong>{me?.academy || me?.name || "—"}</strong> · You register a student,
                then accept or reject the request here.
              </p>
            </div>
            <button className="btn btn-outline" onClick={load} disabled={loading}>Refresh</button>
          </div>

          {error && <div className="login-error" style={{ marginTop: 14 }}>{error}</div>}
          {msg && (
            <div style={{ marginTop: 14, background: "#e6f6ec", color: "#0b6b45", padding: "10px 14px", borderRadius: 10, fontWeight: 600 }}>
              {msg}
            </div>
          )}
          {newPw && (
            <div style={{ marginTop: 12, background: "#e8f1fb", color: "#14467a", padding: "12px 14px", borderRadius: 10 }}>
              <strong>Password for {newPw.name}</strong> ({newPw.email}): <code>{newPw.password}</code>
              <div style={{ fontSize: 12.5, marginTop: 4 }}>The same password was emailed to the student.</div>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, margin: "18px 0" }}>
            {[["Students", counts.total || 0], ["Pending", counts.pending || 0],
              ["Approved", counts.approved || 0], ["Certificates", certSummary?.total || 0]].map(([l, v]) => (
              <div key={l} style={{ background: "#fff", border: "1px solid #e4e9ee", borderRadius: 12, padding: "12px 14px" }}>
                <div style={{ fontSize: 12, color: "#6b7c8c", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".04em" }}>{l}</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: "#14404a" }}>{v}</div>
              </div>
            ))}
          </div>

          {/* ---------- add student ---------- */}
          <form onSubmit={submit} style={{ background: "#fff", border: "1px solid #e4e9ee", borderRadius: 14, padding: 18, marginBottom: 20 }}>
            <h2 style={{ margin: "0 0 12px", fontSize: 17 }}>Add a student</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 12 }}>
              <label className="acct-field">
                <span>Student name *</span>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ahmad Khan" />
              </label>
              <label className="acct-field">
                <span>Email *</span>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="student@example.com" />
              </label>
              <label className="acct-field">
                <span>Date of birth</span>
                <input value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} placeholder="12-05-1990" />
              </label>
              <label className="acct-field">
                <span>Course *</span>
                <input list="academy-courses" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} placeholder="Fire Warden" />
                <datalist id="academy-courses">
                  {courses.map((c) => <option key={c.id || c.name} value={c.name || c} />)}
                </datalist>
              </label>
            </div>
            <button className="btn btn-primary" type="submit" disabled={busy === "new"} style={{ marginTop: 14 }}>
              {busy === "new" ? "Adding…" : "Add student"}
            </button>
          </form>

          {/* ---------- list ---------- */}
          <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
            {[["all", "All"], ["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"]].map(([k, l]) => (
              <button key={k} onClick={() => setTab(k)}
                className={tab === k ? "btn btn-primary" : "btn btn-outline"}
                style={{ padding: "7px 14px", fontSize: 13 }}>
                {l}{k !== "all" ? ` (${counts[k] || 0})` : ` (${counts.total || 0})`}
              </button>
            ))}
          </div>

          <div style={{ background: "#fff", border: "1px solid #e4e9ee", borderRadius: 14, overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ background: "#f6f8fa", textAlign: "left" }}>
                  {["Student", "Email", "Course", "Status", "Certs", ""].map((h) => (
                    <th key={h} style={{ padding: "11px 12px", fontSize: 12, textTransform: "uppercase", letterSpacing: ".04em", color: "#5a6b7b" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr><td colSpan={6} style={{ padding: 18, color: "#6b7c8c" }}>Loading your students…</td></tr>
                )}
                {!loading && visible.length === 0 && (
                  <tr><td colSpan={6} style={{ padding: 18, color: "#6b7c8c" }}>
                    No students here yet. Add one above.
                  </td></tr>
                )}
                {visible.map((s) => {
                  const st = s.status || "pending";
                  const c = s.certificates || {};
                  return (
                    <tr key={s.id} style={{ borderTop: "1px solid #eef2f5" }}>
                      <td style={{ padding: "11px 12px", fontWeight: 600 }}>{s.name}</td>
                      <td style={{ padding: "11px 12px", color: "#5a6b7b" }}>{s.email}</td>
                      <td style={{ padding: "11px 12px" }}>{s.course}</td>
                      <td style={{ padding: "11px 12px" }}>
                        <span style={{ background: BG[st], color: TONE[st], padding: "4px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
                          {LABEL[st]}
                        </span>
                      </td>
                      <td style={{ padding: "11px 12px", color: "#5a6b7b" }}>
                        {c.total ? `${c.issued || 0} ready${c.pending ? ` · ${c.pending} pending` : ""}` : "—"}
                      </td>
                      <td style={{ padding: "11px 12px", textAlign: "right", whiteSpace: "nowrap" }}>
                        {st === "pending" && (
                          <>
                            <button className="btn btn-primary" style={{ padding: "6px 12px", fontSize: 13, marginRight: 6 }}
                              disabled={busy === s.id}
                              onClick={() => { setConfirm({ action: "approve", row: s }); setReason(""); }}>
                              Accept
                            </button>
                            <button className="btn btn-outline" style={{ padding: "6px 12px", fontSize: 13 }}
                              disabled={busy === s.id}
                              onClick={() => { setConfirm({ action: "reject", row: s }); setReason(""); }}>
                              Reject
                            </button>
                          </>
                        )}
                        {st === "approved" && <span style={{ fontSize: 12.5, color: "#0b6b45", fontWeight: 700 }}>Accepted</span>}
                        {st === "rejected" && <span style={{ fontSize: 12.5, color: "#b4232a", fontWeight: 700 }}>Rejected</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {confirm && (
        <div onClick={() => setConfirm(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(10,30,35,.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 60, padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()}
            style={{ background: "#fff", borderRadius: 14, padding: 20, maxWidth: 430, width: "100%" }}>
            <h3 style={{ margin: "0 0 6px" }}>
              {confirm.action === "approve" ? "Accept" : "Reject"} {confirm.row.name}
            </h3>
            <p style={{ margin: "0 0 12px", color: "#5a6b7b", fontSize: 13.5 }}>
              {confirm.row.email} · {confirm.row.course}
            </p>
            {confirm.action === "approve" ? (
              <p style={{ fontSize: 13.5 }}>
                A password will be created and emailed to the student. They can then sign in
                and request their certificate.
              </p>
            ) : (
              <label className="acct-field">
                <span>Reason (optional)</span>
                <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Incomplete documents" />
              </label>
            )}
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 16 }}>
              <button className="btn btn-outline" onClick={() => setConfirm(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={busy === confirm.row.id} onClick={act}>
                {busy === confirm.row.id ? "Working…" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
