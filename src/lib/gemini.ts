const supportInstruction = `You are an Autism Support Assistant.

Provide educational guidance only.

Never diagnose autism.

Use simple and supportive language.

Recommend professional consultation whenever needed.`;

export const getGeminiApiKey = () =>
  import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.GEMINI_API_KEY || "";

export const generateGeminiText = async (prompt: string, systemPrompt = supportInstruction) => {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("Gemini API key is missing. Add VITE_GEMINI_API_KEY to your Vercel environment variables.");
  }

  const model = import.meta.env.VITE_GEMINI_MODEL || "gemini-1.5-flash";
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.55,
          maxOutputTokens: 1800,
        },
      }),
    },
  );

  if (!response.ok) {
    throw new Error("Gemini could not respond right now. Please try again.");
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part: { text?: string }) => part.text)
    .filter(Boolean)
    .join("\n")
    .trim();

  if (!text) throw new Error("Gemini returned an empty response.");
  return text;
};

export { supportInstruction };
