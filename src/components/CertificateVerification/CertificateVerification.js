import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaCheckCircle, FaTimesCircle, FaUser, FaHashtag, FaShieldAlt, FaArrowLeft,
} from "react-icons/fa";
import { apiUrl } from "../../api";
import "./CertificateVerification.css";

/**
 * Public certificate verification.
 *
 * Everything talks to the operator's own backend (REACT_APP_API_URL) — no host
 * is hardcoded here, so the same build works on any domain.
 *
 * /verify           -> enter name + certificate number
 * /verify/:certNo   -> deep link, e.g. the QR / email link, auto-verified
 */
const CertificateVerification = () => {
  const { certNo: routeCertNo } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({ fullName: "", certificateNumber: "" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  /* A certificate that the database does not know (or that was rejected) gets
     its own red "NOT VERIFIED" screen instead of a small inline warning. */
  const [fail, setFail] = useState("");

  const runVerify = useCallback(async (fullName, certificateNumber) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const qs = new URLSearchParams({ certNo: String(certificateNumber || "").trim() });
      if (String(fullName || "").trim()) qs.set("name", String(fullName).trim());
      const res = await fetch(apiUrl(`/api/verify?${qs.toString()}`));
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.ok) {
        const msg = (data && data.error) || "Certificate not found or details are incorrect.";
        const err = new Error(msg);
        err.status = res.status;
        throw err;
      }
      setFail("");
      setResult(data.certificate);
    } catch (e) {
      /* 400/404 = the number is not a valid issued certificate -> NOT VERIFIED.
         Anything else (offline, 500) stays a soft warning so we never call a
         real certificate fake because of a network hiccup. */
      if (e.status === 400 || e.status === 404) setFail(e.message || "This certificate could not be verified.");
      else setError(e.message || "Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Deep link: /verify/<certNo> — the link printed in the QR and the email.
  useEffect(() => {
    if (routeCertNo) {
      setForm({ fullName: "", certificateNumber: routeCertNo });
      runVerify("", routeCertNo);
    }
  }, [routeCertNo, runVerify]);

  const onSubmit = (e) => {
    e.preventDefault();
    if (!form.certificateNumber.trim()) return;
    runVerify(form.fullName, form.certificateNumber);
  };

  const reset = () => {
    setResult(null);
    setError("");
    setForm({ fullName: "", certificateNumber: "" });
    navigate("/verify");
  };

  /* ------------------------------------------------ verified result page */
  if (result) {
    return (
      <section className="vr-page">
        <div className="vr-card">
          <div className="vr-status ok">
            <FaCheckCircle /> VERIFIED
          </div>

          <dl className="vr-fields">
            <div className="vr-row">
              <dt>Full Name</dt>
              <dd>{result.name || "—"}</dd>
            </div>
            <div className="vr-row">
              <dt>Certificate No</dt>
              <dd>{result.certNo || "—"}</dd>
            </div>
            <div className="vr-row vr-gap">
              <dt>Course Name</dt>
              <dd>{result.course || "—"}</dd>
            </div>
            <div className="vr-row">
              <dt>Date</dt>
              <dd>{result.dateText || "—"}</dd>
            </div>
            <div className="vr-row vr-gap">
              <dt>ATP</dt>
              <dd>{result.provider || result.academy || "—"}</dd>
            </div>
          </dl>

          <p style={{ marginTop: 18 }}>
            <a
              href={apiUrl(`/api/pdf/${encodeURIComponent(result.certNo || "")}`)}
              target="_blank"
              rel="noreferrer"
              style={{
                display: "inline-block", padding: "12px 20px", borderRadius: 10,
                background: "#0b6b45", color: "#fff", fontWeight: 700,
                textDecoration: "none", fontSize: 15,
              }}
            >
              Download PDF
            </a>
          </p>

          <h2 className="vr-ok">Your Certificate is Verified</h2>

          <div className="vr-tick" aria-label="verified">
            <svg viewBox="0 0 100 100" role="img" aria-hidden="true">
              <circle cx="50" cy="50" r="50" fill="#1a9e2f" />
              <path
                d="M27 52.5 43 68 74 33"
                fill="none"
                stroke="#ffffff"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <button type="button" className="vr-again" onClick={reset}>
            <FaArrowLeft /> Verify another Certificate
          </button>
        </div>
      </section>
    );
  }

  /* ------------------------------------------------- NOT VERIFIED result */
  if (fail) {
    return (
      <section className="vr-page">
        <div className="vr-card">
          <div className="vr-status bad">
            <FaTimesCircle /> NOT VERIFIED
          </div>
          <h2 className="vr-ok bad">Certificate Not Verified</h2>
          <p className="vr-note">{fail}</p>

          <dl className="vr-fields">
            <div className="vr-row">
              <dt>Certificate No</dt>
              <dd>{form.certificateNumber || "—"}</dd>
            </div>
            {form.fullName ? (
              <div className="vr-row">
                <dt>Name Entered</dt>
                <dd>{form.fullName}</dd>
              </div>
            ) : null}
          </dl>

          <button type="button" className="vr-again" onClick={() => { setFail(""); reset(); }}>
            <FaArrowLeft /> Verify another Certificate
          </button>
        </div>
      </section>
    );
  }

  /* --------------------------------------------------------- input page */
  return (
    <section className="verify-page">
      <div className="verify-hero">
        <h1>Certificate Verification</h1>
        <p>Validate the authenticity of OSHEQ credentials instantly.</p>
      </div>

      <div className="container verify-layout">
        <div className="verify-form-col">
          <div className="card">
            <h2>Enter Details</h2>
            <p style={{ color: "var(--text-2)", marginBottom: 20, fontSize: "0.92rem", lineHeight: 1.6 }}>
              Enter the holder name and certificate number exactly as printed, then click verify.
            </p>

            <form onSubmit={onSubmit}>
              <div className="input-group">
                <label htmlFor="vf-name"><FaUser /> Full Name</label>
                <input
                  id="vf-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="As per certificate"
                  autoComplete="name"
                />
              </div>

              <div className="input-group">
                <label htmlFor="vf-no"><FaHashtag /> Certificate No</label>
                <input
                  id="vf-no"
                  type="text"
                  value={form.certificateNumber}
                  onChange={(e) => setForm({ ...form, certificateNumber: e.target.value })}
                  placeholder="e.g. 130192"
                  required
                />
              </div>

              <button type="submit" className="verify-btn" disabled={loading}>
                <FaShieldAlt /> {loading ? "Verifying..." : "Verify Now"}
              </button>
            </form>
          </div>
        </div>

        <div className="verify-result-col">
          {error && (
            <div className="status-box error">
              <FaTimesCircle /> {error}
            </div>
          )}
          {!error && (
            <div className="status-box info">
              <FaCheckCircle /> The certificate number can also be verified with the QR code — scanning it
              opens the result directly.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default CertificateVerification;
