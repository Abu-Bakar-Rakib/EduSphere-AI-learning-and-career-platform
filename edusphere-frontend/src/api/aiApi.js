const API_URL = "http://localhost:8080/api/ai";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

export const sendAiMessage = async (message) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const res = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      message: message,
      userId: user.id || user.sId || user.tId || user.adId || null,
    }),
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(errorBody || "AI request failed");
  }

  return await res.json();
};

export const getOllamaStatus = async () => {
  try {
    const res = await fetch(`${API_URL}/ollama-status`, {
      method: "GET",
      headers: getHeaders(),
    });
    if (!res.ok) return { available: false };
    return await res.json();
  } catch {
    return { available: false };
  }
};

export const getLectureCopilot = async ({ courseId, lectureId, action = "SUMMARY", query = "" }) => {
  const res = await fetch(`${API_URL}/lecture-copilot`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ courseId, lectureId, action, query }),
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(errorBody || "AI Co-pilot request failed");
  }

  return await res.json();
};

export const generateCurriculum = async ({ topic, level, targetAudience }) => {
  const res = await fetch(`${API_URL}/generate-curriculum`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ topic, level, targetAudience }),
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(errorBody || "AI curriculum generation failed");
  }

  return await res.json();
};

export const generateQuiz = async ({ courseId, topic, numQuestions = 5 }) => {
  const res = await fetch(`${API_URL}/generate-quiz`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ courseId, topic, numQuestions }),
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(errorBody || "AI quiz generation failed");
  }

  return await res.json();
};

export const getSkillGapAnalysis = async ({ targetRole = "Full-Stack Engineer" } = {}) => {
  const res = await fetch(`${API_URL}/skill-gap-analysis`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ targetRole }),
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(errorBody || "AI skill gap analysis failed");
  }

  return await res.json();
};
