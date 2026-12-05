import { Router } from 'express';
import {
  AuthController,
  registerSchema,
  loginSchema,
  sendOtpSchema,
  verifyLoginOtpSchema,
} from '../controllers/authController.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/send-otp', validate(sendOtpSchema), AuthController.sendOtp);
router.post('/register', validate(registerSchema), AuthController.register);
router.post('/login', validate(loginSchema), AuthController.login);
router.post('/login-otp/verify', validate(verifyLoginOtpSchema), AuthController.verifyLoginOtp);
router.post('/logout', AuthController.logout);
router.get('/me', protect, AuthController.me);

export default router;
