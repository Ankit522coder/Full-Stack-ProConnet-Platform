import {Router} from "express";
import { login, register, requestPasswordReset, resetPassword, uploadProfilePicture, uploadCoverPicture, updateUserProfile, getUserAndProfile, updateProfileData, getAllUserProfile, downloadProfile, sendConnectionRequest, getMyConnectionsRequests, whatAreMyConnections, acceptConnectionRequest, getUserProfileAndUserBasedOnUsername } from "../controllers/user.controllers.js";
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
});

const upload = multer({ storage: storage });

router.route("/update_profile_picture")
    .post(upload.single('profile_picture'), uploadProfilePicture);

router.route("/update_cover_picture")
    .post(upload.single('cover_picture'), uploadCoverPicture);

router.route('/register').post(register);
router.route('/login').post(login);
router.route('/forgot-password').post(requestPasswordReset);
router.route('/reset-password').post(resetPassword);
router.route('/user_update').post(updateUserProfile);
router.route('/get_user_and_profile').get(getUserAndProfile);
router.route('/update_profile_data').post(updateProfileData);
router.route('/user/get_all_users').get(getAllUserProfile);
router.route('/user/download_resume').get(downloadProfile);
router.route('/user/send_connection_request').post(sendConnectionRequest);
router.route('/user/getConnectionRequests').get(getMyConnectionsRequests);
router.route('/user/user_connection_request').get(whatAreMyConnections);
router.route('/user/accept_connection_request').post(acceptConnectionRequest);
router.route('/user/get_profile_based_on_username').get(getUserProfileAndUserBasedOnUsername);



export default router;