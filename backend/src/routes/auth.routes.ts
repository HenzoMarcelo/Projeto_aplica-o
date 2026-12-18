import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { uploadProfileImage } from "../middlewares/upload.middleware.js";

const router = Router();

router.post("/register", authController.register);
router.post("/login", authController.login);

router.get(
  "/profile",
  authenticateToken,
  authController.profile
);

router.put(
  "/profile",
  authenticateToken,
  uploadProfileImage.single("profile_image"),
  authController.updateProfile
);

export default router;