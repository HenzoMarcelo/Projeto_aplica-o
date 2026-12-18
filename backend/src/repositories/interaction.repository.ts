import { pool } from "../db.js";

// CURTIDAS

export async function addLike(userId: number, postId: number) {
  const result = await pool.query(
    `INSERT INTO likes (user_id, post_id)
     VALUES ($1, $2)
     ON CONFLICT (user_id, post_id) DO NOTHING
     RETURNING *`,
    [userId, postId]
  );

  return result.rows[0] ?? null;
}

export async function removeLike(userId: number, postId: number) {
  const result = await pool.query(
    `DELETE FROM likes
     WHERE user_id = $1 AND post_id = $2
     RETURNING *`,
    [userId, postId]
  );

  return result.rowCount !== null && result.rowCount > 0;
}

export async function getLikeStatus(userId: number, postId: number) {
  const result = await pool.query(
    `SELECT
       COUNT(*)::int AS total,
       BOOL_OR(user_id = $1) AS liked
     FROM likes
     WHERE post_id = $2`,
    [userId, postId]
  );

  return result.rows[0];
}

// FAVORITOS

export async function addFavorite(userId: number, postId: number) {
  const result = await pool.query(
    `INSERT INTO favorites (user_id, post_id)
     VALUES ($1, $2)
     ON CONFLICT (user_id, post_id) DO NOTHING
     RETURNING *`,
    [userId, postId]
  );

  return result.rows[0] ?? null;
}

export async function removeFavorite(userId: number, postId: number) {
  const result = await pool.query(
    `DELETE FROM favorites
     WHERE user_id = $1 AND post_id = $2
     RETURNING *`,
    [userId, postId]
  );

  return result.rowCount !== null && result.rowCount > 0;
}

export async function getFavoriteStatus(userId: number, postId: number) {
  const result = await pool.query(
    `SELECT EXISTS (
       SELECT 1 FROM favorites
       WHERE user_id = $1 AND post_id = $2
     ) AS favorited`,
    [userId, postId]
  );

  return result.rows[0];
}