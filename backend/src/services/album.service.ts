import * as albumRepository from "../repositories/album.repository.js";

export async function createAlbum(
  userId: number,
  name: string,
  description: string | null
) {
  return albumRepository.createAlbum(userId, name, description);
}

export async function getUserAlbums(userId: number) {
  return albumRepository.findAlbumsByUser(userId);
}

export async function getAlbumById(id: number, userId: number) {
  return albumRepository.findAlbumById(id, userId);
}

export async function updateAlbum(
  id: number,
  userId: number,
  name: string,
  description: string | null
) {
  return albumRepository.updateAlbum(id, userId, name, description);
}

export async function deleteAlbum(id: number, userId: number) {
  return albumRepository.deleteAlbum(id, userId);
}

export async function addPostToAlbum(
  albumId: number,
  postId: number,
  userId: number
) {
  return albumRepository.addPostToAlbum(albumId, postId, userId);
}

export async function getAlbumPosts(
  albumId: number,
  userId: number
) {
  return albumRepository.findAlbumPosts(albumId, userId);
}

export async function removePostFromAlbum(
  albumId: number,
  postId: number,
  userId: number
) {
  return albumRepository.removePostFromAlbum(albumId, postId, userId);
}