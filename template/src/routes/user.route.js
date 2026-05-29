import express from 'express';
import { ForgotPassword, Login, Logout, Register, ResetPassword } from '../controllers/user.controller.js';

const router = express.Router();

router.post('/register', Register);
router.post('/login', Login);
router.post('/logout', Logout);
router.post('/forgot-password', ForgotPassword);
router.post('/reset-password/:token', ResetPassword);

export default router;
