import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import DeadlineManager from "./pages/DeadlineManager";
import AttendanceAlerter from "./pages/AttendanceAlerter";
import AutomationLogs from "./pages/AutomationLogs";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col font-sans">
        {/* Navigation Bar */}
        <Navbar />

        {/* Main Content Area */}
        <main className="flex-grow px-4 pb-16">
          <Routes>
            <Route path="/" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/deadlines" element={<DeadlineManager />} />
            <Route path="/attendance" element={<AttendanceAlerter />} />
            <Route path="/logs" element={<AutomationLogs />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="py-6 border-t border-gray-900 bg-gray-950/20 text-center text-xs text-gray-500">
          <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
            <span>© {new Date().getFullYear()} CampusFlow AI. Built for Academic Success.</span>
            <div className="flex gap-4">
              <a href="#" className="hover:text-gray-400">Terms</a>
              <a href="#" className="hover:text-gray-400">Privacy</a>
              <a href="#" className="hover:text-gray-400">Docs</a>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}
