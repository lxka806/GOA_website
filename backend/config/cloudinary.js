// Cloudinary configuration.
// This file initializes the cloud storage service used for user avatars
// and uploaded project/post images so files can be saved outside MongoDB.
const cloudinary = require("cloudinary").v2;


cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});


module.exports = cloudinary;