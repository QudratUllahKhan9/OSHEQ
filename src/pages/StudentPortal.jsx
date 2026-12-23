import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";
import { api, studentToken, apiUrl } from "../api";
import "../account.css";

/**
 * Download one PDF. Two attempts on purpose:
 *   1. the logged-in route (works for the owner)
 *   2. the public route by certificate number (works even if the session just
 *      expired, or if the file had to be rebuilt on the server)
 * The server rebuilds the file when Vercel's /tmp no longer has it, so a 404
 * here means the certificate itself is not issued.
 */
async function savePdf(id, certNo) {
  const attempts = [];
  if (id) attempts.push({ url: apiUrl(`/api/certificates/${id}/download`), auth: true });
  if (certNo) attempts.push({ url: apiUrl(`/api/pdf/${encodeURIComponent(certNo)}`), auth: false });

  let lastMsg = "Download failed.";
  for (const at of attempts) {
    const res = await fetch(at.url, {
      headers: at.auth && studentToken.get() ? { Authorization: `Bearer ${studentToken.get()}` } : {},
    });
    if (!res.ok) {
      try { lastMsg = (await res.json()).error || lastMsg; } catch { /* ignore */ }
      continue;
    }
    const blob = await res.blob();
    if (!blob.size) { lastMsg = "The file came back empty. Please try again."; continue; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `OSHEQ-${certNo || id}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return;
  }
  throw new Error(lastMsg);
}

const STATUS_LABEL = { pending: "Waiting for approval", issued: "Ready to download", rejected: "Rejected", blocked: "Blocked" };
const STATUS_CLASS = { pending: "pill-pending", issued: "pill-issued", rejected: "pill-rejected", blocked: "pill-rejected" };

export default function StudentPortal() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({ name: "", course: "", dob: "" });
  const [groups, setGroups] = useState([]);
  const [myGroup, setMyGroup] = useState("");
  const [courses, setCourses] = useState([]);

  const load = useCallback(async () => {
    if (!studentToken.get()) { navigate("/login"); return; }
    try {
      const r = await api.me();
      setData(r);
      /* Login ke baad sirf apne group ke courses — First Aid wale ko 7, baqi ko baqi. */
      if (r.courses) setGroups(r.courses);
      if (r.user && r.user.courseGroup) setMyGroup(r.user.courseGroup);
      setForm({ name: r.user.name, course: r.user.course, dob: r.user.dob || "" });
    } catch (e) {
      if (e.status === 401) { studentToken.clear(); navigate("/login"); return; }
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    load();
    api.courses()
      .then((r) => { setCourses(r.courses || []); setGroups((g) => (g.length ? g : (r.groups || []))); })
      .catch(() => {});
  }, [load]);

  const logout = () => { studentToken.clear(); navigate("/login"); };

  const requestCert = async (e) => {
    e.preventDefault();
    setError(""); setMsg(""); setBusy(true);
    try {
      await api.requestCertificate(form);
      setMsg("Your certificate request was sent to the admin. You can download it once it is approved.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const download = async (c) => {
    setError(""); setMsg("");
    try { await savePdf(c.id, c.certNo); }
    catch (err) { setError(err.message); }
  };

  /* Selected course only — the rest of the catalogue is hidden. */
  const selectedCourse = form.course || "";
  const selectedGroup = groups.find((g) => (g.courses || []).includes(selectedCourse));
  const groupNames = groups.map((g) => g.group);
  const coursesInGroup = selectedGroup ? selectedGroup.courses : [];
  const otherGroups = groups.filter((g) => g !== selectedGroup);

  if (loading) {
    return (
      <>
        <Header />
        <main className="acct-page"><div className="acct-wrap"><p>Loading your account…</p></div></main>
        <Footer />
      </>
    );
  }

  const isAcademy = (data && data.user && data.user.type) === "academy";
  const certs = (data && (data.applications || data.certificates)) || [];
  const seenIds = new Set(certs.map((c) => c.id));
  const academyCerts = ((data && data.academyCertificates) || []).filter((c) => !seenIds.has(c.id));

  return (
    <>
      <Header />
      <main className="acct-page">
        <div className="acct-wrap">
          <div className="acct-head" style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <div>
              <span className="eyebrow">Student portal{myGroup ? ` · ${myGroup === "firstaid" ? "First Aid courses" : "Professional courses"}` : ""}</span>
              <h1 style={{ margin: "6px 0" }}>Hello, {data?.user?.name}</h1>
              <p style={{ margin: 0, color: "var(--text-2)" }}>
                {data?.user?.email} · {data?.user?.course}
              </p>
            </div>
            <button className="acct-btn ghost" onClick={logout}>Sign out</button>
          </div>

          {error && <div className="acct-alert" style={{ marginTop: 14 }}>{error}</div>}
          {msg && <div className="acct-alert" style={{ marginTop: 14, background: "#e7f6ec" }}>{msg}</div>}

          {/* ---------- Selected course detail: only this course is shown ---------- */}
          <div className="portal-panel" style={{ marginTop: 18 }}>
            <div className="portal-panel-head">
              <h2>Your course</h2>
              {selectedCourse && (
                <button
                  className="acct-btn ghost"
                  onClick={() => setForm({ ...form, course: "" })}
                  type="button"
                >
                  Change course
                </button>
              )}
            </div>
            <div className="portal-panel-body">
              {selectedCourse ? (
                <>
                  <div className="portal-panel-head" style={{ padding: "0 0 10px" }}>
                    <div>
                      <span className="eyebrow">{selectedGroup ? selectedGroup.group : "Selected course"}</span>
                      <h3 style={{ margin: "4px 0" }}>{selectedCourse}</h3>
                    </div>
                    <span className="pill pill-issued">
                      {selectedGroup && selectedGroup.template === "osheq" ? "OSHEQ design" : "OSHAS design"}
                    </span>
                  </div>
                  <p style={{ margin: "0 0 10px", color: "var(--text-2)" }}>
                    This is the course your certificate will be issued for. The admin
                    checks your name, date of birth and course before issuing it.
                  </p>
                  <button className="acct-btn ghost" type="button" onClick={() => setForm({ ...form, course: "" })}>
                    See all courses
                  </button>
                </>
              ) : (
                <>
                  <p style={{ margin: "0 0 10px", color: "var(--text-2)" }}>
                    Pick a course to see only that course.
                  </p>
                  <div className="acct-grid">
                    {groups.map((g) => (
                      <div className="acct-field" key={g.group}>
                        <label>{g.group}</label>
                        <select
                          value=""
                          onChange={(e) => e.target.value && setForm({ ...form, course: e.target.value })}
                        >
                          <option value="">{g.courses.length} courses…</option>
                          {g.courses.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                    ))}
                    {!groups.length && (
                      <div className="acct-field full">
                        <label>Course</label>
                        <select value="" onChange={(e) => setForm({ ...form, course: e.target.value })}>
                          <option value="">Select a course</option>
                          {courses.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* ---------- Academy: certificates approved for this academy ---------- */}
          {isAcademy && (
            <div className="portal-panel" style={{ marginTop: 18 }}>
              <div className="portal-panel-head">
                <h2>Academy certificates</h2>
                <span className="muted">
                  {academyCerts.length} approved · {data.user.academy || data.user.name}
                </span>
              </div>
              <div className="portal-panel-body">
                {academyCerts.length === 0 ? (
                  <p style={{ margin: 0, color: "var(--text-2)" }}>
                    No certificates approved for your academy yet. They appear here
                    as soon as an admin approves them.
                  </p>
                ) : (
                  <table className="portal-table">
                    <thead>
                      <tr><th>Student</th><th>Course</th><th>Certificate no</th><th>Status</th><th /></tr>
                    </thead>
                    <tbody>
                      {academyCerts.map((c) => (
                        <tr key={c.id}>
                          <td>{c.name}</td>
                          <td>{c.course}</td>
                          <td>{c.certNo || "—"}</td>
                          <td>
                            <span className={`pill ${STATUS_CLASS[c.status] || "pill-pending"}`}>
                              {STATUS_LABEL[c.status] || c.status}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            {c.status === "issued"
                              ? <button className="acct-btn" type="button" onClick={() => download(c)}>Download</button>
                              : <span className="muted">—</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* ---------- Request a certificate ---------- */}
          <form className="portal-panel" style={{ marginTop: 18 }} onSubmit={requestCert}>
            <div className="portal-panel-head"><h2>Ask for a certificate</h2></div>
            <div className="portal-panel-body">
              <div className="acct-grid">
                <div className="acct-field">
                  <label>Name on certificate</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="acct-field">
                  <label>Date of birth</label>
                  <input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
                </div>
                <div className="acct-field full">
                  <label>Course</label>
                  <input value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} required />
                  {selectedGroup && (
                    <small style={{ color: "var(--text-2)" }}>
                      Group: {selectedGroup.group} · {coursesInGroup.length} courses in this group
                      {otherGroups.length ? ` · ${otherGroups.length} other groups` : ""}
                    </small>
                  )}
                </div>
              </div>
              <button className="acct-btn" type="submit" disabled={busy} style={{ marginTop: 12 }}>
                {busy ? "Sending…" : "Send request"}
              </button>
            </div>
          </form>

          {/* ---------- My certificates ---------- */}
          <div className="portal-panel" style={{ marginTop: 18 }}>
            <div className="portal-panel-head">
              <h2>My certificates</h2>
              <span className="muted">{certs.length} total</span>
            </div>
            <div className="portal-panel-body">
              {certs.length === 0 ? (
                <p style={{ margin: 0, color: "var(--text-2)" }}>
                  No certificates yet. Send a request above — after the admin approves it,
                  the PDF appears here to download.
                </p>
              ) : (
                <table className="portal-table">
                  <thead>
                    <tr><th>Course</th><th>Certificate no</th><th>Status</th><th /></tr>
                  </thead>
                  <tbody>
                    {certs.map((c) => (
                      <tr key={c.id}>
                        <td>{c.course}</td>
                        <td>{c.certNo || "—"}</td>
                        <td><span className={`pill ${STATUS_CLASS[c.status] || "pill-pending"}`}>{STATUS_LABEL[c.status] || c.status}</span></td>
                        <td style={{ textAlign: "right" }}>
                          {c.status === "issued" ? (
                            <button className="acct-btn" type="button" onClick={() => download(c)}>Download</button>
                          ) : (
                            <span className="muted">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          <p style={{ marginTop: 18, color: "var(--text-2)", fontSize: ".86rem" }}>
            Need something else? <Link to="/verify">Check a certificate</Link> or{" "}
            <Link to="/contact">contact support</Link>.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
