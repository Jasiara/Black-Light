import jwt from 'jsonwebtoken';
import { isLiveAdminSession } from '../utils/adminAuth.js';

export const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }

  try {
    if (decoded.isAdmin && !(await isLiveAdminSession(decoded))) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
  } catch (error) {
    console.error('Session check error:', error);
    return res.status(500).json({ error: 'Server error' });
  }

  req.user = decoded;
  next();
};
