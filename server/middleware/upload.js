import multer from 'multer';
import {CloudinaryStorage} from 'multer-storage-cloudinary';
import cloudinary from '../config/cloudinary.js';


const storage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'olx-demo',
        allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
        transformation: [{width: 1200, height: 1200, crop: 'limit'}],
    },
});


const fileFilter = (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

    if (allowedMimes.includes(file.mimetype)){
        cb(null, true);
    } else {
        cb(new Error('Only JPEG, PNG, JPG, & WEBP formats are allowed'), false);
    }
};


const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5*1024*1024, 
    }
});


export default upload;