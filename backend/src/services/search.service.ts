import * as searchRepository from "../repositories/search.repository.js";

export async function search(query: string) {
  const normalizedQuery = query.trim();

  if (!normalizedQuery) {
    throw new Error("Digite algo para pesquisar.");
  }

  if (normalizedQuery.length > 100) {
    throw new Error("A pesquisa deve ter no máximo 100 caracteres.");
  }

  const [posts, users] = await Promise.all([
    searchRepository.findPostsBySearch(normalizedQuery),
    searchRepository.findUsersBySearch(normalizedQuery),
  ]);

  return {
    posts,
    users,
  };
}