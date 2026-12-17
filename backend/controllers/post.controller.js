// Post controller.
// Manages post creation, reading, deletion, likes, and comments for the community feed.
const mongoose = require("mongoose"); // Mongoose-ის შემოტანა MongoDB-სთან სამუშაოד
const Post = require("../models/Post"); // Post model-ის შემოტანა
const Comment = require("../models/Comment"); // Comment model-ის შემოტანა
const Project = require("../models/Project"); // Project model-ის შემოტანა


// ახალი პოსტის შექმნა
const createPost = async (req, res) => {
    try {

        // request body-დან title და content-ის მიღება
        const { title, content } = req.body;

        // ვამოწმებთ აუცილებელი ველები შევსებულია თუ არა
        if (!title || !content) {
            return res.status(400).json({
                message: "Title and content are required."
            });
        }

        // ახალი Post-ის შექმნა MongoDB-ში
        const post = await Post.create({
            title, // პოსტის სათაური
            content, // პოსტის ტექსტი
            // თუ image ატვირთულია, ვინახავთ მის URL-ს
            // თუ image არ არის, ცარიელი string იქნება
            image: req.file ? req.file.path : "",
            // პოსტის ავტორი არის ავტორიზებული მომხმარებელი
            author: req.user._id
        });

        // წარმატებული შექმნის შემდეგ response
        res.status(201).json({
            message: "Post created successfully.",
            post
        });
    } catch (error) {
        // თუ შეცდომა მოხდა
        res.status(500).json({
            message: error.message
        });

    }
};


// ყველა პოსტის წამოღება
const getPosts = async (req, res) => {

    try {

        const posts = await Post.find()

            // author-ის ObjectId-ის ნაცვლად User-ის მონაცემების მიღება
            // მხოლოდ username, fullName და role წამოვიღოთ
            .populate(
                "author",
                "username fullName role"
            )

            // comments-ის წამოღება
            // თითოეული comment-ის author-იც დავაპოპულიროთ
            .populate({
                path: "comments",

                populate: {
                    path: "author",
                    select: "username fullName"
                }
            })

            // ახალი პოსტები პირველ ადგილზე
            .sort({ createdAt: -1 });


        // პოსტების frontend-ში გაგზავნა
        res.json(posts);


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// კონკრეტული პოსტის წამოღება ID-ის მიხედვით
const getPostById = async (req, res) => {

    try {

        // URL-დან პოსტის ID-ის მიღება
        // მაგალითად: /api/posts/123
        // req.params.id = "123"
        const post = await Post.findById(req.params.id)

            // პოსტის ავტორის მონაცემების წამოღება
            .populate(
                "author",
                "username fullName role"
            )

            // პოსტის კომენტარების წამოღება
            // და თითოეული კომენტარის ავტორის მონაცემების წამოღება
            .populate({
                path: "comments",

                populate: {
                    path: "author",
                    select: "username fullName"
                }
            });


        // თუ ასეთი პოსტი არ არსებობს
        if (!post) {

            return res.status(404).json({
                message: "Post not found."
            });

        }


        // პოსტის დაბრუნება
        res.json(post);


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// პოსტის წაშლა
const deletePost = async (req, res) => {
    try {

        // ID-ის მიხედვით პოსტის მოძებნა
        const post = await Post.findById(req.params.id);


        // თუ პოსტი არ არსებობს
        if (!post) {

            return res.status(404).json({
                message: "Post not found."
            });

        }


        // პოსტის წაშლა MongoDB-დან
        await Post.findByIdAndDelete(req.params.id);


        // წარმატებული response
        res.json({
            message: "Post deleted."
        });


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// პოსტზე კომენტარის დამატება
const addComment = async (req, res) => {

    try {

        // request body-დან კომენტარის ტექსტის მიღება
        const { content } = req.body;


        // ვამოწმებთ კომენტარი ცარიელი ხომ არ არის
        if (!content) {

            return res.status(400).json({
                message: "Comment content is required."
            });

        }


        // პოსტის მოძებნა ID-ის მიხედვით
        const post = await Post.findById(req.params.id);


        // თუ პოსტი არ არსებობს
        if (!post) {

            return res.status(404).json({
                message: "Post not found."
            });

        }


        // ახალი Comment-ის შექმნა
        const comment = await Comment.create({

            content, // კომენტარის ტექსტი

            // კომენტარის ავტორი
            author: req.user && (req.user.id || req.user._id),

            // რომელ Post-ს ეკუთვნის კომენტარი
            post: post._id,

            // ვუთითებთ, რომ ეს კომენტარი Post-ზეა
            onModel: "Post",

        });


        // ახალი კომენტარის ID-ის დამატება Post-ის comments array-ში
        post.comments.push(comment._id);

        // Post-ის შენახვა
        await post.save();


        // Comment-ში author-ის მონაცემების დამატება
        const populated = await comment.populate(
            "author",
            "username fullName"
        );


        // ახალი კომენტარის დაბრუნება
        res.status(201).json(populated);


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// პოსტის დალაიქება ან უკვე არსებული ლაიქის მოხსნა
const likePost = async (req, res) => {

    try {

        // პოსტის მოძებნა ID-ის მიხედვით
        const post = await Post.findById(req.params.id);


        // თუ პოსტი არ არსებობს
        if (!post) {

            return res.status(404).json({
                message: "Post not found."
            });

        }


        // ავტორიზებული მომხმარებლის ID-ის მიღება
        const userId = req.user && (req.user.id || req.user._id);


        // თუ user ID არ გვაქვს
        if (!userId) {

            return res.status(401).json({
                message: "Authentication required."
            });

        }


        // ვამოწმებთ likes array ნამდვილად array არის თუ არა
        if (!Array.isArray(post.likes)) {

            post.likes = [];

        } else {

            // არასწორი ID-ების მოშორება
            post.likes = post.likes.filter(
                (id) => mongoose.Types.ObjectId.isValid(id)
            );

        } 


        // ვამოწმებთ მომხმარებელს უკვე აქვს თუ არა ლაიქი
        const alreadyLiked = post.likes.some( // some არის თუ არა 
        // array - ში მინიმუმ ერთი ელემენტი რომეწლიუც ამ პირობას აკმაყოფილებს
            (id) => id.toString() === userId.toString()
        );


        // თუ უკვე დალაიქებული აქვს → ლაიქი მოვხსნათ
        if (alreadyLiked) {

            post.likes = post.likes.filter(
                (id) => id.toString() !== userId.toString()
            );

        } else {

            // თუ ლაიქი არ აქვს → დავამატოთ
            post.likes.push(userId);

        }


        // ცვლილებების შენახვა MongoDB-ში
        await post.save();


        // frontend-ში დავაბრუნოთ ლაიქების რაოდენობა
        // და liked: true/false
        res.json({
            likes: post.likes.length,
            liked: !alreadyLiked
        });


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// კომენტარის წაშლა
const deleteComment = async (req, res) => {

    try {

        // URL-დან postId და commentId-ის მიღება
        const { postId, commentId } = req.params;


        // კომენტარის მოძებნა
        const comment = await Comment.findById(commentId);


        // თუ კომენტარი არ არსებობს
        if (!comment) {

            return res.status(404).json({
                message: "Comment not found."
            });

        }


        // ავტორიზებული მომხმარებლის ID
        const userId = req.user && (req.user.id || req.user._id);


        // თუ მომხმარებელი ავტორიზებული არ არის
        if (!userId) {

            return res.status(401).json({
                message: "Authentication required."
            });

        }


        // ვამოწმებთ კომენტარის ავტორი არის თუ არა ეს მომხმარებელი
        const isAuthor =
            comment.author &&
            comment.author.toString() === userId.toString();


        // ვამოწმებთ Admin არის თუ არა
        const isAdmin =
            req.user &&
            req.user.role === "admin";


        // თუ არც ავტორია და არც Admin
        // კომენტარის წაშლის უფლება არ აქვს
        if (!isAuthor && !isAdmin) {

            return res.status(403).json({
                message: "Not authorized to delete this comment."
            });

        }


        // ==================== REMOVE COMMENT FROM POST ====================

        // თუ კომენტარი Post-ს ეკუთვნის
        if (comment.onModel === "Post") {

            // Post-ის მოძებნა
            const post = await Post.findById(postId);


            if (post) {

                // comments array-დან ამ კომენტარის ID-ის ამოღება
                post.comments = post.comments.filter(
                    (id) => id.toString() !== commentId.toString()
                );


                // Post-ის შენახვა
                await post.save();

            }

        }


        // ==================== REMOVE COMMENT FROM PROJECT ====================

        // თუ კომენტარი Project-ს ეკუთვნის
        else if (comment.onModel === "Project") {

            // Project-ის მოძებნა
            const project = await Project.findById(postId);


            if (project) {

                // comments array-დან კომენტარის ID-ის ამოღება
                project.comments = project.comments.filter(
                    (id) => id.toString() !== commentId.toString()
                );


                // Project-ის შენახვა
                await project.save();

            }

        }


        // Comment-ის წაშლა Comment collection-იდან
        await Comment.findByIdAndDelete(commentId);


        // წარმატებული response
        res.json({
            message: "Comment deleted."
        });


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};

// ყველა controller-ის export
module.exports = {
    createPost,
    getPosts,
    getPostById,
    deletePost,
    addComment,
    likePost,
    deleteComment
};