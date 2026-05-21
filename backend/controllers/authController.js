const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');


const registerUser = async (req, res) => {
    try {

        const { username, password, phoneNumber } = req.body;

        // check if user exists (username OR phone)
        const userExists = await User.findOne({
            $or: [{ username }, { phoneNumber }]
        });

        if (userExists) {
            return res.status(400).json({
                message: "Username or phone number already exists"
            });
        }

        // hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // create user
        const user = await User.create({
            username,
            password: hashedPassword,
            phoneNumber
        });

        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                username: user.username,
                phoneNumber: user.phoneNumber
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ===================== LOGIN =====================
const loginUser = async (req, res) => {
    try {
        const { username, password } = req.body;

        // check user
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        // create token
        const token = jwt.sign(
            { id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                username: user.username
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// ===================== FORGOT PASSWORD - VERIFY USER =====================
const verifyUser = async (req, res) => {
    try {
        const { username, phoneNumber } = req.body;

        const user = await User.findOne({
            username,
            phoneNumber
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid username or phone number"
            });
        }

        res.json({
            message: "User verified successfully",
            userId: user._id
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// ===================== RESET PASSWORD =====================
const resetPassword = async (req, res) => {
    try {
        const { userId, newPassword } = req.body;

        // hash new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await User.findByIdAndUpdate(userId, {
            password: hashedPassword
        });

        res.json({
            message: "Password reset successful"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// ===================== EXPORTS =====================
module.exports = {
    registerUser,
    loginUser,
    verifyUser,
    resetPassword
};