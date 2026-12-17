// Mongoose-ის შემოტანა
const mongoose = require("mongoose");

// User-ის Schema-ს შექმნა
const userSchema = new mongoose.Schema(
    {
        // მომხმარებლის სრული სახელი
        fullName: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 50,
        },

        // მომხმარებლის username
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            minlength: 2,
            maxlength: 30,
        },

        // მომხმარებლის email
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        // მომხმარებლის პაროლი
        password: {
            type: String,
            required: true,
            minlength: 8,
        },

        // მომხმარებლის პროფილის ფოტო
        avatar: {
            type: String,
            default: "",
        },

        // მომხმარებლის მოკლე აღწერა
        bio: {
            type: String,
            maxlength: 300,
            default: "",
        },

        // მომხმარებლის ქვეყანა
        country: {
            type: String,
            default: "",
        },

        // GitHub-ის პროფილის ბმული
        github: {
            type: String,
            default: "",
        },

        // მომხმარებლის Portfolio-ს ბმული
        portfolio: {
            type: String,
            default: "",
        },

        // მომხმარებლის როლი
        role: {
            type: String,
            enum: ["student", "admin"],
            default: "student",
        },
    },

    {
        // ავტომატურად ამატებს createdAt და updatedAt ველებს
        timestamps: true,
    }
);


// User model-ის შექმნა და export
module.exports = mongoose.model("User", userSchema);
