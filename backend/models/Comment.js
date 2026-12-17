
// Comment model.
// Reusable comment records for both posts and projects through a polymorphic relationship.

// Mongoose-ის შემოტანა
const mongoose = require("mongoose");

// Comment-ის Schema-ს შექმნა
const commentSchema = new mongoose.Schema({

    // კომენტარის ტექსტი
    content: {
        type: String,
        required: true
    },

    // კომენტარის ავტორი (უკავშირდება User model-ს)
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Post ან Project, რომელსაც კომენტარი ეკუთვნის
    post: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: "onModel"
    },

    // განსაზღვრავს, რომელ Model-ს ეკუთვნის კომენტარი
    onModel: {
        type: String,
        required: true,
        enum: ["Post", "Project"],
        default: "Post"
    }

}, {
    // ავტომატურად ამატებს createdAt და updatedAt ველებს
    timestamps: true
});


// Comment model-ის შექმნა და export
module.exports = mongoose.model("Comment", commentSchema);
