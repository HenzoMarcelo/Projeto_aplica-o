import type { Response } from "express";
import type { AuthenticatedRequest } from "../middlewares/auth.middleware.js";
import * as commentService from "../services/comment.service.js";

export async function listComments(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const postId = Number(req.params.postId);

    if (!Number.isInteger(postId) || postId <= 0) {
      return res.status(400).json({ error: "ID da publicação inválido." });
    }

    const comments = await commentService.listComments(postId);
    return res.json(comments);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao listar comentários." });
  }
}

export async function createComment(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const postId = Number(req.params.postId);
    const authorId = Number(req.user?.sub);
    const { content } = req.body;

    if (!Number.isInteger(postId) || postId <= 0) {
      return res.status(400).json({ error: "ID da publicação inválido." });
    }

    if (typeof content !== "string" || !content.trim()) {
      return res.status(400).json({ error: "O comentário não pode estar vazio." });
    }

    const comment = await commentService.createComment(
      authorId,
      postId,
      content.trim()
    );

    return res.status(201).json(comment);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao criar comentário." });
  }
}

export async function deleteComment(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const id = Number(req.params.id);
    const authorId = Number(req.user?.sub);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "ID do comentário inválido." });
    }

    const deleted = await commentService.deleteComment(id, authorId);

    if (!deleted) {
      return res.status(404).json({
        error: "Comentário não encontrado ou você não é o autor.",
      });
    }

    return res.status(204).send();
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao excluir comentário." });
  }
}