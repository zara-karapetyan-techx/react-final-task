import { makeId } from "../utils/id";

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

function buildPrompt({
  topic,
  language,
  difficulty,
  numQuestions,
  requirements = "",
}) {
  return `
Return ONLY JSON (no backticks, no markdown, no commentary) for a multiple-choice quiz.

Topic: ${topic}
Language: ${language}
Difficulty: ${difficulty}
Number of questions: ${numQuestions}
Extra requirements: ${requirements || "none"}

Rules:
- EXACTLY 4 options per question.
- "correctIndex" is an integer 0..3.
- Provide a concise "explanation" (1–2 sentences) for why the correct option is right.
- Keep questions clear, unambiguous, and at the specified difficulty.
- Do not include any text outside the JSON object.

Return JSON that matches EXACTLY this schema:
{
  "title": "string",
  "subtitle": "string",
  "topic": "string",
  "language": "string",
  "difficulty": "Easy|Medium|Hard",
  "questions": [
    {
      "id": "q1",
      "text": "string",
      "options": ["A","B","C","D"],
      "correctIndex": 0,
      "explanation": "string"
    }
  ]
}
`;
}

function normalizeToAppShape(json, config) {
  const difficulty = (config.difficulty || json.difficulty || "Medium").trim();
  const language = (config.language || json.language || "English").trim();
  const topic = (config.topic || json.topic || "Assessment").trim();

  const title = json.title || `${topic} Assessment`;
  const subtitle =
    json.subtitle ||
    `A ${difficulty.toLowerCase()} level quiz covering ${topic} concepts in ${language}.`;

  let questions = Array.isArray(json.questions) ? json.questions : [];
  const n = Number(config.numQuestions) || questions.length || 5;
  if (questions.length > n) questions = questions.slice(0, n);

  const normalized = questions.map((q, i) => {
    const baseOpts = Array.isArray(q.options) ? q.options.slice(0, 4) : [];
    const opts =
      baseOpts.length === 4
        ? baseOpts
        : [...baseOpts, "Option A", "Option B", "Option C", "Option D"].slice(
            0,
            4
          );
    const correctIndex =
      typeof q.correctIndex === "number" &&
      q.correctIndex >= 0 &&
      q.correctIndex < opts.length
        ? q.correctIndex
        : 0;

    return {
      id: q.id || `q${i + 1}`,
      text: q.text || `Question ${i + 1}`,
      options: opts,
      correct: correctIndex,
      explanation: (q.explanation || "").toString(),
    };
  });

  while (normalized.length < n) {
    const i = normalized.length;
    normalized.push({
      id: `q${i + 1}`,
      text: `Question ${i + 1}`,
      options: ["A", "B", "C", "D"],
      correct: 0,
      explanation: "",
    });
  }

  return {
    id: makeId(),
    createdAt: new Date().toISOString(),
    title,
    subtitle,
    topic,
    difficulty,
    language,
    questions: normalized,
  };
}

export async function generateQuizWithFetch(config) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) throw new Error("Missing VITE_GEMINI_API_KEY");

  const body = { contents: [{ parts: [{ text: buildPrompt(config) }] }] };

  const res = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-goog-api-key": apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini error ${res.status}: ${errText || res.statusText}`);
  }

  const data = await res.json();
  const text =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ??
    data?.candidates?.[0]?.content?.parts?.[0]?.inline_data?.data ??
    "";

  let json;
  try {
    json = JSON.parse(text);
  } catch {
    const s = text.indexOf("{");
    const e = text.lastIndexOf("}");
    if (s >= 0 && e > s) json = JSON.parse(text.slice(s, e + 1));
    else throw new Error("Failed to parse Gemini JSON.");
  }

  const quiz = normalizeToAppShape(json, config);
  if (!quiz.questions?.length) throw new Error("No questions returned.");
  return quiz;
}
