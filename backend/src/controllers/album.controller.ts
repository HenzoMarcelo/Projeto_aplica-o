import type { Response } from "express";
import type { AuthenticatedRequest } from "../middlewares/auth.middleware.js";
import * as albumService from "../services/album.service.js";

export async function createAlbum(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = Number(req.user?.sub);
    const { name, description } = req.body;

    if (!name || typeof name !== "string") {
      return res.status(400).json({
        message: "O nome do álbum é obrigatório."
      });
    }

    const album = await albumService.createAlbum(
      userId,
      name.trim(),
      description ?? null
    );

    return res.status(201).json({
      message: "Álbum criado com sucesso!",
      album
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Erro ao criar álbum."
    });
  }
}

export async function getUserAlbums(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = Number(req.user?.sub);
    const albums = await albumService.getUserAlbums(userId);

    return res.status(200).json(albums);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Erro ao buscar álbuns."
    });
  }
}

export async function getAlbumById(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = Number(req.user?.sub);
    const albumId = Number(req.params.id);

    if (!Number.isInteger(albumId) || albumId <= 0) {
      return res.status(400).json({
        message: "ID de álbum inválido."
      });
    }

    const album = await albumService.getAlbumById(albumId, userId);

    if (!album) {
      return res.status(404).json({
        message: "Álbum não encontrado."
      });
    }

    return res.status(200).json(album);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Erro ao buscar álbum."
    });
  }
}

export async function updateAlbum(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = Number(req.user?.sub);
    const albumId = Number(req.params.id);
    const { name, description } = req.body;

    if (!Number.isInteger(albumId) || albumId <= 0) {
      return res.status(400).json({
        message: "ID de álbum inválido."
      });
    }

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "O nome do álbum é obrigatório."
      });
    }

    const album = await albumService.updateAlbum(
      albumId,
      userId,
      name.trim(),
      description ?? null
    );

    if (!album) {
      return res.status(404).json({
        message: "Álbum não encontrado."
      });
    }

    return res.status(200).json({
      message: "Álbum atualizado com sucesso!",
      album
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Erro ao atualizar álbum."
    });
  }
}

export async function deleteAlbum(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = Number(req.user?.sub);
    const albumId = Number(req.params.id);

    if (!Number.isInteger(albumId) || albumId <= 0) {
      return res.status(400).json({
        message: "ID de álbum inválido."
      });
    }

    const deleted = await albumService.deleteAlbum(albumId, userId);

    if (!deleted) {
      return res.status(404).json({
        message: "Álbum não encontrado."
      });
    }

    return res.status(200).json({
      message: "Álbum excluído com sucesso!"
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Erro ao excluir álbum."
    });
  }
}

export async function addPostToAlbum(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = Number(req.user?.sub);
    const albumId = Number(req.params.id);
    const postId = Number(req.body.postId);

    if (
      !Number.isInteger(albumId) || albumId <= 0 ||
      !Number.isInteger(postId) || postId <= 0
    ) {
      return res.status(400).json({
        message: "ID do álbum ou da publicação inválido."
      });
    }

    const result = await albumService.addPostToAlbum(
      albumId,
      postId,
      userId
    );

    if (result === null) {
      return res.status(404).json({
        message: "Álbum ou publicação não encontrado."
      });
    }

    if (result === false) {
      return res.status(409).json({
        message: "Esta publicação já está no álbum."
      });
    }

    return res.status(201).json({
      message: "Publicação adicionada ao álbum!",
      relation: result
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Erro ao adicionar publicação ao álbum."
    });
  }
}

export async function getAlbumPosts(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = Number(req.user?.sub);
    const albumId = Number(req.params.id);

    if (!Number.isInteger(albumId) || albumId <= 0) {
      return res.status(400).json({
        message: "ID do álbum inválido."
      });
    }

    const album = await albumService.getAlbumById(albumId, userId);

    if (!album) {
      return res.status(404).json({
        message: "Álbum não encontrado."
      });
    }

    const posts = await albumService.getAlbumPosts(albumId, userId);

    return res.status(200).json(posts);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Erro ao buscar publicações do álbum."
    });
  }
}

export async function removePostFromAlbum(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = Number(req.user?.sub);
    const albumId = Number(req.params.id);
    const postId = Number(req.params.postId);

    if (
      !Number.isInteger(albumId) || albumId <= 0 ||
      !Number.isInteger(postId) || postId <= 0
    ) {
      return res.status(400).json({
        message: "ID do álbum ou da publicação inválido."
      });
    }

    const removed = await albumService.removePostFromAlbum(
      albumId,
      postId,
      userId
    );

    if (!removed) {
      return res.status(404).json({
        message: "Relação entre álbum e publicação não encontrada."
      });
    }

    return res.status(200).json({
      message: "Publicação removida do álbum!"
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Erro ao remover publicação do álbum."
    });
  }
}