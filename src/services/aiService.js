import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export const generateContentFromAI = async ({
  topic,
  platform,
  niche,
  promptType,
}) => {
  const prompt = `
You are an expert content creator.

Generate content for:
Topic: ${topic}
Platform: ${platform}
Niche: ${niche}
Style: ${promptType}

Return ONLY valid JSON in this format:
{
  "hook": "",
  "script": "",
  "title": "",
  "description": "",
  "hashtags": []
}
`;

  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: "You are a professional content strategist." },
      { role: "user", content: prompt },
    ],
    temperature: 0.7,
  });

  return response.choices[0].message.content;
};
