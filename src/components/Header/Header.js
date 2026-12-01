import React, { useEffect, useState } from "react";
import "./Header.css";
import logo from "./assets/img3.png";

import {
  FaChevronDown,
  FaUserTie,
  FaShieldAlt,
  FaUserGraduate,
  FaSignInAlt,
  FaUserPlus,
  FaThLarge,
  FaSignOutAlt,
  FaUsers,
} from "react-icons/fa";

import { HiOutlineMenuAlt3, HiX } from "react-icons/hi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { studentToken, studentInfo } from "../../api";

export default function Header() {
  const [isAtpOpen, setIsAtpOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();

  /* Who is signed in? Read once per route change so the header always matches. */
  useEffect(() => {
    const t = studentToken.get();
    const u = studentInfo.get();
    setUser(t && u ? u : null);
  }, [location.pathname]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setIsAtpOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const signOut = () => {
    studentToken.clear();
    studentInfo.clear();
    setUser(null);
    navigate("/");
  };

  /* ---------- Signed-in header: simple, calm, no marketing menu ---------- */
  if (user) {
    const isAcademy = user.type === "academy";
    return (
      <header className="osheq-header account-bar">
        <div className="main-header">
          <div className="header-container main-inner">
            <Link to="/portal" className="brand">
              <img src={logo} alt="OSHEQ Logo" />
              <span className="brand-name">
                <span className="brand-l1">OSHEQ</span>
                <span className="brand-l2">{isAcademy ? "academy account" : "student account"}</span>
              </span>
            </Link>

            <nav className="desktop-navigation">
              <Link to="/portal" className={location.pathname === "/portal" ? "nav-link active" : "nav-link"}>
                <FaThLarge style={{ marginRight: 8 }} />
                Dashboard
              </Link>
              {isAcademy && (
                <Link to="/academy/students"
                  className={location.pathname === "/academy/students" ? "nav-link active" : "nav-link"}>
                  <FaUsers style={{ marginRight: 8 }} />
                  My students
                </Link>
              )}
              <Link to="/verify" className="nav-link">Verify a certificate</Link>

              <span className="who">
                <span className="who-dot">{isAcademy ? <FaUserTie /> : <FaUserGraduate />}</span>
                <span>
                  <strong>{user.name || user.email}</strong>
                  <small>{isAcademy ? "Academy / ATP" : "Student"}</small>
                </span>
              </span>

              <button className="nav-cta" type="button" onClick={signOut}>
                <FaSignOutAlt /> Sign out
              </button>
            </nav>

            <button
              className="mobile-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <HiX /> : <HiOutlineMenuAlt3 />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="mobile-navigation">
              <div className="mobile-who">
                <strong>{user.name || user.email}</strong>
                <small>{isAcademy ? "Academy / ATP account" : "Student account"}</small>
              </div>
              <Link to="/portal" className="mobile-link">Dashboard</Link>
              {isAcademy && <Link to="/academy/students" className="mobile-link">My students</Link>}
              <Link to="/verify" className="mobile-link">Verify a certificate</Link>
              <button className="mobile-login" type="button" onClick={signOut}>
                <FaSignOutAlt /> Sign out
              </button>
            </div>
          )}
        </div>
      </header>
    );
  }

  /* ---------- Public header ---------- */
  return (
    <header className={`osheq-header ${scrolled ? "scrolled" : ""}`}>
      <div className="main-header">
        <div className="header-container main-inner">

          <Link to="/" className="brand">
            <img src={logo} alt="OSHEQ Logo" />
            <span className="brand-name">
              <span className="brand-l1">OSHEQ</span>
              <span className="brand-l2">since 2007</span>
            </span>
          </Link>

          <nav className="desktop-navigation">

            <Link to="/"
              className={location.pathname === "/" ? "nav-link active" : "nav-link"}>
              Home
            </Link>

            <Link to="/qualifications"
              className={location.pathname === "/qualifications" ? "nav-link active" : "nav-link"}>
              Qualifications
            </Link>

            {/* ATP LOGIN -> hover dropdown: student + academy, login + signup */}
            <div
              className="nav-dropdown"
              onMouseEnter={() => setIsAtpOpen(true)}
              onMouseLeave={() => setIsAtpOpen(false)}
            >
              <button
                className="nav-link dropdown-button"
                onClick={() => setIsAtpOpen(!isAtpOpen)}
                aria-expanded={isAtpOpen}
                aria-haspopup="true"
              >
                ATP LOGIN
                <FaChevronDown className={isAtpOpen ? "arrow rotated" : "arrow"} />
              </button>

              {isAtpOpen && (
                <div className="atp-dropdown login-dropdown">
                  <div className="dd-group">
                    <span className="dd-label">
                      <FaUserGraduate /> Student
                    </span>
                    <Link to="/login" className="dropdown-item">
                      <span className="dropdown-icon"><FaSignInAlt /></span>
                      <span>
                        <strong>Login as a Student</strong>
                        <small>Open your certificates</small>
                      </span>
                    </Link>
                    <Link to="/Enroll" className="dropdown-item">
                      <span className="dropdown-icon"><FaUserPlus /></span>
                      <span>
                        <strong>Sign up as a Student</strong>
                        <small>Apply for a course</small>
                      </span>
                    </Link>
                  </div>

                  <div className="dd-group">
                    <span className="dd-label">
                      <FaUserTie /> Academy (ATP)
                    </span>
                    <Link to="/atp" className="dropdown-item">
                      <span className="dropdown-icon"><FaSignInAlt /></span>
                      <span>
                        <strong>Login as an Academy</strong>
                        <small>ATP partner portal</small>
                      </span>
                    </Link>
                    <Link to="/BecomeATP" className="dropdown-item">
                      <span className="dropdown-icon"><FaUserPlus /></span>
                      <span>
                        <strong>Sign up as an Academy</strong>
                        <small>Become an ATP</small>
                      </span>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link to="/about"
              className={location.pathname === "/about" ? "nav-link active" : "nav-link"}>
              About
            </Link>

            <Link to="/contact"
              className={location.pathname === "/contact" ? "nav-link active" : "nav-link"}>
              Contact
            </Link>

            <Link to="/verify"
              className={location.pathname === "/verify" ? "nav-link active" : "nav-link"}>
              Verify
            </Link>

            <Link to="/Enroll" className="nav-cta">
              <FaShieldAlt />
              Enroll
            </Link>
          </nav>

          <button
            className="mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <HiX /> : <HiOutlineMenuAlt3 />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="mobile-navigation">
            <Link to="/" className="mobile-link">Home</Link>
            <Link to="/qualifications" className="mobile-link">Qualifications</Link>

            <button
              className="mobile-link mobile-atp-button"
              onClick={() => setIsAtpOpen(!isAtpOpen)}
            >
              <span>ATP LOGIN</span>
              <FaChevronDown className={isAtpOpen ? "arrow rotated" : "arrow"} />
            </button>

            {isAtpOpen && (
              <div className="mobile-atp-menu">
                <Link to="/login"><FaSignInAlt /><span><strong>Login as a Student</strong><small>Certificates</small></span></Link>
                <Link to="/Enroll"><FaUserPlus /><span><strong>Sign up as a Student</strong><small>Apply for a course</small></span></Link>
                <Link to="/atp"><FaSignInAlt /><span><strong>Login as an Academy</strong><small>ATP portal</small></span></Link>
                <Link to="/BecomeATP"><FaUserPlus /><span><strong>Sign up as an Academy</strong><small>Become an ATP</small></span></Link>
              </div>
            )}

            <Link to="/about" className="mobile-link">About</Link>
            <Link to="/contact" className="mobile-link">Contact</Link>
            <Link to="/verify" className="mobile-link">Verify Certificate</Link>

            <Link to="/Enroll" className="mobile-login">
              <FaShieldAlt /> Enroll Now
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
