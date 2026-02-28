import Groq from "groq-sdk";
import { generateThumbnailImage } from "../../services/thumbnailService.js";
import Project from "../../models/Project.js";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export const generateThumbnail = async (req, res) => {
  try {
    const {
      projectId,
      createNew,
      title,
      mood,
      colorPreference,
      userDescription,
    } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    // ======================================
    // STEP 1 — Prompt Engineering (Groq)
    // ======================================

    const promptEngineeringInput = `
You are an expert YouTube thumbnail prompt engineer.

Convert the following structured inputs into a highly detailed SDXL image generation prompt.

Title: ${title}
Mood: ${mood || "Dramatic"}
Color Preference: ${colorPreference || "High contrast"}
Additional Description: ${userDescription || "None"}

Requirements:
- Big bold typography
- Cinematic lighting
- High contrast
- Professional YouTube style
- Visually engaging
- 16:9 aspect ratio
- Ultra detailed

Return ONLY the final image generation prompt.
No markdown.
No explanation.
`;

    const groqResponse = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: "You are a professional AI prompt engineer.",
        },
        { role: "user", content: promptEngineeringInput },
      ],
      temperature: 0.7,
    });

    const enhancedPrompt = groqResponse.choices[0].message.content.trim();

    // ======================================
    // STEP 2 — Generate Image (Replicate)
    // ======================================

    const imageUrl = await generateThumbnailImage(enhancedPrompt);

    // ======================================
    // STEP 3 — Project Handling Logic
    // ======================================

    let targetProject = null;

    // Case 1 — Update existing project
    if (projectId) {
      targetProject = await Project.findOne({
        _id: projectId,
        user: req.user._id,
      });

      if (!targetProject) {
        return res.status(404).json({ message: "Project not found" });
      }
    }

    // Case 2 — Create new project
    else if (createNew === true) {
      targetProject = await Project.create({
        user: req.user._id,
        status: "draft",
      });
    }

    // If we have a project → save thumbnail
    if (targetProject) {
      targetProject.thumbnailUrl = imageUrl;
      targetProject.title = title;
      targetProject.status = "in-progress";

      await targetProject.save();

      return res.json(targetProject);
    }

    // Case 3 — Just return thumbnail (no saving)
    return res.json({
      thumbnailUrl: imageUrl,
      promptUsed: enhancedPrompt,
    });
  } catch (error) {
    console.error("Thumbnail Error:", error);
    res.status(500).json({ message: "Thumbnail generation failed" });
  }
};
