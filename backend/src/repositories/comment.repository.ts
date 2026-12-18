import { pool } from "../db.js";

export async function findCommentsByPostId(postId: number) {
  const result = await pool.query(
    `SELECT
        c.id,
        c.author_id,
        c.post_id,
        c.content,
        c.created_at,
        u.username,
        u.profile_image
     FROM comments c
     JOIN users u ON u.id = c.author_id
     WHERE c.post_id = $1
     ORDER BY c.created_at ASC`,
    [postId]
  );

  return result.rows;
}

export async function insertComment(
  authorId: number,
  postId: number,
  content: string
) {
  const result = await pool.query(
    `INSERT INTO comments (author_id, post_id, content)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [authorId, postId, content]
  );

  return result.rows[0];
}

export async function deleteComment(id: number, authorId: number) {
  const result = await pool.query(
    `DELETE FROM comments
     WHERE id = $1 AND author_id = $2
     RETURNING id`,
    [id, authorId]
  );

  return result.rowCount !== null && result.rowCount > 0;
}