import { Router } from "express";
import * as searchController from "../controllers/search.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", authenticateToken, searchController.search);

export default router;