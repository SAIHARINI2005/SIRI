import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 3000;
const app = express();
app.use(express.json());

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || 'dummy-key' });

// Fallback logic for when there's no API key or API fails
const generateFallbackAnalysis = (reels: any[], feedback: any = {}) => {
  const isSE = reels.some(r => r?.title?.includes('Java'));
  const isAI = reels.some(r => r?.title?.includes('Claude'));
  const isCyber = reels.some(r => r?.title?.includes('WiFi'));

  if (isAI) {
    return {
      summary: "User is increasingly interested in applied machine learning, shifting away from generic AI hype toward practical implementation.",
      interests: [
        { name: "Artificial Intelligence", category: "Technology", confidence: 0.94, reason: "Repeated engagement with LLMs and AI pipelines." },
        { name: "Machine Learning Engineering", category: "Development", confidence: 0.88, reason: "High watch percent on practical ML tutorials (RAG)." },
        { name: "Data Science", category: "Career", confidence: 0.72, reason: "Interest in Python and data processing flows." }
      ],
      emerging_interest: "AI Automation & Agents",
      why_emerging: "Recent prolonged engagement with RAG pipelines suggests a transition into building autonomous agentic workflows.",
      recommendations: [
        { title: "Building a Multi-Agent AI System", category: "AI/ML", difficulty: "Intermediate", why_recommendation: "Connects your interest in RAG pipelines to autonomous agents." },
        { title: "Fine-tuning open source LLMs", category: "AI/ML", difficulty: "Advanced", why_recommendation: "A logical next step after learning how to build prompt-based pipelines." },
        { title: "Deploying ML Models to Production", category: "MLOps", difficulty: "Intermediate", why_recommendation: "Bridges the gap between learning ML theory and real-world software engineering." }
      ]
    };
  }

  // Default to SE
  return {
    summary: "User demonstrates strong interest in backend software engineering, with a focus on system architecture and developer culture.",
    interests: [
      { name: "Software Engineering", category: "Career", confidence: 0.95, reason: "Consistent interaction with developer lifestyle and career content." },
      { name: "Backend Development", category: "Development", confidence: 0.89, reason: "Engagement with Java and scalable systems." },
      { name: "System Design", category: "Technology", confidence: 0.82, reason: "Saved deep-dive architectural videos." }
    ],
    emerging_interest: "Cloud Infrastructure",
    why_emerging: "Replaying content about how companies like Netflix scale indicates a growing curiosity for cloud-native deployment.",
    recommendations: [
      { title: "How Netflix Handles Millions of Requests", category: "System Design", difficulty: "Intermediate", why_recommendation: "Connects your software engineering and coding interests to real-world backend architecture." },
      { title: "Designing Scalable APIs", category: "System Design", difficulty: "Intermediate", why_recommendation: "Builds on your backend programming foundation." },
      { title: "How Cloud Applications Scale", category: "Cloud", difficulty: "Advanced", why_recommendation: "Introduces the infrastructure required for the systems you are learning about." }
    ]
  };
};

const getPrompt = (reels: any, feedback: any) => `You are the AI reasoning engine for TechScroll AI, an intelligent recommendation agent for students.
The student has interacted with the following short-form Reels/Videos.
Analyze their interactions to infer their broader technology/career interests.
Do NOT just keyword match. Look at engagement signals (high watchPercent, replay, like, save are positive).

REELS DATA:
${JSON.stringify(reels, null, 2)}

USER FEEDBACK ON PAST RECOMMENDATIONS (Preferences):
${JSON.stringify(feedback, null, 2)}
(If the user marked something as 'interested', prioritize related topics in your new recommendations. If 'not_interested', reduce priority of those topics.)

You MUST respond with exactly this JSON structure (no markdown tags, just raw JSON):
{
  "summary": "Brief summary of the user's overall trajectory and focus based on data and feedback.",
  "interests": [
    {
      "name": "Topic Name",
      "category": "Technology | Development | Career | Hardware | etc.",
      "confidence": 0.95, 
      "reason": "Short explanation of why this was inferred"
    },
    ... (provide exactly 3 top interests)
  ],
  "emerging_interest": "A new topic they seem to be gravitating towards.",
  "why_emerging": "Why this is considered emerging.",
  "recommendations": [
    {
      "title": "Specific Video/Reel Title (Searchable on YouTube)",
      "category": "Category Name",
      "difficulty": "Beginner|Intermediate|Advanced",
      "why_recommendation": "Explanation connecting it to their interests and adapting to any feedback."
    },
    ... (provide exactly 3 recommendations)
  ]
}`;

app.post('/api/analyze', async (req, res) => {
  try {
    const { reels, feedback } = req.body;

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'dummy-key') {
      await new Promise(resolve => setTimeout(resolve, 2000));
      return res.json(generateFallbackAnalysis(reels, feedback));
    }

    const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: getPrompt(reels, feedback),
        config: {
            temperature: 0.7,
        }
    });

    const text = response.text || "{}";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const data = JSON.parse(jsonMatch ? jsonMatch[0] : "{}");
    res.json(data);
  } catch (error: any) {
    if (error?.status === 429 || error?.message?.includes('429') || error?.message?.includes('quota')) {
        console.log("Gemini API rate limit reached. Using fallback analysis for demo purposes.");
    } else {
        console.error("AI Error:", error);
    }
    res.json(generateFallbackAnalysis(req.body.reels || [], req.body.feedback));
  }
});

app.post('/api/analyze-link', async (req, res) => {
  try {
    const { url, feedback } = req.body;

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'dummy-key') {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const data = generateFallbackAnalysis([], feedback);
      return res.json({
        analysis: data,
        reels: [{ id: 1, title: "Mock Video", category: "Link", description: `URL: ${url}`, watchPercent: 100, replay: true, like: true, save: false }]
      });
    }

    const prompt = `You are the AI reasoning engine for TechScroll AI, an intelligent recommendation agent.
The user just provided a live video link: ${url}
If possible, use your search capabilities to determine what this video is about. 

USER FEEDBACK ON PAST RECOMMENDATIONS (Preferences):
${JSON.stringify(feedback, null, 2)}
(Adjust priorities based on feedback).

You MUST respond with exactly this JSON structure (no markdown tags, just raw JSON):
{
  "summary": "Brief summary.",
  "interests": [
    { "name": "Topic", "category": "Category", "confidence": 0.95, "reason": "Why" }
  ],
  "emerging_interest": "New topic",
  "why_emerging": "Why emerging",
  "recommendations": [
    { "title": "Video Title", "category": "Category", "difficulty": "Beginner|Intermediate|Advanced", "why_recommendation": "Why recommended" }
  ]
}`;

    const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
            temperature: 0.7,
            tools: [{ googleSearch: {} }]
        }
    });

    const text = response.text || "{}";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const data = JSON.parse(jsonMatch ? jsonMatch[0] : "{}");
    
    res.json({
        analysis: data,
        reels: [{ id: 1, title: data.interests?.[0]?.name || "Custom Video", category: "Custom", description: `Analyzed URL: ${url}`, watchPercent: 100, replay: true, like: true, save: false }]
    });
  } catch (error: any) {
    if (error?.status === 429 || error?.message?.includes('429') || error?.message?.includes('quota')) {
        console.log("Gemini API rate limit reached. Using fallback analysis for demo purposes.");
    } else {
        console.error("AI Error:", error);
    }
    const data = generateFallbackAnalysis([], req.body.feedback);
    res.json({
        analysis: data,
        reels: [{ id: 1, title: "Fallback Video", category: "Error", description: `URL: ${req.body.url}`, watchPercent: 100, replay: false, like: false, save: false }]
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static('dist'));
    app.get('*', (req, res) => {
      res.sendFile('dist/index.html', { root: '.' });
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
