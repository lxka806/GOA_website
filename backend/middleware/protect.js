// JWT-ის შემოტანა
const jwt = require("jsonwebtoken");

// User model-ის შემოტანა
const User = require("../models/User");


// მომხმარებლის ავტორიზაციის შემოწმება
const protect = async (req, res, next) => {
    try {
        // Cookie-ებიდან JWT token-ის მიღება
        const token = req.cookies.token;

        // თუ token არ არსებობს, მომხმარებელი ავტორიზებული არ არის
        if (!token) {
            return res.status(401).json({
                message: "Not authenticated"
            });
        }

        // Token-ის გადამოწმება და მომხმარებლის ID-ის მიღება
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // მონაცემთა ბაზაში მომხმარებლის მოძებნა
        const user = await User.findById(decoded.id);

        // თუ მომხმარებელი ვერ მოიძებნა
        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        // მომხმარებლის მონაცემების req ობიექტზე შენახვა
        req.user = user;

        // შემდეგ middleware-ზე ან Controller-ზე გადასვლა
        next();

    } catch (error) {

        // თუ Token არასწორია ან ვადაგასულია
        res.status(401).json({
            message: "Invalid token"
        });

    }
};


// Middleware-ის export
module.exports = protect;
