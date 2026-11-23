import { Router } from "express";
import { activeCheck,createPost,getAllPosts,deletePost,commentPost,get_comments_by_post,delete_comment_of_user,increment_likes } from "../controllers/posts.controllers.js";
import multer from "multer";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";


const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDirectory = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadDirectory, { recursive: true });


const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory)
    },
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        cb(null, `${crypto.randomBytes(16).toString("hex")}${extension}`)
    }
})

const upload = multer({ storage: storage });






router.route('/').get(activeCheck);

router.route('/post').post(upload.single('media'), createPost);
router.route('/posts').get(getAllPosts);
router.route('/delete_post').delete(deletePost);
router.route('/comment').post(commentPost);
router.route('/comments').post(commentPost);
router.route('/get_comments').get(get_comments_by_post);
router.route('/delete_comment').delete(delete_comment_of_user);
router.route('/increment_post_like').post(increment_likes);


export default router;