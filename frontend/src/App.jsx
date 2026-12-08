import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import NavBar from "./components/NavBar.jsx";
import Footer from "./components/Footer.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import BookAppointmentPage from "./pages/BookAppointmentPage.jsx";
import MyAppointmentsPage from "./pages/MyAppointmentsPage.jsx";
import FeaturesPage from "./pages/FeaturesPage.jsx";
import HowItWorksPage from "./pages/HowItWorksPage.jsx";
import DoctorsPage from "./pages/DoctorsPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import FaqPage from "./pages/FaqPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";

// Lazy-loaded: produces a separate chunk in `npm run build`
const DoctorPanel = lazy(() => import("./pages/DoctorPanel.jsx"));
const AdminPanel = lazy(() => import("./pages/AdminPanel.jsx"));

const Shell = ({ children }) => <div className="wrap shell">{children}</div>;

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <NavBar />
      <main className="page" key={pathname}>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/doctors" element={<DoctorsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/book" element={<ProtectedRoute><Shell><BookAppointmentPage /></Shell></ProtectedRoute>} />
          <Route path="/my-appointments" element={<ProtectedRoute><Shell><MyAppointmentsPage /></Shell></ProtectedRoute>} />
          <Route
            path="/doctor"
            element={
              <ProtectedRoute role="doctor">
                <Shell>
                  <Suspense fallback={<p className="state">Loading doctor tools…</p>}>
                    <DoctorPanel />
                  </Suspense>
                </Shell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <Shell>
                  <Suspense fallback={<p className="state">Loading admin dashboard…</p>}>
                    <AdminPanel />
                  </Suspense>
                </Shell>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
