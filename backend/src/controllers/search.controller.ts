import type { Request, Response } from "express";
import * as searchService from "../services/search.service.js";

export async function search(req: Request, res: Response) {
  try {
    const query = req.query.q;

    if (typeof query !== "string") {
      return res.status(400).json({
        message: "Informe um termo para pesquisar.",
      });
    }

    const results = await searchService.search(query);

    return res.status(200).json(results);
  } catch (error) {
    if (error instanceof Error) {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Erro interno ao realizar a pesquisa.",
    });
  }
}