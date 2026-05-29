import User from '../models/user.model.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import sendEmail from '../config/email.js';
import { resetPasswordEmailTemplate } from '../utils/emailTemplates.js';

// Helper function to generate token and cookie options
const sendTokenCookie = (res, user, statusCode, message) => {
    const token = jwt.sign(
        { id: user._id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', // Fixed capitalization
        sameSite: 'strict',
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    };

    return res
        .status(statusCode)
        .cookie('authkit_token', token, cookieOptions)
        .json({
            success: true,
            message,
            token,
            user: {
                id: user._id,
                userName: user.userName,
                email: user.email,
            },
        });
};

export const Register = async (req, res) => {
    try {
        const { userName, email, password } = req.body;

        if (!userName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please fill all the required fields',
            });
        }

        const normalizedEmail = email.toLowerCase();

        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res
                .status(400)
                .json({ success: false, message: 'Email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = await User.create({
            userName,
            email: normalizedEmail,
            password: hashedPassword,
        });

        return sendTokenCookie(
            res,
            newUser,
            201,
            'User registered successfully'
        );
    } catch (error) {
        console.error(error);
        return res
            .status(500)
            .json({ success: false, message: 'Server error' });
    }
};

export const Login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please fill all the required fields',
            });
        }

        const normalizedEmail = email.toLowerCase();

        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email or password',
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email or password',
            });
        }

        return sendTokenCookie(res, user, 200, 'User logged in successfully');
    } catch (error) {
        console.error(error);
        return res
            .status(500)
            .json({ success: false, message: 'Server error' });
    }
};

export const Logout = (req, res) => {
    try {
        return res
            .clearCookie('authkit_token', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production', // Fixed capitalization
                sameSite: 'strict',
            })
            .json({
                success: true,
                message: 'User logged out successfully',
            });
    } catch (error) {
        console.error(error);
        return res
            .status(500)
            .json({ success: false, message: 'Server error' });
    }
};

export const ForgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Please provide your email',
            });
        }

        const normalizedEmail = email.toLowerCase();

        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(200).json({
                success: true,
                message: 'If that email exists, a reset link has been sent',
            });
        }

        const resetToken = user.getResetPasswordToken();
        await user.save({ validateBeforeSave: false });

        const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

        try {
            await sendEmail({
                to: user.email,
                subject: '🔐 Password Reset Request - AuthKit',
                html: resetPasswordEmailTemplate(resetUrl),
            });

            return res.status(200).json({
                success: true,
                message: 'If that email exists, a reset link has been sent',
            });
        } catch (emailError) {
            console.error('Email sending error:', emailError);
            user.resetPasswordToken = null;
            user.resetPasswordExpire = null;
            await user.save({ validateBeforeSave: false });

            return res.status(500).json({
                success: false,
                message: 'Email could not be sent. Please try again later.',
            });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
        });
    }
};

export const ResetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { newPassword } = req.body;

        if (!newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a new password',
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters',
            });
        }

        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Reset token is invalid or has expired',
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);
        user.resetPasswordToken = null;
        user.resetPasswordExpire = null;

        await user.save();

        return sendTokenCookie(res, user, 200, 'Password reset successful');
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Server error',
        });
    }
};
