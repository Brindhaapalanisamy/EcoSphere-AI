
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Zap,
  Leaf,
  BrainCircuit,
  FileText,
  Settings,
  Menu,
  Bell
} from "lucide-react";

import Dashboard from "./pages/Dashboard";
import Resources from "./pages/Resources";
import CarbonCalculator from "./pages/CarbonCalculator";
import Predictions from "./pages/Predictions";
import Recommendations from "./pages/Recommendations";
import Reports from "./pages/Reports";
import SettingsPage from "./pages/Settings";

import "./App.css";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Resources", icon: Zap },
  { name: "Carbon Calculator", icon: Leaf },
  { name: "AI Predictions", icon: BrainCircuit },
  { name: "Recommendations", icon: BrainCircuit },
  { name: "Reports", icon: FileText },
  { name: "Settings", icon: Settings }
];

export default function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [records, setRecords] = useState([]);

  useEffect(() => {
  async function loadResources() {
    try {
      const response = await fetch(
        "http://localhost:8080/api/resources"
      );

      if (!response.ok) {
        throw new Error("Failed to load resources");
      }

      const data = await response.json();
      setRecords(data);
    } catch (error) {
      console.error("Resource loading error:", error);
    }
  }

  loadResources();
}, []);

  function renderPage() {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard records={records} />;
      case "Resources":
        return <Resources records={records} setRecords={setRecords} />;
      case "Carbon Calculator":
        return <CarbonCalculator />;
      case "AI Predictions":
    return <Predictions records={records} />;
      case "Recommendations":
    return <Recommendations records={records} />;
      case "Reports":
        return <Reports records={records} />;
      case "Settings":
        return <SettingsPage />;
      default:
        return <Dashboard records={records} />;
    }
  }

  return (
    <div className="app-layout">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Leaf size={23} />
          </div>
          <div>
            <h2>EcoSphere <span>AI</span></h2>
            <p>SUSTAINABILITY PLATFORM</p>
          </div>
        </div>

        <div className="workspace">
          <span className="workspace-dot"></span>
          Organization Workspace
        </div>

        <p className="nav-heading">WORKSPACE</p>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${activePage === item.name ? "active" : ""}`}
                onClick={() => {
                  setActivePage(item.name);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">ES</div>
            <div>
              <strong>EcoSphere Admin</strong>
              <p>Administrator</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)}>
            <Menu size={22} />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> {activePage}
          </div>

          <div className="topbar-actions">
            <span className="top-avatar">ES</span>
            <Bell size={19} color="#718077" />
          </div>
        </header>

        <section className="dashboard-content">
          {renderPage()}
        </section>
      </main>
    </div>
  );
}
