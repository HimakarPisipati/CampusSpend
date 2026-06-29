const router = require("express").Router();
const auth = require("../middleware/authMiddleware");

const {
    addSalary,
    getSalaries,
    updateSalary,
    deleteSalary,
} = require("../controllers/salaryController");

// All routes are protected
router.get("/", auth, getSalaries);
router.post("/", auth, addSalary);
router.put("/:id", auth, updateSalary);
router.delete("/:id", auth, deleteSalary);

module.exports = router;
