const express = require("express"); // Express-ის შემოტანა
const router = express.Router(); // ახალი Router-ის შექმნა


// Controller-ებიდან საჭირო ფუნქციების შემოტანა
const {
    getUsers,
} = require("../controllers/admin.controller");


const protect = require("../middleware/protect"); // ამოწმებს არის თუ არა მომხმარებელი ავტორიზებული
const adminOnly = require("../middleware/admin"); // ამოწმებს არის თუ არა მომხმარებელი Admin


router.get( // GET request — მომხმარებლების წამოსაღებად
    "/users",
    protect, // ჯერ ამოწმებს მომხმარებლის authentication-ს
    adminOnly, // შემდეგ ამოწმებს მომხმარებელი Admin არის თუ არა
    getUsers 
);


module.exports = router; // ამ router-ის export, რათა სხვა ფაილში გამოვიყენოთ