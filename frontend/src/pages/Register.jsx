import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Register() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("register"); // "register" or "login"
  const [registerData, setRegisterData] = useState({
    name: "",
    branch: "Computer Science",
    year: "3rd Year",
    phone: "",
    email: "",
    subjects: "DBMS, Computer Networks, Software Engineering, AI",
  });
  const [loginData, setLoginData] = useState({
    email: "",
    phone: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // If student is already registered/logged in, redirect to dashboard
    if (localStorage.getItem("studentId")) {
      navigate("/dashboard");
    }
  }, [navigate]);

  const handleRegisterChange = (e) => {
    setRegisterData({ ...registerData, [e.target.name]: e.target.value });
  };

  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const saveStudentSession = (student, fallbackSubjects) => {
    localStorage.setItem("studentId", student.id);
    localStorage.setItem("studentName", student.name);
    localStorage.setItem("studentPhone", student.phone);
    localStorage.setItem("studentEmail", student.email);

    let subjectsArray = fallbackSubjects || [];
    if (student.subjects) {
      if (typeof student.subjects === "string") {
        try {
          subjectsArray = JSON.parse(student.subjects);
        } catch (e) {
          // If JSON.parse fails, try comma split in case of comma-separated string
          try {
            subjectsArray = student.subjects.split(",").map(s => s.trim()).filter(s => s.length > 0);
          } catch (_) {
            subjectsArray = [];
          }
        }
      } else if (Array.isArray(student.subjects)) {
        subjectsArray = student.subjects;
      }
    }
    localStorage.setItem("studentSubjects", JSON.stringify(subjectsArray));
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (!registerData.phone.startsWith("+")) {
        throw new Error("Phone number must include country code (e.g. +919876543210)");
      }

      const subjectsArray = registerData.subjects
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const API_URL = import.meta.env.VITE_API_URL || "";
      const response = await axios.post(`${API_URL}/api/register`, {
        name: registerData.name,
        branch: registerData.branch,
        year: registerData.year,
        phone: registerData.phone,
        email: registerData.email,
        subjects: subjectsArray,
      });

      if (response.data.success) {
        const { student } = response.data;
        saveStudentSession(student, subjectsArray);
        navigate("/dashboard");
      } else {
        throw new Error(response.data.error || "Registration failed");
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (!loginData.phone.startsWith("+")) {
        throw new Error("Phone number must include country code (e.g. +919876543210)");
      }

      const API_URL = import.meta.env.VITE_API_URL || "";
      const response = await axios.post(`${API_URL}/api/login`, {
        email: loginData.email,
        phone: loginData.phone,
      });

      if (response.data.success) {
        const { student } = response.data;
        saveStudentSession(student, []);
        navigate("/dashboard");
      } else {
        throw new Error(response.data.error || "Login failed");
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8 animate-fade-in">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">
          Join CampusFlow <span className="bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent">AI</span>
        </h1>
        <p className="text-gray-400 text-sm">
          {activeTab === "register"
            ? "Register to orchestrate calendars, track critical attendance thresholds, and trigger automated WhatsApp study plans."
            : "Sign in to access your AI coaching tips, active deadlines, and attendance logs."}
        </p>
      </div>

      <div className="glass-panel rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        {/* Glow decoration */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Tab Toggle */}
        <div className="flex bg-black/40 p-1.5 rounded-xl border border-white/5 mb-8 relative z-10">
          <button
            type="button"
            onClick={() => { setActiveTab("register"); setError(""); }}
            className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition duration-200 cursor-pointer ${
              activeTab === "register"
                ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Create Account
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab("login"); setError(""); }}
            className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition duration-200 cursor-pointer ${
              activeTab === "login"
                ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Sign In
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm relative z-10">
            {error}
          </div>
        )}

        {activeTab === "register" ? (
          <form onSubmit={handleRegisterSubmit} className="space-y-6 relative z-10">
            <div className="grid grid-cols-1 gap-6">
              {/* Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Full Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="Alvin Joy"
                  value={registerData.name}
                  onChange={handleRegisterChange}
                  className="w-full px-4 py-3 glass-input text-sm"
                />
              </div>

              {/* Branch & Year */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Branch</label>
                  <select
                    name="branch"
                    value={registerData.branch}
                    onChange={handleRegisterChange}
                    className="w-full px-4 py-3 glass-input text-sm cursor-pointer"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics & Communication">Electronics & Communication</option>
                    <option value="Electrical Engineering">Electrical Engineering</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Year</label>
                  <select
                    name="year"
                    value={registerData.year}
                    onChange={handleRegisterChange}
                    className="w-full px-4 py-3 glass-input text-sm cursor-pointer"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
              </div>

              {/* WhatsApp Phone */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  WhatsApp Phone Number
                </label>
                <input
                  type="text"
                  name="phone"
                  required
                  placeholder="+14155238886 (Include country code)"
                  value={registerData.phone}
                  onChange={handleRegisterChange}
                  className="w-full px-4 py-3 glass-input text-sm"
                />
                <span className="text-[10px] text-gray-500 mt-1 block">
                  Required for Twilio WhatsApp sandbox integration. Ensure country code is prefixed (+).
                </span>
              </div>

              {/* Gmail */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Gmail Address</label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="alvin@gmail.com"
                  value={registerData.email}
                  onChange={handleRegisterChange}
                  className="w-full px-4 py-3 glass-input text-sm"
                />
                <span className="text-[10px] text-gray-500 mt-1 block">
                  Required for Google Calendar scheduling.
                </span>
              </div>

              {/* Subjects */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Registered Subjects</label>
                <textarea
                  name="subjects"
                  required
                  rows="3"
                  placeholder="DBMS, Computer Networks, Software Engineering"
                  value={registerData.subjects}
                  onChange={handleRegisterChange}
                  className="w-full px-4 py-3 glass-input text-sm resize-none"
                ></textarea>
                <span className="text-[10px] text-gray-500 mt-1 block">
                  Separate subjects with commas. These will populate your dropdown forms.
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-sm shadow-lg hover:shadow-indigo-500/25 hover:from-indigo-600 hover:to-purple-700 active:scale-[0.98] transition cursor-pointer flex justify-center items-center"
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                "Initialize Smart Dashboard"
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLoginSubmit} className="space-y-6 relative z-10">
            <div className="grid grid-cols-1 gap-6">
              {/* Gmail Address */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Gmail Address</label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="alvin@gmail.com"
                  value={loginData.email}
                  onChange={handleLoginChange}
                  className="w-full px-4 py-3 glass-input text-sm"
                />
              </div>

              {/* WhatsApp Phone */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  WhatsApp Phone Number
                </label>
                <input
                  type="text"
                  name="phone"
                  required
                  placeholder="+14155238886 (Include country code)"
                  value={loginData.phone}
                  onChange={handleLoginChange}
                  className="w-full px-4 py-3 glass-input text-sm"
                />
                <span className="text-[10px] text-gray-500 mt-1 block">
                  Enter your registered phone number with country code.
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-sm shadow-lg hover:shadow-indigo-500/25 hover:from-indigo-600 hover:to-purple-700 active:scale-[0.98] transition cursor-pointer flex justify-center items-center"
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                "Sign In to Dashboard"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
