const User = require("../models/User");

// Attach the current user to the request using the server-side session.
// Never trust a user ID supplied by the browser for ownership decisions.
async function requireAuth(req, res, next) {
  try {
    const sessionUser = req.session?.user;

    if (!sessionUser?._id) {
      return res.status(401).json({ message: "Please log in first." });
    }

    const user = await User.findById(sessionUser._id).select("_id name username email role");
    if (!user) {
      return res.status(401).json({ message: "Session is no longer valid. Please log in again." });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Admin access required." });
  }
  next();
}

module.exports = { requireAuth, requireAdmin };
