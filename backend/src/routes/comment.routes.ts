import { Router } from "express";
import * as commentController from "../controllers/comment.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticateToken);

router.get("/posts/:postId/comments", commentController.listComments);
router.post("/posts/:postId/comments", commentController.createComment);
router.delete("/comments/:id", commentController.deleteComment);

export default router;