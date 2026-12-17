
// Project model.
// Stores project metadata such as title, description, links, stack, author, and approval state.

// Mongoose-ის შემოტანა
const mongoose = require("mongoose");

// Project-ის Schema-ს შექმნა
const ProjectSchema = new mongoose.Schema({

    // პროექტის სათაური
    title: {
        type: String,
        required: true
    },

    // პროექტის აღწერა
    description: {
        type: String
    },

    // პროექტის სურათი
    image: {
        type: String
    },

    // GitHub-ის ბმული
    github: {
        type: String
    },

    // პროექტის Live Demo-ს ბმული
    liveDemo: {
        type: String
    },

    // პროექტში გამოყენებული ტექნოლოგიები
    technologies: [{
        type: String
    }],

    // პროექტის ავტორი (უკავშირდება User model-ს)
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // მომხმარებლები, რომლებმაც პროექტს Like დაუტოვეს
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: []
    }],

    // პროექტთან დაკავშირებული კომენტარები
    comments: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Comment"
    }],


}, {
    // ავტომატურად ამატებს createdAt და updatedAt ველებს
    timestamps: true
});


// Project model-ის შექმნა და export
module.exports = mongoose.model("Project", ProjectSchema);
