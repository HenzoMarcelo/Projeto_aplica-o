import type { Response } from "express";
import type { AuthenticatedRequest } from "../middlewares/auth.middleware.js";
import * as interactionService from "../services/interaction.service.js";

// CURTIDAS

export async function likePost(req: AuthenticatedRequest, res: Response) {
  try {
    const postId = Number(req.params.postId);
    const userId = Number(req.user?.sub);

    if (!Number.isInteger(postId) || postId <= 0) {
      return res.status(400).json({ error: "ID da publicação inválido." });
    }

    const result = await interactionService.likePost(userId, postId);

    return res.status(200).json({
      message: result ? "Publicação curtida!" : "Você já curtiu esta publicação.",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao curtir publicação." });
  }
}

export async function unlikePost(req: AuthenticatedRequest, res: Response) {
  try {
    const postId = Number(req.params.postId);
    const userId = Number(req.user?.sub);

    if (!Number.isInteger(postId) || postId <= 0) {
      return res.status(400).json({ error: "ID da publicação inválido." });
    }

    const removed = await interactionService.unlikePost(userId, postId);

    return res.status(200).json({
      message: removed ? "Curtida removida." : "Você ainda não curtiu esta publicação.",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao remover curtida." });
  }
}

export async function getLikeStatus(req: AuthenticatedRequest, res: Response) {
  try {
    const postId = Number(req.params.postId);
    const userId = Number(req.user?.sub);

    if (!Number.isInteger(postId) || postId <= 0) {
      return res.status(400).json({ error: "ID da publicação inválido." });
    }

    const status = await interactionService.getLikeStatus(userId, postId);
    return res.status(200).json(status);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao consultar curtidas." });
  }
}

// FAVORITOS

export async function favoritePost(req: AuthenticatedRequest, res: Response) {
  try {
    const postId = Number(req.params.postId);
    const userId = Number(req.user?.sub);

    if (!Number.isInteger(postId) || postId <= 0) {
      return res.status(400).json({ error: "ID da publicação inválido." });
    }

    const result = await interactionService.favoritePost(userId, postId);

    return res.status(200).json({
      message: result ? "Publicação adicionada aos favoritos!" : "Publicação já está nos favoritos.",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao adicionar aos favoritos." });
  }
}

export async function unfavoritePost(req: AuthenticatedRequest, res: Response) {
  try {
    const postId = Number(req.params.postId);
    const userId = Number(req.user?.sub);

    if (!Number.isInteger(postId) || postId <= 0) {
      return res.status(400).json({ error: "ID da publicação inválido." });
    }

    const removed = await interactionService.unfavoritePost(userId, postId);

    return res.status(200).json({
      message: removed ? "Publicação removida dos favoritos." : "Publicação não estava nos favoritos.",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao remover dos favoritos." });
  }
}

export async function getFavoriteStatus(req: AuthenticatedRequest, res: Response) {
  try {
    const postId = Number(req.params.postId);
    const userId = Number(req.user?.sub);

    if (!Number.isInteger(postId) || postId <= 0) {
      return res.status(400).json({ error: "ID da publicação inválido." });
    }

    const status = await interactionService.getFavoriteStatus(userId, postId);
    return res.status(200).json(status);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao consultar favoritos." });
  }
}