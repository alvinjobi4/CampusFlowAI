const axios = require("axios");

function extractJSON(text) {
  try {
    return JSON.parse(text);
  } catch (err) {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new Error("Groq did not return valid JSON");
    }
    return JSON.parse(match[0]);
  }
}

async function callGroqJSON(systemPrompt, userPrompt) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("Missing GROQ_API_KEY in .env");
  }

  try {
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: userPrompt
          }
        ],
        temperature: 0.3,
        max_completion_tokens: 900,
        response_format: {
          type: "json_object"
        }
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const content = response.data.choices[0].message.content;
    return extractJSON(content);
  } catch (error) {
    console.error("Groq API error:", error.response?.data || error.message);
    throw new Error("AI insight generation failed");
  }
}

module.exports = {
  callGroqJSON
};
