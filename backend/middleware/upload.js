
// Multer-ის შემოტანა ფაილების ასატვირთად
const multer = require("multer");

// CloudinaryStorage-ის შემოტანა Cloudinary-ში ფაილების შესანახად
const { CloudinaryStorage } = require("multer-storage-cloudinary");

// Cloudinary-ის კონფიგურაციის შემოტანა
const cloudinary = require("../config/cloudinary");


// Cloudinary Storage-ის შექმნა
const storage = new CloudinaryStorage({
    cloudinary,
    params: {
        // Cloudinary-ში ფაილების შესანახი folder
        folder: "goa/avatars",

        // დასაშვები image ფორმატები
        allowed_formats: [
            "jpg",
            "png",
            "jpeg",
            "webp"
        ],

        // სურათის ზომისა და ფორმის შეცვლა ატვირთვისას
        transformation: [
            {
                width: 500,
                height: 500,
                crop: "fill"
            }
        ]
    }
});


// Multer-ის კონფიგურაცია Cloudinary Storage-ის გამოყენებით
const upload = multer({
    storage
});


// Upload middleware-ის export
module.exports = upload;
