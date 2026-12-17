
const mongoose = require("mongoose"); // Mongoose-ის შემოტანა MongoDB-სთან სამუშაოდ
const Project = require("../models/Project"); // Project model-ის შემოტანა
const Comment = require("../models/Comment"); // Comment model-ის შემოტანა


// ახალი პროექტის შექმნა
const createProject = async (req, res) => {
    try {
        // frontend-იდან გამოგზავნილი მონაცემების მიღება
        const {
            title,
            description,
            github,
            liveDemo,
            technologies
        } = req.body;

        // title აუცილებელია
        if (!title) {
            return res.status(400).json({
                message: "Title is required."
            });
        }


        // ახალი პროექტის შექმნა MongoDB-ში
        const project = await Project.create({
            title, // პროექტის სათაური
            description, // პროექტის აღწერა
            // თუ image ატვირთულია, ვინახავთ მის URL-ს
            // თუ image არ არის, ცარიელი string იქნება
            image: req.file ? req.file.path : "",
            github, // GitHub-ის ლინკი
            liveDemo, // Live Demo-ს ლინკი


            // technologies-ს ვაქცევთ array-ად
            technologies: technologies
                ? (
                    // თუ უკვე array არის, პირდაპირ ვიყენებთ
                    Array.isArray(technologies)
                        ? technologies
                        // თუ string არის, მაგალითად:
                        // "React, Node.js, MongoDB"
                        // ვყოფთ მძიმით და ვქმნით array-ს
                        : technologies
                            .split(",")
                            .map(t => t.trim())
                )
                : [], // თუ technologies არ არის, ცარიელი array
            // პროექტის ავტორი არის შესული მომხმარებელი
            author: req.user._id,
        });
        // წარმატებული response
        res.status(201).json({
            message: "Project created.",
            project
        });
    } catch (error) {
        // თუ შეცდომა მოხდა
        res.status(500).json({
            message: error.message
        });
    }
};

// ყველა პროექტის წამოღება
const getProjects = async (req, res) => {
    try {
        // ვამოწმებთ, არის თუ არა მომხმარებელი admin
        const isAdmin =
            req.user &&
            req.user.role === "admin";

        let filter;


        // თუ მომხმარებელი admin-ია
        if (isAdmin) {

            // Admin-ს შეუძლია ყველა პროექტის ნახვა
            filter = {};

        }

        // თუ ჩვეულებრივი ავტორიზებული მომხმარებელია
        else if (req.user) {

            // მომხმარებელს შეუძლია ნახოს:
            // approved პროექტები
            // და თავისი საკუთარი პროექტები
            filter = {
                $or: [
                    { approved: true },
                    { author: req.user._id }
                ]
            };

        }

        // თუ მომხმარებელი საერთოდ არ არის შესული
        else {

            // მხოლოდ approved პროექტების ნახვა შეუძლია
            filter = {
                approved: true
            };

        }

        const projects = await Project.find({})
            .populate("author", "username fullName")
            .populate({
                path: "comments",
                populate: {
                    path: "author",
                    select: "username fullName"
                }
            })
            .sort({ createdAt: -1 });

        res.json(projects);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};

// Retrieve projects owned by the authenticated user
const getUserProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            author: req.user._id
        })
            .populate("author", "username fullName")
            .populate({
                path: "comments",
                populate: {
                    path: "author",
                    select: "username fullName"
                }
            })
            .sort({
                createdAt: -1
            });

        res.json(projects);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// კონკრეტული პროექტის წამოღება ID-ის მიხედვით
const getProjectById = async (req, res) => {

    try {

        // URL-დან პროექტის ID-ის მიღება
        // მაგალითად: /api/projects/123
        const project = await Project.findById(req.params.id)

            // პროექტის ავტორის მონაცემების წამოღება
            .populate(
                "author",
                "username fullName role"
            )

            // კომენტარების წამოღება
            // და კომენტარების ავტორების მონაცემების წამოღება
            .populate({
                path: "comments",

                populate: {
                    path: "author",
                    select: "username fullName"
                }
            });


        // თუ პროექტი ვერ მოიძებნა
        if (!project) {
            return res.status(404).json({
                message: "Project not found."
            });
        }

        // პროექტის დაბრუნება
        res.json(project);


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// პროექტის განახლება
const updateProject = async (req, res) => {

    try {

        // პროექტის მოძებნა ID-ის მიხედვით
        const project =
            await Project.findById(req.params.id);


        // თუ პროექტი არ არსებობს
        if (!project) {
            return res.status(404).json({
                message: "Project not found."
            });
        }


        // მიმდინარე მომხმარებლის ID
        const userId =
            req.user &&
            (req.user.id || req.user._id);


        // Admin არის თუ არა
        const isAdmin =
            req.user &&
            req.user.role === "admin";


        // პროექტის ავტორია თუ არა
        const isAuthor =
            userId &&
            project.author &&
            project.author.toString() === userId.toString();


        // თუ არც ავტორია და არც Admin
        // პროექტის შეცვლა არ შეუძლია
        if (!isAuthor && !isAdmin) {
            return res.status(403).json({
                message: "Not authorized."
            });
        }


        // frontend-იდან მიღებული ცვლილებები
        const updates = req.body;


        // თუ technologies array არ არის
        // string-იდან array-ად გადავაქციოთ
        if (
            updates.technologies &&
            !Array.isArray(updates.technologies)
        ) {

            updates.technologies =
                updates.technologies
                    .split(",")
                    .map(t => t.trim());

        }


        // თუ ახალი image ატვირთეს
        if (req.file) {
            updates.image = req.file.path;
        }


        // updates-ის ყველა მონაცემის project-ში ჩაწერა
        Object.assign(project, updates);


        // ცვლილებების შენახვა MongoDB-ში
        await project.save();


        // განახლებული პროექტის დაბრუნება
        res.json({
            message: "Project updated.",
            project
        });


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// პროექტის წაშლა
const deleteProject = async (req, res) => {

    try {

        // პროექტის მოძებნა
        const project =
            await Project.findById(req.params.id);


        // თუ პროექტი არ არსებობს
        if (!project) {
            return res.status(404).json({
                message: "Project not found."
            });
        }


        // მიმდინარე მომხმარებლის ID
        const userId =
            req.user &&
            (req.user.id || req.user._id);


        // Admin არის თუ არა
        const isAdmin =
            req.user &&
            req.user.role === "admin";


        // პროექტის ავტორია თუ არა
        const isAuthor =
            userId &&
            project.author &&
            project.author.toString() === userId.toString();


        // თუ არც ავტორია და არც Admin
        // პროექტის წაშლა არ შეუძლია
        if (!isAuthor && !isAdmin) {
            return res.status(403).json({
                message: "Not authorized."
            });
        }


        // ამ პროექტთან დაკავშირებული ყველა კომენტარის წაშლა
        await Comment.deleteMany({
            post: project._id,
            onModel: "Project"
        });


        // პროექტის წაშლა
        await Project.findByIdAndDelete(req.params.id);


        // წარმატებული response
        res.json({
            message: "Project deleted."
        });


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// პროექტის Like / Unlike
const likeProject = async (req, res) => {

    try {

        // პროექტის მოძებნა
        const project =
            await Project.findById(req.params.id);


        // თუ პროექტი არ არსებობს
        if (!project) {
            return res.status(404).json({
                message: "Project not found."
            });
        }


        // მიმდინარე მომხმარებლის ID
        const userId =
            req.user &&
            (req.user.id || req.user._id);


        // თუ მომხმარებელი ავტორიზებული არ არის
        if (!userId) {
            return res.status(401).json({
                message: "Authentication required."
            });
        }


        // ვამოწმებთ, არის თუ არა likes array
        if (!Array.isArray(project.likes)) {
            project.likes = [];
        }


        // არასწორი MongoDB ID-ების მოშორება
        project.likes =
            project.likes.filter(
                id => mongoose.Types.ObjectId.isValid(id)
            );


        // ვამოწმებთ, უკვე აქვს თუ არა ამ user-ს ლაიქი
        const alreadyLiked =
            project.likes.some(
                id =>
                    id.toString() ===
                    userId.toString()
            );


        // თუ უკვე დალაიქებული აქვს
        if (alreadyLiked) {

            // ლაიქის მოხსნა
            project.likes =
                project.likes.filter(
                    id =>
                        id.toString() !==
                        userId.toString()
                );

        }

        // თუ ლაიქი ჯერ არ აქვს
        else {

            // მომხმარებლის ID-ის დამატება likes-ში
            project.likes.push(userId);

        }


        // ცვლილებების შენახვა
        await project.save();


        // frontend-ში ლაიქების ახალი მდგომარეობის დაბრუნება
        res.json({

            // ლაიქების რაოდენობა
            likes: project.likes.length,

            // true = დავალაიქეთ
            // false = ლაიქი მოვხსენით
            liked: !alreadyLiked

        });


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// პროექტზე კომენტარის დამატება
const addCommentToProject = async (req, res) => {

    try {

        // frontend-იდან კომენტარის ტექსტის მიღება
        const { content } = req.body;


        // კომენტარი აუცილებელია
        if (!content) {
            return res.status(400).json({
                message: "Comment content is required."
            });
        }


        // პროექტის მოძებნა
        const project =
            await Project.findById(req.params.id);


        // თუ პროექტი არ არსებობს
        if (!project) {
            return res.status(404).json({
                message: "Project not found."
            });
        }


        // ახალი Comment-ის შექმნა
        const comment = await Comment.create({

            content, // კომენტარის ტექსტი

            // კომენტარის ავტორი
            author:
                req.user &&
                (req.user.id || req.user._id),

            // რომელ პროექტს ეკუთვნის კომენტარი
            post: project._id,

            // ვუთითებთ, რომ კომენტარი Project-ს ეკუთვნის
            onModel: "Project"

        });


        // ახალი კომენტარის ID-ის დამატება
        // Project-ის comments array-ში
        project.comments.push(comment._id);


        // Project-ის შენახვა
        await project.save();


        // კომენტარის author-ის მონაცემების წამოღება
        const populated =
            await comment.populate(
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


// ყველა controller-ის export
module.exports = {
    createProject,
    getProjects,
    getUserProjects,
    getProjectById,
    updateProject,
    deleteProject,
    likeProject,
    addCommentToProject,
};