const express = require("express"); 
const router = express.Router(); // Router-ის შექმნა
const protect = require("../middleware/protect"); // ამოწმებს მომხმარებელი ავტორიზებულია თუ არა
const adminOnly = require("../middleware/admin"); // ამოწმებს მომხმარებელი Admin არის თუ არა
const upload = require("../middleware/upload"); // ფაილის/image-ის ატვირთვის middleware


// Controller-ებიდან საჭირო ფუნქციების შემოტანა
const {
    createPost,
    getPosts, 
    getPostById,
    deletePost,
    addComment,
    likePost, 
    deleteComment,
} = require("../controllers/post.controller");


router.get("/", getPosts);
router.get("/:id", getPostById);
router.post("/", protect, upload.single("image"), adminOnly, createPost );
router.delete("/:id", protect, adminOnly, deletePost);
router.put("/:id", protect, adminOnly, upload.single("image"), createPost );
router.post("/:id/comments", protect, addComment);

router.post("/:id/like", protect, likePost);
router.delete("/:postId/comments/:commentId", protect, deleteComment );

router.put("/:id/like", protect, likePost);


module.exports = router;