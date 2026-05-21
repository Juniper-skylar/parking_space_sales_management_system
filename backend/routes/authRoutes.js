const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');


// ================= AUTH =================
router.post('/register', authController.registerUser);
router.post('/login', authController.loginUser);


// ================= FORGOT PASSWORD =================
router.post('/verify-user', authController.verifyUser);
router.post('/reset-password', authController.resetPassword);


module.exports = router;