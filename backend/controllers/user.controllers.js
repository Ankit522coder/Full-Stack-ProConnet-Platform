import Profile from "../models/profile.model.js";
import User from "../models/user.model.js";
import crypto from "crypto";
import bcrypt from "bcrypt";
import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import ConnectionRequest from "../models/connections.model.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDirectory = path.join(__dirname, "..", "uploads");

const convertUserDataToPDF = async (userData) => {
    const doc = new PDFDocument();

    const outputPath = crypto.randomBytes(32).toString("hex") + ".pdf";
    const stream = fs.createWriteStream(path.join(uploadDirectory, outputPath));

    doc.pipe(stream);

    const profilePicture = path.join(uploadDirectory, userData.userId.profilePicture || "default.jpg");
    if (fs.existsSync(profilePicture)) {
        doc.image(profilePicture, { align: "center", width: 100 });
    }
    doc.fontSize(14).text(`Name: ${userData.userId.name}`);
    doc.fontSize(14).text(`Username: ${userData.userId.username}`);
    doc.fontSize(14).text(`Email: ${userData.userId.email}`);
    doc.fontSize(14).text(`Bio: ${userData.bio}`);
    doc.fontSize(14).text(`Current Position: ${userData.currentPost}`);

    doc.fontSize(14).text("Past Work:");
    userData.pastWork.forEach((work, index) => {
        doc.fontSize(14).text(`Company Name: ${work.company}`);
        doc.fontSize(14).text(`Position: ${work.position}`);
        doc.fontSize(14).text(`Years: ${work.years}`);
    });

    await new Promise((resolve, reject) => {
        stream.once("finish", resolve);
        stream.once("error", reject);
        doc.end();
    });

    return outputPath;
}


export const register = async (req, res) => {
    try {
        const { name, email, password, username } = req.body;

        if (!name || !email || !password || !username) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const user = await User.findOne({
            email
        });

        if (user) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            username
        });

        await newUser.save();

        const profile = new Profile({ userId: newUser._id });

        await profile.save();

        return res.status(201).json({ message: "User Created Successfully" });

    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password){
            return res.status(400).json({ message: "All fields are required" });
        }

        const user = await User.findOne({ email });

        if (!user) return res.status(404).json({ message: "User does not exist" });

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const token = crypto.randomBytes(32).toString("hex");

        await User.updateOne({ _id: user._id }, { token });

        return res.json({ token });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

export const uploadProfilePicture = async (req, res) => {
    const { token } = req.body;

    try {
        if (!req.file) {
            return res.status(400).json({ message: "Profile picture is required" });
        }

        const user = await User.findOne({ token: token });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        user.profilePicture = req.file.filename;

        await user.save();

        return res.json({ message: "Profile Picture Updated" });
    } catch ( error ){
        return res.status(500).json({ message: error.message });
    }
};
export const getUserAndProfile = async (req, res) => {
    try {
        const { token } = req.query;

        const user = await User.findOne({ token: token });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const userProfile = await Profile.findOne({ userId: user._id })
              .populate('userId', 'name email username profilePicture');

        return res.json(userProfile);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}






export const updateUserProfile = async (req, res) => {
    try {
        const { token, ...newUserData } = req.body;

        const user = await User.findOne({ token: token });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const { username, email } = newUserData;

        const existingUser = await User.findOne({
            $or: [{ username }, { email }],
            _id: { $ne: user._id }
        });

        if (existingUser) {
            return res.status(400).json({ message: "Username or email already exists" });
        }

        Object.assign(user, newUserData);

        await user.save();

        return res.json({ message: "User Updated " });

    }catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

export const updateProfileData = async (req, res) => {
    try {
        const { token, ...newProfileData } = req.body;

        const userProfile = await User.findOne({ token: token });

        if (!userProfile) {
            return res.status(404).json({ message: "User not found" });
        }

        const profile_to_update = await Profile.findOne({ userId: userProfile._id });

        if (!profile_to_update) {
            return res.status(404).json({ message: "Profile not found" });
        }

        Object.assign(profile_to_update, newProfileData);

        await profile_to_update.save();


        return res.json({ message: "Profile Updated" });
    }catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

export const getAllUserProfile = async (req, res) => {
    try {
        const profiles = await Profile.find().populate('userId', 'name username email profilePicture');

        return res.json({ Profiles: profiles });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}


export const downloadProfile = async (req, res) => {
    const user_id = req.query.id;

    try {
        const userProfile = await Profile.findOne({ userId: user_id })
            .populate('userId', 'name email username profilePicture');

        if (!userProfile) {
            return res.status(404).json({ message: "Profile not found" });
        }

        const outputPath = await convertUserDataToPDF(userProfile);
        return res.json({ message: outputPath });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}


export const sendConnectionRequest = async (req, res) => {
    const { token, connectionId } = req.body;

    try { 
        const user = await User.findOne({ token });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (!connectionId || user._id.toString() === connectionId.toString()) {
            return res.status(400).json({ message: "You cannot connect with yourself" });
        }

        const connectionUser = await User.findOne({ _id: connectionId });

        if (!connectionUser) {
            return res.status(404).json({ message: "Connection User not found" });
        }

        const existingRequest = await ConnectionRequest.findOne({
            $or: [
                { userId: user._id, connectionId: connectionUser._id },
                { userId: connectionUser._id, connectionId: user._id }
            ]
        });

        if(existingRequest){
            return res.status(400).json({ message: "Request already sent" });
        }

        const request = new ConnectionRequest({
            userId: user._id,
            connectionId: connectionUser._id
        });

        await request.save();

        return res.json({ message: "Request sent" });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

export const getMyConnectionsRequests = async (req, res) => {
    const { token } = req.query;

    try {
        const user = await User.findOne({ token });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const connections = await ConnectionRequest.find({ userId: user._id }).populate('connectionId', 'name email username profilePicture');

        return res.json({ Requests: connections });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}



export const whatAreMyConnections = async (req, res) => {
    try {
        const { token } = req.query;
        const user = await User.findOne({ token });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const connections = await ConnectionRequest.find({ connectionId: user._id })
            .populate('userId', 'name email username profilePicture');
        
        return res.json( connections );
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}


export const acceptConnectionRequest = async (req, res) => {
    const { token, requestId, action_type  } = req.body;

    try {
        const user = await User.findOne({ token });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const connection = await ConnectionRequest.findOne({
            _id: requestId,
            connectionId: user._id
        });

        if (!connection) {
            return res.status(404).json({ message: "Connection not found" });
        }

        if (action_type === "accept") {
            connection.status_accepted = true;
        }else{
            connection.status_accepted = false;
        }

        await connection.save();

        return res.json({ message: "Request Updated" });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}



export const getUserProfileAndUserBasedOnUsername = async (req, res) => {

    try{
        const { username } = req.query;
        if (!username) {
            return res.status(400).json({ message: "Username is required" });
        }
        const user = await User.findOne({
            username
        });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const userProfile = await Profile.findOne({ userId: user._id })
              .populate('userId', 'name username email profilePicture');
        
        return res.json({ "profile": userProfile })
    } catch ( error ){
        return res.status(500).json({ message: error.message });
    }
}