
// User routes.
// Handles authentication, profile retrieval, profile updates, and user-owned project access.

// Express-ის შემოტანა
const express = require("express");

// ახალი Router-ის შექმნა
const routes = express.Router();

// Middleware-ების შემოტანა
const protect = require("../middleware/protect");
const upload = require("../middleware/upload");


// User controller-იდან საჭირო ფუნქციების შემოტანა
const {
    register,
    login,
    logout,
    updateAvatar,
    profile,
    updateProfile
} = require("../controllers/user.controller");


// Project controller-იდან მომხმარებლის პროექტების წამოღება
const {
    getUserProjects
} = require("../controllers/project.controller");


// ==================== AUTH ROUTES ====================

// ახალი მომხმარებლის რეგისტრაცია
routes.post("/register", register);

// მომხმარებლის login
routes.post("/login", login);

// მომხმარებლის logout
routes.post("/logout", logout);


// ==================== PROFILE ROUTES ====================

// მომხმარებლის avatar-ის დამატება/განახლება
routes.post("/avatar", protect, upload.single("avatar"), updateAvatar);

// avatar-ის განახლება PUT request-ით
routes.put("/avatar", protect, upload.single("avatar"), updateAvatar);

// მომხმარებლის პროექტების წამოღება
routes.get("/projects", protect, getUserProjects);

// მომხმარებლის profile-ის მიღება
routes.get("/profile", protect, profile);

// მომხმარებლის profile-ის განახლება
routes.put("/profile", protect, updateProfile);


// Router-ის export
module.exports = routes;
