const { generateBio } = require("../services/geminiService");

// POST /api/ai/bio (Admin: drafts the presentation text of a doctor)
const draftBio = async (req, res) => {
  const { name, specialty } = req.body;

  if (!name || !specialty) {
    return res.status(400).json({ message: "Name and specialty are required" });
  }

  try {
    const bio = await generateBio(name, specialty);
    res.status(200).json({ bio });
  } catch (err) {
    console.error("Gemini error:", err.message);
    // 502: our server works, but the external service failed
    res.status(502).json({ message: "Gemini generation failed" });
  }
};

module.exports = { draftBio };
