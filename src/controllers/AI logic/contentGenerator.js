import Project from "../../models/Project.js";
import { generateContentFromAI } from "../../services/aiService.js";

export const generateContent = async (req, res) => {
  try {
    const { projectId, createNew, topic, platform, niche, promptType } =
      req.body;

    if (!topic || !platform || !niche || !promptType) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // 🔥 Generate from AI
    const aiResponse = await generateContentFromAI({
      topic,
      platform,
      niche,
      promptType,
    });

    // Clean markdown wrapping
    const cleaned = aiResponse
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const parsed = JSON.parse(cleaned);

    let targetProject = null;

    // 🟢 CASE 1 — Update existing project
    if (projectId) {
      targetProject = await Project.findOne({
        _id: projectId,
        user: req.user._id,
      });

      if (!targetProject) {
        return res.status(404).json({ message: "Project not found" });
      }
    }

    // 🟢 CASE 2 — Create new project automatically
    else if (createNew === true) {
      targetProject = await Project.create({
        user: req.user._id,
        status: "draft",
      });
    }

    // 🟢 If we have a project → update it
    if (targetProject) {
      targetProject.topic = topic;
      targetProject.platform = platform;
      targetProject.niche = niche;
      targetProject.title = parsed.title;
      targetProject.description = parsed.description;
      targetProject.script = parsed.script;
      targetProject.hashtags = parsed.hashtags;
      targetProject.status = "in-progress";

      await targetProject.save();

      return res.json(targetProject);
    }

    // 🟢 CASE 3 — Just return AI output (no save)
    return res.json(parsed);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "AI generation failed" });
  }
};
