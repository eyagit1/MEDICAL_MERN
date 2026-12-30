const express = require("express");
const router = express.Router();
const aiController = require("../controllers/aiController");
const { protect, adminOnly } = require("../middlewares/authMiddleware");

router.post("/bio", protect, adminOnly, aiController.draftBio);

module.exports = router;
