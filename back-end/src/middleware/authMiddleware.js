const jwt = require("jsonwebtoken");

module.exports = async (req, res, next) => {
  // 1. Get the Authorization header
  const header = req.headers.authorization;

  // 2. Check if token exists and starts with "Bearer "
  if (!header || !header.startsWith("Bearer ")) {
    console.log("Auth Middleware: No token provided");
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    // 3. Extract the token string
    const token = header.split(" ")[1];

    // 4. Verify the token using JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 5. Set req.user from decoded JWT payload
    req.user = { id: decoded.id, email: decoded.email, role: decoded.role };

    console.log("Auth Middleware: Success. User ID:", req.user.id);
    next();
  } catch (err) {
    console.error("Auth Middleware Error:", err.message);
    res.status(401).json({ message: "Invalid token" });
  }
};