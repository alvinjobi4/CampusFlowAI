const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();
const { callGroqJSON } = require("./utils/groq");

const { createClient } = require("@supabase/supabase-js");

const app = express();
app.use(cors());
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// Basic Route
app.get("/", (req, res) => {
  res.send("CampusFlow AI backend running");
});

// Test Groq Route
app.get("/api/test-groq", async (req, res) => {
  try {
    const result = await callGroqJSON(
      "You are CampusFlow AI. Return only valid JSON.",
      `
Return this JSON:
{
  "message": "Groq is working",
  "status": "success"
}
`
    );

    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Student Registration Route
app.post("/api/register", async (req, res) => {
  try {
    const { name, branch, year, phone, email, subjects } = req.body;

    // Check if user already exists (same name, email, and phone)
    const { data: existing, error: checkError } = await supabase
      .from("students")
      .select("*")
      .eq("email", email)
      .eq("phone", phone)
      .eq("name", name);

    if (checkError) throw checkError;

    if (existing && existing.length > 0) {
      return res.status(400).json({
        success: false,
        error: "Account already exists with this name, email, and phone number! Please log in instead."
      });
    }

    const { data, error } = await supabase
      .from("students")
      .insert([{ name, branch, year, phone, email, subjects }])
      .select()
      .single();

    if (error) throw error;

    res.json({ success: true, student: data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Student Login Route
app.post("/api/login", async (req, res) => {
  try {
    const { email, phone } = req.body;

    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("email", email)
      .eq("phone", phone);

    if (error) throw error;

    if (!data || data.length === 0) {
      return res.status(404).json({
        success: false,
        error: "No account found with this email and phone number. Please register."
      });
    }

    res.json({ success: true, student: data[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get Student Profile
app.get("/api/student/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    res.json({ success: true, student: data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Smart Deadline Manager Route
app.post("/api/deadlines", async (req, res) => {
  try {
    const {
      studentId,
      studentName,
      phone,
      email,
      title,
      subject,
      deadline,
      difficulty,
      estimatedHours
    } = req.body;

    const systemPrompt = `
You are CampusFlow AI, an academic planning assistant for B.Tech AIML students.

Your job:
- Understand the deadline.
- Create a practical study schedule.
- Keep it short and useful.
- Return only valid JSON.
- No markdown.
- No extra explanation outside JSON.
`;

    const userPrompt = `
Create a smart deadline plan.

Student name: ${studentName}
Subject: ${subject}
Task title: ${title}
Deadline: ${deadline}
Difficulty: ${difficulty}
Estimated hours needed: ${estimatedHours}

Return JSON in this exact structure:
{
  "summary": "2-line summary of what the student should do",
  "riskLevel": "Low | Medium | High",
  "daysLeft": "short phrase like '2 days left'",
  "priority": "Low | Medium | High",
  "studyPlan": [
    {
      "slot": "Today",
      "task": "specific task",
      "duration": "time needed"
    },
    {
      "slot": "Tomorrow",
      "task": "specific task",
      "duration": "time needed"
    },
    {
      "slot": "Deadline day",
      "task": "specific task",
      "duration": "time needed"
    }
  ],
  "calendarTitle": "short Google Calendar event title",
  "calendarDescription": "description for Google Calendar including plan summary",
  "whatsappConfirmation": "short WhatsApp confirmation message",
  "whatsappReminder": "short WhatsApp reminder message"
}
`;

    const aiPlan = await callGroqJSON(systemPrompt, userPrompt);

    const { data, error } = await supabase
      .from("deadlines")
      .insert([
        {
          student_id: studentId,
          title,
          subject,
          deadline,
          difficulty,
          estimated_hours: estimatedHours,
          ai_plan: aiPlan,
          n8n_status: "triggered"
        }
      ])
      .select()
      .single();

    if (error) throw error;

    if (process.env.N8N_DEADLINE_WEBHOOK) {
      try {
        await axios.post(process.env.N8N_DEADLINE_WEBHOOK, {
          studentName,
          phone,
          email,
          subject,
          taskTitle: title,
          deadline,
          difficulty,
          estimatedHours,
          aiPlan
        });
      } catch (webhookErr) {
        console.error("n8n Deadline Webhook failed:", webhookErr.message);
      }
    }

    await supabase.from("automation_logs").insert([
      {
        student_id: studentId,
        type: "deadline",
        status: "success",
        message: `Groq AI plan generated and deadline webhook triggered for ${title}`
      }
    ]);

    res.json({
      success: true,
      deadline: data,
      aiPlan
    });
  } catch (error) {
    console.error("Deadline route error:", error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get Deadlines for a Student
app.get("/api/deadlines", async (req, res) => {
  try {
    const { studentId } = req.query;
    if (!studentId) {
      return res.status(400).json({ success: false, error: "Missing studentId query parameter" });
    }
    const { data, error } = await supabase
      .from("deadlines")
      .select("*")
      .eq("student_id", studentId)
      .order("deadline", { ascending: true });

    if (error) throw error;
    res.json({ success: true, deadlines: data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Attendance Risk Alerter Route
app.post("/api/attendance", async (req, res) => {
  try {
    const {
      studentId,
      studentName,
      phone,
      subject,
      attended,
      total,
      requiredPercentage
    } = req.body;

    const attendedNum = Number(attended);
    const totalNum = Number(total);
    const requiredNum = Number(requiredPercentage);

    if (!totalNum || totalNum <= 0) {
      return res.status(400).json({
        success: false,
        error: "Total classes must be greater than 0"
      });
    }

    const percentage = Number(((attendedNum / totalNum) * 100).toFixed(2));

    let neededClasses = 0;

    if (percentage < requiredNum) {
      neededClasses = Math.ceil(
        ((requiredNum / 100) * totalNum - attendedNum) /
          (1 - requiredNum / 100)
      );
    }

    let riskLevel = "Safe";

    if (percentage < 65) {
      riskLevel = "Critical";
    } else if (percentage < requiredNum) {
      riskLevel = "At Risk";
    } else if (percentage < requiredNum + 5) {
      riskLevel = "Warning";
    }

    const systemPrompt = `
You are CampusFlow AI, an attendance advisor for Indian B.Tech students.

Your job:
- Explain attendance risk clearly.
- Give practical recovery steps.
- Keep it short.
- Return only valid JSON.
- No markdown.
- No extra text outside JSON.
`;

    const userPrompt = `
Analyze this attendance status.

Student name: ${studentName}
Subject: ${subject}
Classes attended: ${attendedNum}
Total classes conducted: ${totalNum}
Current attendance percentage: ${percentage}%
Required attendance percentage: ${requiredNum}%
Minimum consecutive classes needed: ${neededClasses}
Risk level: ${riskLevel}

Return JSON in this exact structure:
{
  "shortAlert": "one short WhatsApp-style alert",
  "riskExplanation": "simple explanation of the attendance risk",
  "actionPlan": [
    "specific action 1",
    "specific action 2",
    "specific action 3"
  ],
  "weeklyStrategy": "short weekly strategy",
  "motivation": "short motivational line",
  "whatsappAlert": "final WhatsApp message text"
}
`;

    const aiAdvice = await callGroqJSON(systemPrompt, userPrompt);

    const { data, error } = await supabase
      .from("attendance")
      .insert([
        {
          student_id: studentId,
          subject,
          attended: attendedNum,
          total: totalNum,
          percentage,
          required_percentage: requiredNum,
          needed_classes: neededClasses,
          risk_level: riskLevel,
          ai_advice: aiAdvice
        }
      ])
      .select()
      .single();

    if (error) throw error;

    if (riskLevel !== "Safe" && process.env.N8N_ATTENDANCE_WEBHOOK) {
      try {
        await axios.post(process.env.N8N_ATTENDANCE_WEBHOOK, {
          studentName,
          phone,
          subject,
          percentage,
          requiredPercentage: requiredNum,
          neededClasses,
          riskLevel,
          aiAdvice
        });
      } catch (webhookErr) {
        console.error("n8n Attendance Webhook failed:", webhookErr.message);
      }
    }

    await supabase.from("automation_logs").insert([
      {
        student_id: studentId,
        type: "attendance",
        status: "success",
        message: `Groq AI attendance insight generated for ${subject}: ${riskLevel}`
      }
    ]);

    res.json({
      success: true,
      attendance: data,
      aiAdvice
    });
  } catch (error) {
    console.error("Attendance route error:", error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get Attendance for a Student
app.get("/api/attendance", async (req, res) => {
  try {
    const { studentId } = req.query;
    if (!studentId) {
      return res.status(400).json({ success: false, error: "Missing studentId query parameter" });
    }
    const { data, error } = await supabase
      .from("attendance")
      .select("*")
      .eq("student_id", studentId);

    if (error) throw error;
    res.json({ success: true, attendance: data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get Automation Logs for a Student
app.get("/api/logs", async (req, res) => {
  try {
    const { studentId } = req.query;
    if (!studentId) {
      return res.status(400).json({ success: false, error: "Missing studentId query parameter" });
    }
    const { data, error } = await supabase
      .from("automation_logs")
      .select("*")
      .eq("student_id", studentId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    res.json({ success: true, logs: data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get AI Coach Dashboard Tip
app.get("/api/dashboard-tip/:studentId", async (req, res) => {
  try {
    const { studentId } = req.params;

    const { data: deadlines } = await supabase
      .from("deadlines")
      .select("*")
      .eq("student_id", studentId)
      .order("deadline", { ascending: true })
      .limit(3);

    const { data: attendance } = await supabase
      .from("attendance")
      .select("*")
      .eq("student_id", studentId)
      .order("created_at", { ascending: false })
      .limit(3);

    const systemPrompt = `
You are CampusFlow AI, a productivity coach for B.Tech students.
Give one useful daily priority based on deadlines and attendance.
Return only valid JSON.
`;

    const userPrompt = `
Create today's AI dashboard tip using this data.

Upcoming deadlines:
${JSON.stringify(deadlines || [])}

Recent attendance records:
${JSON.stringify(attendance || [])}

Return JSON:
{
  "title": "short title",
  "tip": "one useful daily tip",
  "priority1": "first priority",
  "priority2": "second priority",
  "priority3": "third priority"
}
`;

    const aiTip = await callGroqJSON(systemPrompt, userPrompt);

    res.json({
      success: true,
      aiTip
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
