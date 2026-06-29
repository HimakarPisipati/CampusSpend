const db = require("../config/db");

// @desc    Get all reviews
// @route   GET /api/reviews
exports.getReviews = async (req, res) => {
    try {
        const { rows } = await db.query(`
            SELECT r.*, u.name as user_name, u.user_mode 
            FROM reviews r
            JOIN users u ON r.user_id = u.id
            ORDER BY r.created_at DESC
            LIMIT 20
        `);
        res.status(200).json(rows);
    } catch (err) {
        console.error("Get Reviews Error:", err);
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Get my reviews
// @route   GET /api/reviews/me
exports.getMyReviews = async (req, res) => {
    try {
        const userId = req.user.id;
        const { rows } = await db.query(`
            SELECT r.*, u.name as user_name, u.user_mode 
            FROM reviews r
            JOIN users u ON r.user_id = u.id
            WHERE r.user_id = $1
            ORDER BY r.created_at DESC
        `, [userId]);
        res.status(200).json(rows);
    } catch (err) {
        console.error("Get My Reviews Error:", err);
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Add a review
// @route   POST /api/reviews
exports.addReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const userId = req.user.id;

        if (!rating || !comment) {
            return res.status(400).json({ message: "Please provide rating and comment" });
        }

        const { rows } = await db.query(
            "INSERT INTO reviews (user_id, rating, comment) VALUES ($1, $2, $3) RETURNING *",
            [userId, rating, comment]
        );

        // Fetch user info for the response
        const { rows: userInfo } = await db.query("SELECT name as user_name, user_mode FROM users WHERE id = $1", [userId]);
        
        const review = {
            ...rows[0],
            user_name: userInfo[0].user_name,
            user_mode: userInfo[0].user_mode
        };

        res.status(201).json(review);
    } catch (err) {
        console.error("Add Review Error:", err);
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Update a review
// @route   PUT /api/reviews/:id
exports.updateReview = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, comment } = req.body;
        const userId = req.user.id;

        const { rows: existing } = await db.query("SELECT * FROM reviews WHERE id = $1 AND user_id = $2", [id, userId]);
        if (existing.length === 0) {
            return res.status(404).json({ message: "Review not found or unauthorized" });
        }

        const { rows } = await db.query(
            "UPDATE reviews SET rating = $1, comment = $2 WHERE id = $3 RETURNING *",
            [rating || existing[0].rating, comment || existing[0].comment, id]
        );

        res.status(200).json(rows[0]);
    } catch (err) {
        console.error("Update Review Error:", err);
        res.status(500).json({ message: "Server Error" });
    }
};

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
exports.deleteReview = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const { rowCount } = await db.query("DELETE FROM reviews WHERE id = $1 AND user_id = $2", [id, userId]);
        
        if (rowCount === 0) {
            return res.status(404).json({ message: "Review not found or unauthorized" });
        }

        res.status(200).json({ message: "Review deleted successfully" });
    } catch (err) {
        console.error("Delete Review Error:", err);
        res.status(500).json({ message: "Server Error" });
    }
};
