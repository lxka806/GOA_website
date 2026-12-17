// Admin authorization guard.
// This middleware allows access only to users whose role is "admin".
const adminOnly = (req, res, next) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Access denied. Admins only."
            });
        }

        next();

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = adminOnly;