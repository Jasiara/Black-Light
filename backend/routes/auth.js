import crypto from 'crypto';
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';
import { clientIp, countAttempt, clearAttempts, tooManyAttempts } from '../utils/attempts.js';
import {
  checkAdminCode,
  confirmSetup,
  consumeChallenge,
  createAdminToken,
  endAdminSession,
  findChallenge,
  startAdminSignIn,
} from '../utils/adminAuth.js';

const PASSWORD_LIMIT = { limit: 10, windowMinutes: 15 };
// Counted per account, not per visitor: a 6-digit PIN is short enough to guess
// from many addresses at once. Signing in with the password still works meanwhile.
const PIN_LIMIT = { limit: 5, windowMinutes: 60 };

const router = express.Router();

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // Validate input
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Validate password requirements
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }
    
    if (!/\d/.test(password)) {
      return res.status(400).json({ error: 'Password must include at least one number' });
    }

    // Check if user already exists
    const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate 6-digit recovery PIN
    // NOTE: This is a placeholder until email integration is implemented
    // In production, this PIN should be sent via email instead of returned in response
    const recoveryPin = crypto.randomInt(100000, 1000000).toString();

    // Insert new user
    const result = await pool.query(
      'INSERT INTO users (email, password, name, recovery_pin) VALUES ($1, $2, $3, $4) RETURNING id, email, name, is_admin, user_type, recovery_pin, interests',
      [email, hashedPassword, name, recoveryPin]
    );

    const user = result.rows[0];

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, isAdmin: user.is_admin, userType: user.user_type },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      user: { id: user.id, email: user.email, name: user.name, isAdmin: user.is_admin, userType: user.user_type, interests: user.interests },
      token,
      recoveryPin: user.recovery_pin // TEMP: Remove when email system is implemented
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Register new business owner
router.post('/register-business', async (req, res) => {
  try {
    const { email, password, name, businessName } = req.body;

    // Validate input
    if (!email || !password || !name || !businessName) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Validate password requirements
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }
    
    if (!/\d/.test(password)) {
      return res.status(400).json({ error: 'Password must include at least one number' });
    }

    // Check if user already exists
    const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate 6-digit recovery PIN
    const recoveryPin = crypto.randomInt(100000, 1000000).toString();

    // Insert new business owner user
    const result = await pool.query(
      'INSERT INTO users (email, password, name, user_type, recovery_pin) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, name, user_type, is_admin, recovery_pin, interests',
      [email, hashedPassword, name, 'business_owner', recoveryPin]
    );

    const user = result.rows[0];

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, isAdmin: user.is_admin, userType: user.user_type },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'Business account created successfully',
      user: { id: user.id, email: user.email, name: user.name, userType: user.user_type, isAdmin: user.is_admin, interests: user.interests },
      token,
      recoveryPin: user.recovery_pin, // TEMP: Remove when email system is implemented
      businessName
    });
  } catch (error) {
    console.error('Business register error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'Email and password must be text' });
    }

    const limitKey = `password:${clientIp(req)}:${email.toLowerCase()}`;
    const { allowed, minutesLeft } = await countAttempt(limitKey, PASSWORD_LIMIT);
    if (!allowed) return tooManyAttempts(res, minutesLeft);

    // Find user
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    await clearAttempts(limitKey);

    // The admin gets no token yet: a code from their phone is needed first.
    if (user.is_admin) {
      return res.json(await startAdminSignIn(user));
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, isAdmin: user.is_admin, userType: user.user_type },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      user: { id: user.id, email: user.email, name: user.name, isAdmin: user.is_admin, userType: user.user_type },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Second step of admin sign in: a code from the authenticator app, or a backup code
router.post('/admin/verify', async (req, res) => {
  try {
    const { challenge: challengeToken, code } = req.body;
    if (typeof challengeToken !== 'string' || typeof code !== 'string' || code.length > 64) {
      return res.status(400).json({ error: 'Enter the code' });
    }

    const challenge = await findChallenge(challengeToken);
    if (!challenge) {
      return res.status(401).json({ error: 'That took too long. Please sign in again.', restart: true });
    }

    let backupCodes;
    if (challenge.pending_secret) {
      backupCodes = await confirmSetup(challenge, code);
      if (!backupCodes) {
        return res.status(401).json({ error: 'That code did not match. Wait for the next one and try again.' });
      }
    } else {
      const { ok, minutesLeft } = await checkAdminCode(challenge.user_id, code);
      if (minutesLeft) return tooManyAttempts(res, minutesLeft);
      if (!ok) {
        return res.status(401).json({ error: 'That code did not match. Each code works once, so wait for the next one and try again.' });
      }
      if (!(await consumeChallenge(challenge))) {
        return res.status(401).json({ error: 'Please sign in again.', restart: true });
      }
    }

    const user = { id: challenge.user_id, email: challenge.email, name: challenge.name, user_type: challenge.user_type };
    res.json({
      message: 'Login successful',
      user: { id: user.id, email: user.email, name: user.name, isAdmin: true, userType: user.user_type },
      token: await createAdminToken(user),
      backupCodes
    });
  } catch (error) {
    console.error('Admin verify error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Sign out. Only admin sessions are kept on the server.
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    if (req.user.isAdmin) await endAdminSession(req.user.sessionId);
    res.json({ message: 'Signed out' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get current user (protected route)
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, email, name, is_admin, user_type, interests, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    res.json({ user: { ...user, isAdmin: user.is_admin, userType: user.user_type } });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Forgot password - Reset password using recovery PIN
// NOTE: This is a placeholder implementation until email system is added
// In production, the PIN should be sent to the user's email instead of being stored persistently
router.post('/forgot-password', async (req, res) => {
  try {
    const { email, recoveryPin, newPassword } = req.body;

    // Validate input
    if (!email || !recoveryPin || !newPassword) {
      return res.status(400).json({ error: 'Email, recovery PIN, and new password are required' });
    }

    // Validate new password requirements
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }
    
    if (!/\d/.test(newPassword)) {
      return res.status(400).json({ error: 'Password must include at least one number' });
    }

    if (typeof email !== 'string' || typeof recoveryPin !== 'string' || typeof newPassword !== 'string') {
      return res.status(400).json({ error: 'Email, recovery PIN, and new password must be text' });
    }

    const limitKey = `recovery-pin:${email.toLowerCase()}`;
    const { allowed, minutesLeft } = await countAttempt(limitKey, PIN_LIMIT);
    if (!allowed) return tooManyAttempts(res, minutesLeft);

    // Find user and verify PIN
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1 AND recovery_pin = $2 AND is_admin = FALSE',
      [email, recoveryPin]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or recovery PIN' });
    }

    const user = result.rows[0];

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await pool.query(
      'UPDATE users SET password = $1 WHERE id = $2',
      [hashedPassword, user.id]
    );

    await clearAttempts(limitKey);

    res.json({ 
      message: 'Password reset successfully',
      success: true
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update user interests (protected route)
router.post('/interests', authenticateToken, async (req, res) => {
  try {
    const { interests } = req.body;

    // Validate input
    if (!interests || !Array.isArray(interests)) {
      return res.status(400).json({ error: 'Interests must be an array' });
    }

    console.log('Updating interests for user:', req.user.id);
    console.log('Interests to save:', interests);
    console.log('Interests type:', typeof interests);
    console.log('Interests as JSON:', JSON.stringify(interests));

    // Update user interests
    const result = await pool.query(
      'UPDATE users SET interests = $1 WHERE id = $2 RETURNING id, email, name, is_admin, interests, created_at',
      [JSON.stringify(interests), req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    console.log('Updated user interests in DB:', user.interests);
    res.json({ 
      message: 'Interests updated successfully',
      user: { ...user, isAdmin: user.is_admin }
    });
  } catch (error) {
    console.error('Update interests error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
