const express = require("express");
const { addReview, getReviews, updateReview, deleteReview, getMyReviews } = require("../controllers/reviewController");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getReviews);
router.get("/me", protect, getMyReviews);
router.post("/", protect, addReview);

router.put("/:id", protect, updateReview);
router.delete("/:id", protect, deleteReview);

module.exports = router;

