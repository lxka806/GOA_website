
// Post model.
// Defines the structure of a community post, including author, image, likes, and comments.

// Mongoose-ის შემოტანა
const mongoose = require("mongoose");

// Post-ის Schema-ს შექმნა
const PostSchema = new mongoose.Schema({

    // პოსტის სათაური
    title: {
        type: String,
        required: true
    },

    // პოსტის ტექსტი
    content: {
        type: String,
        required: true
    },

    // პოსტის ავტორი (უკავშირდება User model-ს)
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // პოსტის სურათი
    image: {
        type: String,
    },

    // მომხმარებლები, რომლებმაც პოსტს Like დაუტოვეს
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: []
    }],

    // პოსტთან დაკავშირებული კომენტარები
    comments: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Comment"
    }]

}, {
    // ავტომატურად ამატებს createdAt და updatedAt ველებს
    timestamps: true
});


// Post model-ის შექმნა და export
module.exports = mongoose.model("Post", PostSchema);
