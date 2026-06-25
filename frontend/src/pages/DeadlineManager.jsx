import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function DeadlineManager() {
  const navigate = useNavigate();
  const [deadlines, setDeadlines] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    subject: "",
    deadline: "",
    difficulty: "Medium",
    estimatedHours: 4,
    addToCalendar: true,
    sendWhatsApp: true,
  });
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState("");
  const [successPlan, setSuccessPlan] = useState(null);

  useEffect(() => {
    const studentId = localStorage.getItem("studentId");
    if (!studentId) {
      navigate("/");
      return;
    }

    // Load subjects from localStorage
    const savedSubjects = localStorage.getItem("studentSubjects");
    if (savedSubjects) {
      const parsed = JSON.parse(savedSubjects);
      setSubjects(parsed);
      if (parsed.length > 0) {
        setFormData((prev) => ({ ...prev, subject: parsed[0] }));
      }
    } else {
      const fallbacks = ["DBMS", "Computer Networks", "Software Engineering", "AI"];
      setSubjects(fallbacks);
      setFormData((prev) => ({ ...prev, subject: fallbacks[0] }));
    }

    fetchDeadlines(studentId);
  }, [navigate]);

  const fetchDeadlines = async (studentId) => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const res = await axios.get(`${API_URL}/api/deadlines?studentId=${studentId}`);
      if (res.data.success) {
        setDeadlines(res.data.deadlines);
      }
    } catch (err) {
      console.error(err);
      setError("Could not load deadlines list.");
    } finally {
      setFetchLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessPlan(null);

    const studentId = localStorage.getItem("studentId");
    const studentName = localStorage.getItem("studentName");
    const phone = localStorage.getItem("studentPhone");
    const email = localStorage.getItem("studentEmail");

    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const response = await axios.post(`${API_URL}/api/deadlines`, {
        studentId,
        studentName,
        phone,
        email,
        title: formData.title,
        subject: formData.subject,
        deadline: formData.deadline,
        difficulty: formData.difficulty,
        estimatedHours: Number(formData.estimatedHours),
        addToCalendar: formData.addToCalendar,
        sendWhatsApp: formData.sendWhatsApp,
      });

      if (response.data.success) {
        setSuccessPlan(response.data.aiPlan);
        setFormData((prev) => ({
          ...prev,
          title: "",
          deadline: "",
          difficulty: "Medium",
          estimatedHours: 4,
        }));
        // Reload list
        fetchDeadlines(studentId);
      } else {
        throw new Error(response.data.error || "Failed to create deadline");
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Smart Deadline Manager</h1>
        <p className="text-gray-400 text-sm">
          Plan upcoming assignments. AI creates target schedules while n8n hooks inject Google Calendar invites & WhatsApp sandbox checklists.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Form (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel rounded-2xl p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              📝 Register Assignment
            </h2>
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Task Title</label>
                <input
                  type="text"
                  name="title"
                  required
                  placeholder="DBMS Assignment 2 - SQL Joins"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 glass-input text-sm"
                />
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Subject</label>
                <select
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 glass-input text-sm cursor-pointer"
                >
                  {subjects.map((sub, i) => (
                    <option key={i} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              {/* Deadline Date */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Deadline Date & Time</label>
                <input
                  type="datetime-local"
                  name="deadline"
                  required
                  value={formData.deadline}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 glass-input text-sm cursor-pointer"
                />
              </div>

              {/* Difficulty & Est Hours */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Difficulty</label>
                  <select
                    name="difficulty"
                    value={formData.difficulty}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 glass-input text-sm cursor-pointer"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Estimated Hours</label>
                  <input
                    type="number"
                    name="estimatedHours"
                    required
                    min="1"
                    max="100"
                    value={formData.estimatedHours}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 glass-input text-sm"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-2.5 pt-2 border-t border-gray-800/40">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    name="addToCalendar"
                    checked={formData.addToCalendar}
                    onChange={handleChange}
                    className="w-4 h-4 rounded border-gray-600 text-indigo-600 bg-gray-900/60 focus:ring-indigo-500 focus:ring-offset-gray-900 cursor-pointer"
                  />
                  <span className="text-xs text-gray-300 group-hover:text-white transition">Sync to Google Calendar</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    name="sendWhatsApp"
                    checked={formData.sendWhatsApp}
                    onChange={handleChange}
                    className="w-4 h-4 rounded border-gray-600 text-indigo-600 bg-gray-900/60 focus:ring-indigo-500 focus:ring-offset-gray-900 cursor-pointer"
                  />
                  <span className="text-xs text-gray-300 group-hover:text-white transition">Schedule WhatsApp Reminders</span>
                </label>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-sm hover:from-indigo-600 hover:to-purple-700 active:scale-[0.98] transition cursor-pointer flex justify-center items-center"
              >
                {loading ? (
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                ) : (
                  "Create & Trigger Plan"
                )}
              </button>
            </form>
          </div>

          {/* AI Success Plan display */}
          {successPlan && (
            <div className="glass-panel rounded-2xl p-6 border-emerald-500/20 bg-emerald-500/5 animate-fade-in space-y-4">
              <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                <span>🤖 AI Study Plan</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-normal">Active</span>
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed">{successPlan.summary}</p>
              
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-black/30 p-2 text-center border border-white/5">
                  <p className="text-[9px] uppercase tracking-wider text-gray-400">Risk</p>
                  <p className="text-xs font-bold text-white">{successPlan.riskLevel || "N/A"}</p>
                </div>
                <div className="rounded-xl bg-black/30 p-2 text-center border border-white/5">
                  <p className="text-[9px] uppercase tracking-wider text-gray-400">Days Left</p>
                  <p className="text-xs font-bold text-white">{successPlan.daysLeft || "N/A"}</p>
                </div>
                <div className="rounded-xl bg-black/30 p-2 text-center border border-white/5">
                  <p className="text-[9px] uppercase tracking-wider text-gray-400">Priority</p>
                  <p className="text-xs font-bold text-white">{successPlan.priority || "N/A"}</p>
                </div>
              </div>

              <div className="space-y-2">
                {(successPlan.studyPlan || successPlan.plan || []).map((step, idx) => (
                  <div key={idx} className="p-2.5 rounded bg-gray-900/60 border border-gray-800 text-xs flex justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 block mb-0.5">
                        {step.slot || step.day}
                      </span>
                      <p className="text-gray-300 text-[11px]">{step.task}</p>
                    </div>
                    <span className="text-[10px] shrink-0 px-2 py-0.5 rounded bg-gray-800 border border-gray-700 text-gray-400 font-medium h-fit self-center">
                      {step.duration}
                    </span>
                  </div>
                ))}
              </div>

              {successPlan.whatsappReminder && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-gray-300">
                  <p className="font-bold text-emerald-400 mb-1 flex items-center gap-1">💬 WhatsApp Preview</p>
                  <p className="italic text-[11px] leading-relaxed">"{successPlan.whatsappReminder}"</p>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Right Column: Deadlines List (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel rounded-2xl p-6 shadow-xl h-full">
            <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              📅 Scheduled Deadlines ({deadlines.length})
            </h2>

            {fetchLoading ? (
              <div className="flex justify-center items-center py-20">
                <svg className="animate-spin h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </div>
            ) : deadlines.length === 0 ? (
              <div className="text-center py-24 border border-dashed border-gray-800 rounded-xl">
                <p className="text-gray-400 text-sm">No deadlines logged in database.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {deadlines.map((item) => (
                  <div key={item.id} className="glass-card rounded-xl p-5 border border-gray-800/40 relative">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-3 mb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-semibold text-white text-sm">{item.title}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-800 border border-gray-700 text-indigo-300 font-semibold">
                            {item.subject}
                          </span>
                          <span className={`text-[10px] px-2 py-0.5 rounded bg-gray-800 text-gray-400 border border-gray-700 font-bold uppercase ${
                            item.difficulty === "Hard"
                              ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                              : item.difficulty === "Medium"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                              : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          }`}>
                            {item.difficulty}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-400">
                          Due: {new Date(item.deadline).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-left sm:text-right shrink-0">
                        <span className="text-[10px] text-gray-500 block">Est. Time</span>
                        <span className="text-xs font-semibold text-gray-300">{item.estimated_hours} Hours</span>
                      </div>
                    </div>

                    {/* AI Plan Accordion */}
                    {item.ai_plan && (
                      <div className="mt-4 pt-4 border-t border-gray-800/40 text-xs space-y-3">
                        <div className="flex justify-between items-center flex-wrap gap-2 text-[10px]">
                          <span className="font-bold text-gray-400 uppercase tracking-wider">AI preparation timeline:</span>
                          <div className="flex gap-2">
                            {item.ai_plan.riskLevel && (
                              <span className="px-1.5 py-0.5 rounded bg-gray-900/50 border border-gray-800 text-gray-400">
                                Risk: {item.ai_plan.riskLevel}
                              </span>
                            )}
                            {item.ai_plan.priority && (
                              <span className="px-1.5 py-0.5 rounded bg-gray-900/50 border border-gray-800 text-gray-400">
                                Priority: {item.ai_plan.priority}
                              </span>
                            )}
                          </div>
                        </div>
                        {item.ai_plan.summary && (
                          <p className="text-gray-400 text-[11px] leading-relaxed italic bg-gray-900/40 p-2 rounded border border-gray-850">
                            {item.ai_plan.summary}
                          </p>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                          {(item.ai_plan.studyPlan || item.ai_plan.plan || []).map((step, idx) => (
                            <div key={idx} className="p-2 rounded bg-gray-900/30 border border-gray-850">
                              <span className="text-[9px] font-bold text-purple-400 uppercase tracking-wider block mb-0.5">
                                {step.slot || step.day}
                              </span>
                              <p className="text-gray-300 text-[10px] leading-snug">{step.task}</p>
                              <span className="text-[9px] text-gray-500 block mt-1">Duration: {step.duration}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
