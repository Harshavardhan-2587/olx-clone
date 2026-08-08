import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import listingRoutes from './routes/listing.js'

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials:true
}));

app.use(express.json());

app.get('/', (req,res)=>{
    res.json({message:'API Running'})
});

app.use('/api/auth', authRoutes);

app.use('/api/listings', listingRoutes);




mongoose.connect(process.env.MONGO_URI)
.then(()=> console.log('MongoDB Connected'))
.catch((err)=> console.error('Mongo DB error:', err.message));

app.listen(PORT, ()=> {
    console.log(`Server is running on port ${PORT}`);
})