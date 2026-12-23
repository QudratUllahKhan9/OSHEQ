import React from "react";
import "./AuthStage.css";

/**
 * Animated sign-in stage, shared by the student and academy logins.
 * The floating certificate reuses the ribbon curves of the real certificate.
 */
export default function AuthStage({ variant = "student", title, lead, points, holder, children }) {
  const tilt = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`);
    e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`);
  };
  const reset = (e) => {
    e.currentTarget.style.removeProperty("--rx");
    e.currentTarget.style.removeProperty("--ry");
  };

  return (
    <section className={`stage stage-${variant}`}>
      <div className="stage-show" onMouseMove={tilt} onMouseLeave={reset}>
        <svg className="stage-waves" viewBox="0 0 600 800" preserveAspectRatio="none" aria-hidden="true">
          <path className="wave w1" d="M-40 560C120 700 300 640 420 720S620 800 660 780V860H-40Z" />
          <path className="wave w2" d="M-40 650C110 600 240 760 400 740S600 690 660 700V860H-40Z" />
          <path className="wave w3" d="M300 -40C360 80 500 60 560 130S640 250 660 300V-40Z" />
        </svg>

        <div className="stage-copy">
          <h2>{title}</h2>
          <p>{lead}</p>
        </div>

        <div className="stage-cert" aria-hidden="true">
          <div className="cert-tilt">
            <svg viewBox="0 0 1034 1462">
              <rect width="1034" height="1462" fill="#fff" />
              <path className="c-dark" d="M764 0H1034V254C968 150 876 68 764 0Z" />
              <path className="c-light" d="M648 0H764C846 46 908 98 948 157C884 118 826 108 765 83C718 62 678 34 648 0Z" />
              <path className="c-light" d="M765 83C884 122 972 182 1034 262V355C964 236 880 148 765 83Z" />
              <path className="c-dark" d="M290 1420H1034V1462H290ZM0 1170C62 1256 142 1318 250 1384C292 1409 318 1420 352 1420V1462H0Z" />
              <path className="c-light" d="M0 1062C38 1132 92 1196 170 1254L96 1270C62 1242 28 1207 0 1170ZM190 1302C276 1326 338 1360 378 1400C408 1430 428 1448 446 1462H386C344 1418 276 1382 190 1350Z" />
              <text x="517" y="380" className="c-title">CERTIFICATE OF COMPLETION</text>
              <text x="517" y="578" className="c-name">{holder}</text>
              <rect x="81" y="600" width="872" height="3" fill="#333" />
              {[660, 705, 750].map((y, i) => (
                <rect key={y} className="c-line" style={{ animationDelay: `${0.8 + i * 0.15}s` }} x={150 + i * 40} y={y} width={734 - i * 80} height="12" rx="6" />
              ))}
              <circle className="c-seal" cx="517" cy="980" r="92" />
              <path className="c-tick" d="M474 982l30 30 58-64" />
            </svg>
            <span className="cert-shine" />
          </div>
        </div>

        <ul className="stage-points">
          {points.map((p, i) => <li key={p} style={{ animationDelay: `${0.5 + i * 0.12}s` }}>{p}</li>)}
        </ul>
      </div>

      <div className="stage-form">{children}</div>
    </section>
  );
}
