import jwt from 'jsonwebtoken';

const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')){
            return res.statu(401).json({message: 'Not Authorized, no token'});
        }

        const token = authHeader.split(' ')[1]

        // console.log(token);

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = {id: decoded.id};

        next();
    } catch (err) {
        console.error('Auth middleware error:', err.message);

        return res.status(401).json({message: 'Not authorized, token failed'});
    }
};

export default authMiddleware;