import User from '../models/user.model.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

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
