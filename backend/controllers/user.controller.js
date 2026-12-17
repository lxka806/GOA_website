// User controller.
// Handles registration, login, logout, profile actions, avatar updates, and account data.
const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const isProduction = process.env.NODE_ENV === "production";


// რეგისტრაცია
const register = async (req, res) => {
    try {
        // frontend-იდან მიღებული მონაცემები
        const {
            fullName,
            username,
            email,
            password,
            bio,
            country,
            github,
            portfolio
        } = req.body;

        // აუცილებელი ველების შემოწმება
        if (!fullName || !username || !email || !password) {
            return res.status(400).json({
                message: "Please fill in all required fields."
            });
        }

        // ვამოწმებთ, ხომ არ არსებობს იგივე email ან username
        const existingUser = await User.findOne({ email });
        const existingUsername = await User.findOne({ username });

        if (existingUser) {
            return res.status(400).json({
                message: "Email is already registered."
            });
        }

        if (existingUsername) {
            return res.status(400).json({
                message: "Username is already taken."
            });
        }

        // password-ის hash-ად გადაქცევა
        const hashedPassword = await bcrypt.hash(password, 10);

        // ახალი user-ის შექმნა MongoDB-ში
        const user = await User.create({
            fullName,
            username,
            email,
            password: hashedPassword,
            bio,
            country,
            github,
            portfolio
        });

        // JWT token-ის შექმნა
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        // token-ის cookie-ში შენახვა
        res.cookie("token", token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            path: "/",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        // frontend-ში user-ის ინფორმაციის დაბრუნება
        res.status(201).json({
            message: "User registered successfully.",
            user: {
                id: user._id,
                fullName: user.fullName,
                username: user.username,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                bio: user.bio,
                country: user.country,
                github: user.github,
                portfolio: user.portfolio
            }
        });

    } catch (error) {
        // server/database error
        res.status(500).json({
            message: error.message
        });
    }
};


// Login
const login = async (req, res) => {
    try {
        // frontend-იდან email და password-ის მიღება
        const { email, password } = req.body;

        // ვამოწმებთ ორივე ველი შევსებულია თუ არა
        if (!email || !password) {
            return res.status(400).json({
                message: "Please enter your email and password."
            });
        }

        // user-ის მოძებნა email-ით
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // მიღებული password-ის შედარება database-ში არსებულ hash-თან
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // წარმატებული login-ის შემდეგ JWT-ის შექმნა
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        // JWT-ის cookie-ში შენახვა
        res.cookie("token", token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            path: "/",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        // frontend-ში user-ის დაბრუნება
        res.status(200).json({
            message: "Login successful.",
            user: {
                id: user._id,
                fullName: user.fullName,
                username: user.username,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                bio: user.bio,
                country: user.country,
                github: user.github,
                portfolio: user.portfolio
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Logout
const logout = async (req, res) => {
    try {
        // token cookie-ის წაშლა
        res.clearCookie("token", {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            path: "/"
        });

        res.status(200).json({
            message: "Logout successful."
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Avatar-ის განახლება
const updateAvatar = async (req, res) => {
    try {
        // ვამოწმებთ, ატვირთულია თუ არა ფაილი
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload an image"
            });
        }

        // მიმდინარე user-ის avatar-ის განახლება
        const user = await User.findByIdAndUpdate(
            req.user._id,
            {
                avatar: req.file.path
            },
            {
                new: true
            }
        ).select("-password");

        res.json({
            message: "Avatar updated",
            avatar: user.avatar
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// პროფილის მიღება
const profile = async (req, res) => {
    try {
        // მიმდინარე user-ის მოძებნა
        const user = await User.findById(req.user._id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        res.status(200).json({
            user
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// პროფილის განახლება
const updateProfile = async (req, res) => {
    try {
        // frontend-იდან მიღებული მონაცემები
        const {
            fullName,
            username,
            email,
            bio,
            country,
            github,
            portfolio
        } = req.body;

        // მიმდინარე user-ის მოძებნა
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        // username-ის უნიკალურობის შემოწმება
        if (username && username !== user.username) {
            const existingUsername = await User.findOne({ username });

            if (
                existingUsername &&
                existingUsername._id.toString() !==
                req.user._id.toString()
            ) {
                return res.status(400).json({
                    message: "Username is already taken."
                });
            }
        }

        // email-ის უნიკალურობის შემოწმება
        if (email && email !== user.email) {
            const existingEmail = await User.findOne({ email });

            if (
                existingEmail &&
                existingEmail._id.toString() !==
                req.user._id.toString()
            ) {
                return res.status(400).json({
                    message: "Email is already registered."
                });
            }
        }

        // მიღებული მონაცემების განახლება
        user.fullName = fullName || user.fullName;
        user.username = username || user.username;
        user.email = email || user.email;
        user.bio = bio || user.bio;
        user.country = country || user.country;
        user.github = github || user.github;
        user.portfolio = portfolio || user.portfolio;

        // role-ს არ ვცვლით, რათა user-მა თავი admin-ად ვერ გადაიქციოს

        // ცვლილებების MongoDB-ში შენახვა
        await user.save();

        // განახლებული user-ის დაბრუნება password-ის გარეშე
        const updatedUser = await User.findById(req.user._id)
            .select("-password");

        res.json({
            message: "Profile updated.",
            user: updatedUser
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    register,
    login,
    logout,
    updateAvatar,
    profile,
    updateProfile
};