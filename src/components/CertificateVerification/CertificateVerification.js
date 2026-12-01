import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { apiUrl } from "../../api";
import "./CertificateVerification.css";

/**
 * Public certificate verification.
 *
 * /verify           -> enter name + certificate number
 * /verify/:certNo   -> deep link used by the QR code on the PDF
 *
 * The verified screen mirrors the approved design: labelled read-only boxes
 * (Full Name, Certificate No, Course Name, Date, ATP), a green "Download PDF"
 * button, then "Your Certificate is Verified" with a big green tick and a
 * "Verify another Certificate" link back.
 */
const CertificateVerification = () => {
  const { certNo: routeCertNo } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({ fullName: "", certificateNumber: "" });
  const [result, setResult] = useState(null);
  const [fail, setFail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
        const msg = (data && data.error) || "This certificate number was not found in our records.";
        const err = new Error(msg);
        err.status = res.status;
        throw err;
      }
      setFail("");
      setResult(data.certificate);
    } catch (e) {
      /* 400/404 = number is not an issued certificate -> NOT VERIFIED page.
         Anything else stays a soft warning so bad internet never labels a real
         certificate as fake. */
      if (e.status === 400 || e.status === 404) setFail(e.message || "This certificate number was not found in our records.");
      else setError(e.message || "Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Deep link from the QR code on the PDF.
  useEffect(() => {
    if (routeCertNo) {
      setForm({ fullName: "", certificateNumber: routeCertNo });
      runVerify("", routeCertNo);
    }
  }, [routeCertNo, runVerify]);

  const onSubmit = (e) => {
    e.preventDefault();
    runVerify(form.fullName, form.certificateNumber);
  };

  const reset = () => {
    setResult(null);
    setFail("");
    setError("");
    setForm({ fullName: "", certificateNumber: "" });
    navigate("/verify");
  };

  /* ------------------------------------------------- NOT VERIFIED (red) */
  if (fail) {
    return (
      <section className="vr-page">
        <div className="vr-card">
          <div className="vr-status bad">&#10007; NOT VERIFIED</div>
          <h2 className="vr-ok bad">Certificate not found</h2>
          <p className="vr-note">{fail}</p>
          <div className="vr-fields">
            <label className="vr-field">
              <span>Certificate No</span>
              <input readOnly value={form.certificateNumber || "\u2014"} />
            </label>
          </div>
          <button type="button" className="vr-again" onClick={reset}>
            <FaArrowLeft /> Verify another Certificate
          </button>
        </div>
      </section>
    );
  }

  /* ------------------------------------------------------ VERIFIED card */
  if (result) {
    const rows = [
      ["Full Name", String(result.name || "").toUpperCase()],
      ["Certificate No", result.certNo],
      ["Course Name", result.course],
      ["Date", result.dateText],
      ["ATP", result.provider || result.academy || "Safety Solution Pvt Ltd."],
    ];
    const pdfHref = apiUrl(`/api/pdf/${encodeURIComponent(String(result.certNo || ""))}`);
    return (
      <section className="vr-page">
        <div className="vr-card">
          <div className="vr-fields">
            {rows.map(([label, value]) => (
              <label className="vr-field" key={label}>
                <span>{label}</span>
                <input readOnly value={value || "\u2014"} />
              </label>
            ))}
          </div>

          <a className="vr-download" href={pdfHref} target="_blank" rel="noopener noreferrer">
            Download PDF
          </a>

          <h2 className="vr-ok">Your Certificate is Verified</h2>
          <div className="vr-tick" aria-hidden="true">
            <svg viewBox="0 0 100 100" role="img">
              <circle cx="50" cy="50" r="48" fill="#16a34a" />
              <path d="M28 52 L44 68 L74 34" fill="none" stroke="#ffffff"
                    strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <button type="button" className="vr-again" onClick={reset}>
            <FaArrowLeft /> Verify another Certificate
          </button>
        </div>
      </section>
    );
  }

  /* --------------------------------------------------------- input page */
  return (
    <section className="vr-page">
      <div className="vr-card">
        <div className="vr-head">
          <h1>Verify a Certificate</h1>
          <p>Enter the holder name and the certificate number printed on the certificate.</p>
        </div>

        {error ? <div className="vr-status bad">{error}</div> : null}
        {loading ? <p className="vr-note">Checking our records\u2026</p> : null}

        <form onSubmit={onSubmit}>
          <label className="vr-field">
            <span>Full Name</span>
            <input
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="e.g. Qudrat Ullah Khan"
              autoComplete="name"
            />
          </label>
          <label className="vr-field">
            <span>Certificate No</span>
            <input
              value={form.certificateNumber}
              onChange={(e) => setForm({ ...form, certificateNumber: e.target.value })}
              placeholder="e.g. 130192"
              inputMode="numeric"
              required
            />
          </label>
          <button type="submit" className="vr-download" disabled={loading}>
            {loading ? "Checking\u2026" : "Verify Certificate"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default CertificateVerification;
