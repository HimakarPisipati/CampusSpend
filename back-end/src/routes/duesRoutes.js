const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");

const {
    getDues,
    addDue,
    updateDue,
    deleteDue,
} = require("../controllers/duesController");

router.get("/", auth, getDues);
router.post("/", auth, addDue);
router.put("/:id", auth, updateDue);
router.delete("/:id", auth, deleteDue);

module.exports = router;
