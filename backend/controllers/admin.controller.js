// Admin controller.
// Handles administrative actions such as viewing all registered users and deleting accounts.
const User = require("../models/User"); // User model-ის შემოტანა, რათა MongoDB-ში User-ებთან ვიმუშაოთ

// ყველა მომხმარებლის წამოღება
const getUsers = async (req, res) => {

    try {

        // MongoDB-დან ყველა User-ის წამოღება
        // .select("-password") ნიშნავს, რომ password response-ში არ დაბრუნდება
        const users = await User.find()
            .select("-password");


        // მომხმარებლების გაგზავნა frontend-ში
        res.json(users);


    } catch (error) {

        // თუ შეცდომა მოხდა, დავაბრუნოთ 500 სტატუსი
        res.status(500).json({
            message: error.message
        });

    }
};


// ორივე controller-ის export
// რათა admin.routes.js-ში მათი გამოყენება შევძლოთ
module.exports = {
    getUsers,
};