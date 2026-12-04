import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Contact from './pages/Contact';
import AboutUs from './pages/AboutUs';
import Verification from './pages/Verification';
import Atp from './pages/Atp';
import Register from './pages/Register';
import Enroll from './pages/Enroll';
import QualificationsPage from './pages/QualificationsPage';
import ConsultationPage from './components/About/ConsultationPage';
import ApproachPage from './components/About/ApproachPage';
import StudentRegister from './pages/StudentRegister';
import StudentLogin from './pages/StudentLogin';
import StudentPortal from './pages/StudentPortal';
import AcademyStudents from './pages/AcademyStudents';
import ScrollToTop from "./ScrollToTop";

import './unified-theme.css';
import useScrollReveal from './useScrollReveal';

function App() {
  useScrollReveal();
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ScrollToTop />
      <Routes>
        {/* -------- student account flow (registration -> approval -> certificates) */}
        <Route path="/register" element={<StudentRegister />} />
        <Route path="/login" element={<StudentLogin />} />
        <Route path="/portal" element={<StudentPortal />} />
        <Route path="/academy/students" element={<AcademyStudents />} />

        {/* -------- legacy partner pages kept for existing links */}
        <Route path="/atp" element={<Atp />} />
        <Route path="/BecomeATP" element={<StudentRegister accountType="academy" />} />
        <Route path="/enroll" element={<StudentRegister />} />
        <Route path="/Register" element={<StudentRegister accountType="academy" />} />

        {/* -------- marketing site */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/verify" element={<Verification />} />
        <Route path="/verify/:certNo" element={<Verification />} />
        <Route path="/Enroll" element={<StudentRegister />} />
        
        <Route path="/consultation" element={<ConsultationPage />} />
        <Route path="/approach" element={<ApproachPage />} />
        <Route path="/qualifications" element={<QualificationsPage />} />
      </Routes>
    </Router>
  );
}

export default App;
