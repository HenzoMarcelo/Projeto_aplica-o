import { pool } from "../db.js";

export async function findPostsBySearch(query: string) {
  const result = await pool.query(
    `
    SELECT
      p.id,
      p.author_id,
      p.title,
      p.description,
      p.image,
      p.created_at,
      u.username,
      u.profile_image
    FROM posts p
    JOIN users u ON u.id = p.author_id
    WHERE
      p.title ILIKE $1
      OR p.description ILIKE $1
    ORDER BY p.created_at DESC
    LIMIT 30
    `,
    [`%${query}%`]
  );

  return result.rows;
}

export async function findUsersBySearch(query: string) {
  const result = await pool.query(
    `
    SELECT
      id,
      username,
      profile_image,
      bio
    FROM users
    WHERE username ILIKE $1
    ORDER BY username ASC
    LIMIT 20
    `,
    [`%${query}%`]
  );

  return result.rows;
}