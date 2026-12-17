const express = require("express") // Express-ის შემოტანა, რათა შევქმნათ backend server
const dotenv = require("dotenv") // dotenv-ის შემოტანა, რომ .env ფაილიდან მონაცემები წავიკითხოთ
const cors = require("cors") // CORS-ის შემოტანა, რომ frontend-ს backend-თან დაკავშირება შეეძლოს

dotenv.config() // .env ფაილში არსებული მონაცემების process.env-ში ჩატვირთვა

const PORT = process.env.PORT // .env-დან PORT-ის მიღება

const mongoose = require("mongoose") // Mongoose-ის შემოტანა MongoDB-სთან დასაკავშირებლად
const MONGODB_URL = process.env.MONGODB_URL // .env-დან MongoDB-ის connection URL-ის მიღება

const cookieParser = require("cookie-parser") // cookie-ების წაკითხვისთვის საჭირო package

const adminRoutes = require("./routes/admin.routes") // Admin-ის routes-ის შემოტანა
const userRouter = require("./routes/user.routes") // User-ის routes-ის შემოტანა
const postRouter = require("./routes/post.routes") // Post-ის routes-ის შემოტანა
const projectRouter = require("./routes/project.routes") // Project-ის routes-ის შემოტანა


const app = express() // Express-ის application-ის შექმნა

<<<<<<< HEAD
=======

>>>>>>> df18e44 (comments added)
app.use(cors({
    origin: true, // frontend-ის request-ების დაშვება
    credentials: true, // cookie-ების frontend-იდან backend-ში გაგზავნის დაშვება
}))


app.use(express.json()) // JSON ფორმატში გამოგზავნილი მონაცემების წაკითხვა და req.body-ში მოთავსება
app.use(express.urlencoded({ extended: true })) // HTML form-იდან URL-encoded მონაცემების წაკითხვა და req.body-ში მოთავსება
app.use(cookieParser()) // request-იდან cookie-ების წაკითხვის შესაძლებლობა, მაგალითად req.cookies.token


// ყველა route-ის დაკავშირება

app.use("/api/admin", adminRoutes)
app.use("/api/user", userRouter)
app.use("/api/profile", userRouter)
app.use("/api/posts", postRouter)
app.use("/api/projects", projectRouter) 

mongoose.connect(MONGODB_URL)
    .then(() => {

        console.log("MONGODB is connected")

        app.listen(PORT, () => {
            console.log("server is running on port:", PORT)
        })
    })
<<<<<<< HEAD
=======
    .catch((error) => {
        console.log("MongoDB connection error:", error.message)
    });
>>>>>>> df18e44 (comments added)
