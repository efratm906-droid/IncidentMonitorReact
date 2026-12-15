
import IncidentManagementPage from "./pages/IncidentsPage.jsx";
import EngineersPage from "./pages/EngineersPage.jsx";
import EndpointsPage from "./pages/EndpointsPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import HealthChecksPage from "./pages/HealthChecksPage.jsx";
import IncidentUpdatesPage from "./pages/IncidentUpdatesPage.jsx";
import NotificationsPage from "./pages/NotificationsPage.jsx";
import ServicesPage from "./pages/ServicesPage.jsx";

import { NavLink, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";

// פריטי התפריט הראשי
const navItems = [
  { to: "/dashboard", icon: "▦", label: "לוח בקרה" },
  { to: "/services", icon: "▤", label: "שירותים" },
  { to: "/incidents", icon: "⚠", label: "ניהול תקלות" },
  { to: "/engineers", icon: "♙", label: "מהנדסים" },
  { to: "/notifications", icon: "♧", label: "ערוצי התראות" },
  { to: "/endpoints", icon: "⌘", label: "נקודות קצה" },
  { to: "/healthchecks", icon: "◉", label: "בדיקות תקינות" },
  { to: "/incident-updates", icon: "☷", label: "עדכוני תקלות" },
];

// סרגל ניווט צדדי
function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">נ</div>

        <div>
          <h2>מערכת ניטור</h2>
          <small>מערכת חכמה לניטור שירותים ותקלות</small>
        </div>
      </div>

      <div className="nav-title">תפריט ראשי</div>

      <nav className="navigation">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="connection-indicator">
          <span className="pulse-dot"></span>

          <div>
            <strong>המערכת פעילה</strong>
            <small>כל השירותים מנוטרים</small>
          </div>
        </div>

        <div className="sidebar-version">
          גרסה 1.0
        </div>
      </div>
    </aside>
  );
}

// כותרת עליונה
function Header({ title, subtitle }) {
  return (
    <header className="topbar">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      <div className="topbar-left">
        <div className="live-label">
          <span className="pulse-dot"></span>
          פעיל בזמן אמת
        </div>

        <div className="avatar">מ</div>
      </div>
    </header>
  );
}

// מבנה האתר והניתוב בין הדפים
function AppLayout() {
  return (
    <div className="app-shell" dir="rtl">
      <Sidebar />

      <main className="main-content">
        <Routes>
          <Route
            path="/dashboard"
            element={<DashboardPage />}
          />

          <Route
            path="/services"
            element={<ServicesPage />}
          />

          <Route
            path="/incidents"
            element={<IncidentManagementPage />}
          />

          <Route
            path="/engineers"
            element={<EngineersPage />}
          />

          <Route
            path="/endpoints"
            element={<EndpointsPage />}
          />

          <Route
            path="/healthchecks"
            element={<HealthChecksPage />}
          />

          <Route
            path="/health-checks"
            element={<HealthChecksPage />}
          />

          <Route
            path="/incident-updates"
            element={<IncidentUpdatesPage />}
          />

          <Route
            path="/notifications"
            element={<NotificationsPage />}
          />

          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />
        </Routes>

        <footer className="footer">
          מערכת חכמה לניטור שירותים ותקלות
          <span>•</span>
          כל הזכויות שמורות
        </footer>
      </main>
    </div>
  );
}

// רכיב האפליקציה הראשי
export default function App() {
  return <AppLayout />;
}
