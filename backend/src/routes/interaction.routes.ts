import { Router } from "express";
import * as interactionController from "../controllers/interaction.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticateToken);

// CURTIDAS
router.post("/posts/:postId/like", interactionController.likePost);
router.delete("/posts/:postId/like", interactionController.unlikePost);
router.get("/posts/:postId/likes", interactionController.getLikeStatus);

// FAVORITOS
router.post("/posts/:postId/favorite", interactionController.favoritePost);
router.delete("/posts/:postId/favorite", interactionController.unfavoritePost);
router.get("/posts/:postId/favorite", interactionController.getFavoriteStatus);

export default router;