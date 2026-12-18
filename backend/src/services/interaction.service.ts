import * as interactionRepository from "../repositories/interaction.repository.js";

export async function likePost(userId: number, postId: number) {
  return interactionRepository.addLike(userId, postId);
}

export async function unlikePost(userId: number, postId: number) {
  return interactionRepository.removeLike(userId, postId);
}

export async function getLikeStatus(userId: number, postId: number) {
  return interactionRepository.getLikeStatus(userId, postId);
}

export async function favoritePost(userId: number, postId: number) {
  return interactionRepository.addFavorite(userId, postId);
}

export async function unfavoritePost(userId: number, postId: number) {
  return interactionRepository.removeFavorite(userId, postId);
}

export async function getFavoriteStatus(userId: number, postId: number) {
  return interactionRepository.getFavoriteStatus(userId, postId);
}