// Express-ის შემოტანა
const express = require("express");
const router = express.Router();

// Controller-ებიდან ფუნქციების შემოტანა
const {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
    likeProject,
    addCommentToProject,
} = require("../controllers/project.controller");

const { deleteComment } = require("../controllers/post.controller");

// Middleware-ების შემოტანა
const protect = require("../middleware/protect");
const upload = require("../middleware/upload");

// ყველა პროექტის წამოღება
router.get("/", getProjects);

// კონკრეტული პროექტის წამოღება ID-ის მიხედვით
router.get("/:id", getProjectById);

// ახალი პროექტის შექმნა
router.post("/", protect, upload.single("image"), createProject);

// პროექტის განახლება
router.put("/:id", protect, upload.single("image"), updateProject);

// პროექტის წაშლა
router.delete("/:id", protect, deleteProject);

// პროექტისთვის Like-ის დამატება
router.post("/:id/like", protect, likeProject);

// პროექტზე კომენტარის დამატება
router.post("/:id/comments", protect, addCommentToProject);

// კომენტარის წაშლა
router.delete("/:postId/comments/:commentId", protect, deleteComment);

// Router-ის export
module.exports = router;


