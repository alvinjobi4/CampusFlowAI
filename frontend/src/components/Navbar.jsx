import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [studentName, setStudentName] = useState("");

  useEffect(() => {
    const name = localStorage.getItem("studentName");
    if (name) {
      setStudentName(name);
    } else {
      setStudentName("");
    }
  }, [location]);

  const handleLogout = () => {
    localStorage.clear();
    setStudentName("");
    navigate("/");
  };

  const navLinks = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Deadlines", path: "/deadlines" },
    { name: "Attendance", path: "/attendance" },
    { name: "Automation Logs", path: "/logs" },
  ];

  return (
    <nav className="glass-panel sticky top-4 mx-4 md:mx-auto max-w-6xl rounded-2xl px-6 py-4 flex flex-col md:flex-row justify-between items-center z-50 shadow-lg mt-4 mb-8">
      {/* Brand logo */}
      <Link to={localStorage.getItem("studentId") ? "/dashboard" : "/"} className="flex items-center gap-2 hover:opacity-90 transition">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-md shadow-indigo-500/20">
          C
        </div>
        <span className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
          CampusFlow <span className="text-indigo-400 font-medium text-sm px-1.5 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 ml-1">AI</span>
        </span>
      </Link>

      {/* Nav links */}
      {studentName && (
        <div className="flex flex-wrap gap-1 md:gap-2 my-4 md:my-0">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition duration-200 ${
                  isActive
                    ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                    : "text-gray-400 hover:text-white hover:bg-gray-800/40"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>
      )}

      {/* User profile actions */}
      <div className="flex items-center gap-4">
        {studentName ? (
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs text-gray-400">Welcome,</span>
              <span className="text-sm font-semibold text-gray-200">{studentName}</span>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-rose-400 border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 hover:border-rose-500/30 transition cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <Link
            to="/"
            className="px-4 py-2 rounded-xl text-xs font-semibold text-indigo-400 border border-indigo-500/20 bg-indigo-500/5 hover:bg-indigo-500/10 transition"
          >
            Not Registered
          </Link>
        )}
      </div>
    </nav>
  );
}
