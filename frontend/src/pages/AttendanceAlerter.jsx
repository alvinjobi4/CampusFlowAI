import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function AttendanceAlerter() {
  const navigate = useNavigate();
  const [attendance, setAttendance] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [formData, setFormData] = useState({
    subject: "",
    attended: "",
    total: "",
    requiredPercentage: 75,
  });
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState("");
  const [successAdvice, setSuccessAdvice] = useState(null);

  useEffect(() => {
    const studentId = localStorage.getItem("studentId");
    if (!studentId) {
      navigate("/");
      return;
    }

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

    fetchAttendance(studentId);
  }, [navigate]);

  const fetchAttendance = async (studentId) => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const res = await axios.get(`${API_URL}/api/attendance?studentId=${studentId}`);
      if (res.data.success) {
        setAttendance(res.data.attendance);
      }
    } catch (err) {
      console.error(err);
      setError("Could not load attendance logs.");
    } finally {
      setFetchLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessAdvice(null);

    const studentId = localStorage.getItem("studentId");
    const studentName = localStorage.getItem("studentName");
    const phone = localStorage.getItem("studentPhone");

    const attendedVal = Number(formData.attended);
    const totalVal = Number(formData.total);

    if (attendedVal > totalVal) {
      setError("Attended classes cannot exceed total classes conducted.");
      setLoading(false);
      return;
    }

    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const response = await axios.post(`${API_URL}/api/attendance`, {
        studentId,
        studentName,
        phone,
        subject: formData.subject,
        attended: attendedVal,
        total: totalVal,
        requiredPercentage: Number(formData.requiredPercentage),
      });

      if (response.data.success) {
        setSuccessAdvice(response.data.aiAdvice);
        setFormData((prev) => ({
          ...prev,
          attended: "",
          total: "",
        }));
        fetchAttendance(studentId);
      } else {
        throw new Error(response.data.error || "Failed to log attendance");
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // Preview attendance math
  const previewAttended = Number(formData.attended) || 0;
  const previewTotal = Number(formData.total) || 0;
  const previewRequired = Number(formData.requiredPercentage) || 75;
  const previewPercent = previewTotal > 0 ? Number(((previewAttended / previewTotal) * 100).toFixed(2)) : 0;
  
  let previewNeeded = 0;
  if (previewTotal > 0 && previewPercent < previewRequired) {
    previewNeeded = Math.ceil(
      ((previewRequired / 100) * previewTotal - previewAttended) / (1 - previewRequired / 100)
    );
  }

  let previewRisk = "Safe";
  if (previewTotal > 0) {
    if (previewPercent < 65) {
      previewRisk = "Critical";
    } else if (previewPercent < previewRequired) {
      previewRisk = "At Risk";
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Attendance Risk Alerter</h1>
        <p className="text-gray-400 text-sm">
          Keep track of class lecture statistics. Instantly calculate warnings and recover counts, while n8n automatically schedules Twilio WhatsApp warnings for critical drops.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Form & Live Calculation (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel rounded-2xl p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              📊 Log Lectures
            </h2>
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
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

              {/* Attended & Total */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Lectures Attended</label>
                  <input
                    type="number"
                    name="attended"
                    required
                    min="0"
                    placeholder="18"
                    value={formData.attended}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 glass-input text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Total Conducted</label>
                  <input
                    type="number"
                    name="total"
                    required
                    min="1"
                    placeholder="27"
                    value={formData.total}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 glass-input text-sm"
                  />
                </div>
              </div>

              {/* Required Percentage */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  Required Percentage (%)
                </label>
                <input
                  type="number"
                  name="requiredPercentage"
                  required
                  min="50"
                  max="100"
                  value={formData.requiredPercentage}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 glass-input text-sm"
                />
              </div>

              {/* Interactive preview box */}
              {previewTotal > 0 && (
                <div className="p-4 rounded-xl bg-gray-900/60 border border-gray-800 text-xs space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Current Rate</span>
                    <span className="text-white font-bold">{previewPercent}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Risk Assessment</span>
                    <span className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                      previewRisk === "Safe"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : previewRisk === "At Risk"
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    }`}>
                      {previewRisk}
                    </span>
                  </div>
                  {previewNeeded > 0 && (
                    <div className="pt-2 border-t border-gray-800/60 text-amber-400 font-medium">
                      ⚠️ You need to attend the next {previewNeeded} consecutive classes to hit {previewRequired}%.
                    </div>
                  )}
                </div>
              )}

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
                  "Log & Evaluate Risk"
                )}
              </button>
            </form>
          </div>

          {/* AI Success Advice Card */}
          {successAdvice && (
            <div className="glass-panel rounded-2xl p-6 border-indigo-500/20 bg-indigo-500/5 animate-fade-in space-y-4">
              <h3 className="text-sm font-bold text-indigo-400 flex items-center gap-1.5">
                <span>🤖 AI Attendance Counselor</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-normal">Feedback</span>
              </h3>
              
              <p className="text-xs font-semibold text-gray-200">{successAdvice.shortAlert}</p>
              
              {successAdvice.riskExplanation && (
                <p className="text-xs text-gray-400 leading-relaxed bg-gray-900/20 p-2.5 rounded border border-gray-850">
                  {successAdvice.riskExplanation}
                </p>
              )}
              
              {successAdvice.actionPlan && (
                <div className="space-y-1.5">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Recovery Action Plan:</span>
                  {successAdvice.actionPlan.map((step, idx) => (
                    <div key={idx} className="p-2 rounded bg-gray-900/60 border border-gray-800 text-[11px] text-gray-300 flex gap-2 items-center">
                      <span className="w-1 h-1 rounded-full bg-indigo-400 shrink-0"></span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              )}

              {successAdvice.weeklyStrategy && (
                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-gray-300">
                  <p className="font-bold text-blue-400 mb-1">📅 Weekly Strategy</p>
                  <p className="text-[11px]">{successAdvice.weeklyStrategy}</p>
                </div>
              )}

              {successAdvice.motivation && (
                <div className="text-[10px] text-gray-400 italic bg-gray-900/40 p-2.5 rounded border border-gray-850">
                  "{successAdvice.motivation}"
                </div>
              )}
            </div>
          )}

        </div>

        {/* Right Column: Attendance Records (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel rounded-2xl p-6 shadow-xl h-full">
            <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              🏫 Subject Attendance Status
            </h2>

            {fetchLoading ? (
              <div className="flex justify-center items-center py-20">
                <svg className="animate-spin h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </div>
            ) : attendance.length === 0 ? (
              <div className="text-center py-24 border border-dashed border-gray-800 rounded-xl">
                <p className="text-gray-400 text-sm">No attendance records loaded in database.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {attendance.map((item) => (
                  <div key={item.id} className="glass-card rounded-xl p-5 border border-gray-800/40">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-3 mb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-semibold text-white text-sm">{item.subject}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-800 border border-gray-700 text-gray-400 font-medium">
                            {item.attended} of {item.total} lectures
                          </span>
                          <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                            item.risk_level === "Safe"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : item.risk_level === "At Risk"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                              : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                          }`}>
                            {item.risk_level}
                          </span>
                        </div>
                      </div>
                      <div className="text-left sm:text-right shrink-0">
                        <span className="text-[10px] text-gray-500 block">Attendance Rate</span>
                        <span className="text-base font-bold text-white">{item.percentage}%</span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-gray-850 rounded-full h-2 overflow-hidden mt-3">
                      <div
                        className={`h-2 rounded-full ${
                          item.risk_level === "Safe"
                            ? "bg-emerald-500"
                            : item.risk_level === "At Risk"
                            ? "bg-amber-500"
                            : "bg-rose-500"
                        }`}
                        style={{ width: `${Math.min(item.percentage, 100)}%` }}
                      ></div>
                    </div>

                    <div className="mt-3 flex justify-between items-center text-[10px] text-gray-500">
                      <span>Requirement: {item.required_percentage}%</span>
                      {item.needed_classes > 0 ? (
                        <span className="text-amber-400 font-semibold">
                          ⚠️ Needs {item.needed_classes} classes to hit target
                        </span>
                      ) : (
                        <span className="text-emerald-400 font-semibold">✓ Meets target</span>
                      )}
                    </div>

                    {/* Advice breakdown */}
                    {item.ai_advice && (
                      <div className="mt-4 pt-4 border-t border-gray-800/40 text-xs space-y-2">
                        <p className="text-gray-300 font-medium leading-relaxed bg-gray-900/30 p-2.5 rounded border border-gray-850">
                          {item.ai_advice.shortAlert}
                        </p>
                        {item.ai_advice.riskExplanation && (
                          <p className="text-gray-400 text-[11px] italic">
                            {item.ai_advice.riskExplanation}
                          </p>
                        )}
                        {item.ai_advice.weeklyStrategy && (
                          <div className="text-[10px] text-indigo-300 bg-indigo-500/5 p-2 rounded border border-indigo-500/10">
                            <strong>Strategy:</strong> {item.ai_advice.weeklyStrategy}
                          </div>
                        )}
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
