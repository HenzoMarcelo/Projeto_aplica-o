import * as commentRepository from "../repositories/comment.repository.js";

export async function listComments(postId: number) {
  return commentRepository.findCommentsByPostId(postId);
}

export async function createComment(
  authorId: number,
  postId: number,
  content: string
) {
  return commentRepository.insertComment(authorId, postId, content);
}

export async function deleteComment(id: number, authorId: number) {
  return commentRepository.deleteComment(id, authorId);
}