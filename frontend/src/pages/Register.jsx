import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    branch: "Computer Science",
    year: "3rd Year",
    phone: "",
    email: "",
    subjects: "DBMS, Computer Networks, Software Engineering, AI",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // If student is already registered, redirect to dashboard
    if (localStorage.getItem("studentId")) {
      navigate("/dashboard");
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Validate phone number format (needs country code)
      if (!formData.phone.startsWith("+")) {
        throw new Error("Phone number must include country code (e.g. +919876543210)");
      }

      // Convert subjects comma-separated string to array
      const subjectsArray = formData.subjects
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const response = await axios.post(`${API_URL}/api/register`, {
        name: formData.name,
        branch: formData.branch,
        year: formData.year,
        phone: formData.phone,
        email: formData.email,
        subjects: subjectsArray,
      });

      if (response.data.success) {
        localStorage.setItem("studentId", response.data.student.id);
        localStorage.setItem("studentName", response.data.student.name);
        localStorage.setItem("studentPhone", response.data.student.phone);
        localStorage.setItem("studentEmail", response.data.student.email);
        localStorage.setItem("studentSubjects", JSON.stringify(subjectsArray));
        navigate("/dashboard");
      } else {
        throw new Error(response.data.error || "Registration failed");
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.message || "Something went wrong. Please check fields.");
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
          Register to orchestrate calendars, track critical attendance thresholds, and trigger automated WhatsApp study plans.
        </p>
      </div>

      <div className="glass-panel rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        {/* Glow decoration */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl"></div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div className="grid grid-cols-1 gap-6">
            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Full Name</label>
              <input
                type="text"
                name="name"
                required
                placeholder="Alvin Joy"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-3 glass-input text-sm"
              />
            </div>

            {/* Branch & Year */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Branch</label>
                <select
                  name="branch"
                  value={formData.branch}
                  onChange={handleChange}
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
                  value={formData.year}
                  onChange={handleChange}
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
                value={formData.phone}
                onChange={handleChange}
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
                value={formData.email}
                onChange={handleChange}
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
                value={formData.subjects}
                onChange={handleChange}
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
      </div>
    </div>
  );
}
