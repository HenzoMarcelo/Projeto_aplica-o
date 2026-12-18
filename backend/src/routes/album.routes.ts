import { Router } from "express";
import * as albumController from "../controllers/album.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticateToken);

router.post("/", albumController.createAlbum);
router.get("/", albumController.getUserAlbums);
router.post("/:id/posts", albumController.addPostToAlbum);
router.get("/:id/posts", albumController.getAlbumPosts);
router.delete("/:id/posts/:postId", albumController.removePostFromAlbum);
router.get("/:id", albumController.getAlbumById);
router.put("/:id", albumController.updateAlbum);
router.delete("/:id", albumController.deleteAlbum);


export default router;