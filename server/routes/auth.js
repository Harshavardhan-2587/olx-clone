import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import authMiddleware from '../middleware/auth.js';
import User from '../models/User.js';


const router = express.Router();



const sanitizeUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
});


router.post('/register', async(req, res)=> {
    try {
        const {name, email, password, phone} = req.body;

        if(!name || !email || !password || !phone) {
            return res.status(400).json({message: 'All fields are required'});
        }

        if(password.length < 6) {
            return res.status(400).json({
                message: 'Password must be atleast 6 characters'
            });
        }

        const existing = await User.findOne({email: email.toLowerCase()});

        if(existing) {
            return res.status(400).json({message: 'Email already registered'});
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);


        const user = await User.create({
            name: name,
            email: email,
            password: hashedPassword,
            phone: phone,
        });

        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {
            expiresIn: '7d',
        });

        res.status(201).json({
            token,
            user: sanitizeUser(user),
        });


    } catch (err) {
        console.error('Error during register: ',err);
        if(err.code === 11000){
            return res.status(400).json({message: 'Server error'});
        }
    }
});

router.post('/login', async (req, res) => {

    try {
        const {email, password} = req.body;

        if(!email || !password) {
            return res.status(400).json({
                message: 'Email and Password are required'
            });
        }

        const user = await User.findOne({email: email.toLowerCase()});

        if(!user) {
            return res.status(400).json({
                message: "Invalid Credentials"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch) {
            return res.status(400).json({
                message: 'Invalid Credentials'
            });
        }

        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {
            expiresIn: '7d',
        });

        res.json({
            token,
            user: sanitizeUser(user),
        });

    } catch(err) {
        console.error('Login error:', err);
        res.status(500).json({
            message: 'Server Error'
        })
    }
});


router.get('/current_user', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');

        if(!user) {
            return res.status(404).json({
                message : 'User not found'
            });
        }

        res.json(user);

    } catch(err) {
        console.error(err);
        res.status(500).json({
            message: 'Server Error'
        });
    }
});

export default router;