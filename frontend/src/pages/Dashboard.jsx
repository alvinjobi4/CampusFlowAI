import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import StatCard from "../components/StatCard";

export default function Dashboard() {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [deadlines, setDeadlines] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [logs, setLogs] = useState([]);
  const [aiTip, setAiTip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const studentId = localStorage.getItem("studentId");
    if (!studentId) {
      navigate("/");
      return;
    }

    const fetchData = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
        
        // Fetch student profile details
        const studentRes = await axios.get(`${API_URL}/api/student/${studentId}`);
        if (studentRes.data.success) {
          setStudent(studentRes.data.student);
        }

        // Fetch deadlines
        const deadlinesRes = await axios.get(`${API_URL}/api/deadlines?studentId=${studentId}`);
        if (deadlinesRes.data.success) {
          setDeadlines(deadlinesRes.data.deadlines);
        }

        // Fetch attendance records
        const attendanceRes = await axios.get(`${API_URL}/api/attendance?studentId=${studentId}`);
        if (attendanceRes.data.success) {
          setAttendance(attendanceRes.data.attendance);
        }

        // Fetch logs
        const logsRes = await axios.get(`${API_URL}/api/logs?studentId=${studentId}`);
        if (logsRes.data.success) {
          setLogs(logsRes.data.logs);
        }

        // Fetch AI coach tip
        try {
          const tipRes = await axios.get(`${API_URL}/api/dashboard-tip/${studentId}`);
          if (tipRes.data.success) {
            setAiTip(tipRes.data.aiTip);
          }
        } catch (tipErr) {
          console.error("Failed to load AI tip:", tipErr.message);
        }

      } catch (err) {
        console.error("Dashboard fetch error:", err);
        setError("Could not load backend data. Ensure backend is running.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <svg className="animate-spin h-10 w-10 text-indigo-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    );
  }

  // Calculate statistics
  const pendingDeadlines = deadlines.length;
  const criticalAttendance = attendance.filter((a) => a.percentage < 65).length;
  const atRiskAttendance = attendance.filter((a) => a.percentage >= 65 && a.percentage < a.required_percentage).length;
  
  const avgAttendance = attendance.length > 0
    ? (attendance.reduce((sum, item) => sum + item.percentage, 0) / attendance.length).toFixed(1)
    : "0.0";

  const totalAutomations = logs.length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">
            Hi, {student?.name || localStorage.getItem("studentName")} 👋
          </h1>
          <p className="text-gray-400 text-sm">
            {student?.branch} • {student?.year} • Academic Control Console
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/deadlines"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition cursor-pointer"
          >
            + Add Deadline
          </Link>
          <Link
            to="/attendance"
            className="px-4 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-gray-200 hover:bg-gray-700 hover:border-gray-600 font-semibold text-xs active:scale-[0.98] transition cursor-pointer"
          >
            Check Attendance
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-8 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => window.location.reload()} className="underline hover:text-white text-xs font-semibold cursor-pointer">Retry</button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <StatCard
          title="Active Deadlines"
          value={pendingDeadlines}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          subtext="Linked with Google Calendar"
          colorClass="text-indigo-400"
        />
        <StatCard
          title="Average Attendance"
          value={`${avgAttendance}%`}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
          subtext="Target is 75% minimum"
          colorClass="text-emerald-400"
        />
        <StatCard
          title="Attendance Alerts"
          value={criticalAttendance + atRiskAttendance}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          }
          subtext={`${criticalAttendance} critical (<65%), ${atRiskAttendance} at risk`}
          colorClass={criticalAttendance > 0 ? "text-rose-400" : "text-amber-400"}
        />
        <StatCard
          title="Automation Logs"
          value={totalAutomations}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          }
          subtext="WhatsApp & API events"
          colorClass="text-purple-400"
        />
      </div>

      {/* Today's AI Priority Tip widget */}
      {aiTip && (
        <div className="mb-10 glass-panel rounded-2xl p-6 border-indigo-500/30 bg-indigo-500/5 animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
            <div className="flex-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded border border-indigo-500/20 mb-2.5 inline-block">
                ✨ Today's AI priority: {aiTip.title}
              </span>
              <h2 className="text-lg font-bold text-white mb-1.5">{aiTip.tip}</h2>
              <p className="text-xs text-gray-400">Personalized coach summary based on your deadlines and attendance levels.</p>
            </div>
            <div className="w-full md:w-auto shrink-0 space-y-2 border-t md:border-t-0 md:border-l border-gray-800 md:pl-6 pt-4 md:pt-0">
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Recommended Action items:</p>
              <div className="flex items-center gap-2 text-xs text-gray-300">
                <span className="w-5 h-5 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-[10px] text-indigo-400 font-bold">1</span>
                <span>{aiTip.priority1}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-300">
                <span className="w-5 h-5 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-[10px] text-indigo-400 font-bold">2</span>
                <span>{aiTip.priority2}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-300">
                <span className="w-5 h-5 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-[10px] text-indigo-400 font-bold">3</span>
                <span>{aiTip.priority3}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid split layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left / Center Column: Deadlines and Attendance alerts */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Urgent Deadlines section */}
          <div className="glass-panel rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="w-1.5 h-6 rounded-full bg-indigo-500"></span>
                Upcoming Deadlines
              </h2>
              <Link to="/deadlines" className="text-indigo-400 text-xs font-semibold hover:underline">Manage</Link>
            </div>

            {deadlines.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-gray-700/50 rounded-xl bg-gray-900/10">
                <p className="text-gray-400 text-sm mb-4">No active deadlines. Great job staying ahead!</p>
                <Link to="/deadlines" className="px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 text-xs font-medium hover:bg-gray-700 transition">
                  Create First Task
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {deadlines.slice(0, 3).map((item) => (
                  <div key={item.id} className="glass-card rounded-xl p-5 border border-gray-700/40 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-sm font-semibold text-white">{item.title}</span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-gray-800 border border-gray-700 text-indigo-300 font-medium">
                          {item.subject}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          item.difficulty === "Hard"
                            ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                            : item.difficulty === "Medium"
                            ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        }`}>
                          {item.difficulty}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400">
                        Deadline: {new Date(item.deadline).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 w-full md:w-auto justify-between border-t border-gray-800/40 md:border-none pt-2 md:pt-0">
                      <div className="text-left md:text-right">
                        <span className="text-[10px] text-gray-500 block">Estimated Effort</span>
                        <span className="text-sm font-bold text-gray-300">{item.estimated_hours} Hours</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-gray-500 block">Calendar sync</span>
                        <span className="text-[10px] px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-medium">
                          Active
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                {deadlines.length > 3 && (
                  <Link to="/deadlines" className="block text-center py-2 text-xs font-semibold text-indigo-400 hover:text-indigo-300">
                    View all {deadlines.length} deadlines →
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Attendance Risk summary */}
          <div className="glass-panel rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="w-1.5 h-6 rounded-full bg-emerald-500"></span>
                Attendance Tracker
              </h2>
              <Link to="/attendance" className="text-emerald-400 text-xs font-semibold hover:underline">Alerts</Link>
            </div>

            {attendance.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-gray-700/50 rounded-xl bg-gray-900/10">
                <p className="text-gray-400 text-sm">No attendance records loaded yet.</p>
                <Link to="/attendance" className="px-4 py-2 mt-4 inline-block rounded-lg bg-gray-800 border border-gray-700 text-xs font-medium hover:bg-gray-700 transition">
                  Log Attendance
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {attendance.map((item) => (
                  <div key={item.id} className="glass-card rounded-xl p-4 border border-gray-700/30 flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-semibold text-white text-sm">{item.subject}</h4>
                        <span className="text-[10px] text-gray-400">{item.attended}/{item.total} Classes</span>
                      </div>
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase ${
                        item.risk_level === "Safe"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : item.risk_level === "At Risk"
                          ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                      }`}>
                        {item.risk_level}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-400 font-medium">Rate: {item.percentage}%</span>
                        <span className="text-gray-500">Req: {item.required_percentage}%</span>
                      </div>
                      <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full ${
                            item.risk_level === "Safe"
                              ? "bg-emerald-500"
                              : item.risk_level === "At Risk"
                              ? "bg-amber-500"
                              : "bg-rose-500"
                          }`}
                          style={{ width: `${Math.min(item.percentage, 100)}%` }}
                        ></div>
                      </div>
                    </div>

                    {item.needed_classes > 0 && (
                      <p className="text-[10px] text-amber-400/90 mt-3 flex items-center gap-1 font-medium bg-amber-500/5 px-2 py-1 rounded border border-amber-500/10">
                        ⚠️ Must attend next {item.needed_classes} classes consecutively.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: n8n integrations & Quick Audit Logs */}
        <div className="space-y-8">
          
          {/* n8n Status panel */}
          <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-full blur-2xl pointer-events-none"></div>
            
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse"></span>
              Orchestrator Logs
            </h2>
            
            <div className="space-y-4">
              {logs.length === 0 ? (
                <p className="text-xs text-gray-500 py-4 text-center">No logs generated yet. Trigger webhooks to test.</p>
              ) : (
                logs.slice(0, 4).map((log) => (
                  <div key={log.id} className="p-3 rounded-lg bg-gray-900/40 border border-gray-800 flex items-start gap-2.5 text-xs">
                    <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                      log.status === "success" ? "bg-emerald-400" : "bg-rose-400"
                    }`}></span>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between items-center text-[10px] text-gray-500 mb-0.5">
                        <span className="uppercase font-semibold text-purple-400">{log.type}</span>
                        <span>{new Date(log.created_at).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-gray-300 truncate">{log.message}</p>
                    </div>
                  </div>
                ))
              )}
              {logs.length > 4 && (
                <Link to="/logs" className="block text-center py-1 text-xs font-semibold text-purple-400 hover:text-purple-300">
                  Audit all logs →
                </Link>
              )}
            </div>
          </div>

          {/* Quick instructions */}
          <div className="glass-panel rounded-2xl p-6 bg-gradient-to-br from-indigo-900/20 to-purple-900/10 border-indigo-500/10">
            <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              ⚙️ n8n Integration sandbox
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed mb-4">
              Deadlines automatically create calendar invites on Google Calendar. Critical attendance drops trigger immediate SMS warnings over Twilio's WhatsApp Sandbox.
            </p>
            <div className="space-y-2">
              <div className="flex justify-between text-[11px] text-gray-500 border-b border-gray-800/60 pb-1">
                <span>Google Calendar status</span>
                <span className="text-emerald-400 font-semibold">Active</span>
              </div>
              <div className="flex justify-between text-[11px] text-gray-500 border-b border-gray-800/60 pb-1">
                <span>WhatsApp Sandbox status</span>
                <span className="text-emerald-400 font-semibold">Ready</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
