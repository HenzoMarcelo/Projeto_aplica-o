import { pool } from "../db.js";

export async function createAlbum(
  userId: number,
  name: string,
  description: string | null
) {
  const result = await pool.query(
    `INSERT INTO albums (user_id, name, description)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [userId, name, description]
  );

  return result.rows[0];
}

export async function findAlbumsByUser(userId: number) {
  const result = await pool.query(
    `SELECT a.*,
            COUNT(ap.post_id)::int AS total_posts
     FROM albums a
     LEFT JOIN album_posts ap ON ap.album_id = a.id
     WHERE a.user_id = $1
     GROUP BY a.id
     ORDER BY a.created_at DESC`,
    [userId]
  );

  return result.rows;
}

export async function findAlbumById(id: number, userId: number) {
  const result = await pool.query(
    `SELECT *
     FROM albums
     WHERE id = $1 AND user_id = $2`,
    [id, userId]
  );

  return result.rows[0] ?? null;
}

export async function updateAlbum(
  id: number,
  userId: number,
  name: string,
  description: string | null
) {
  const result = await pool.query(
    `UPDATE albums
     SET name = $1, description = $2
     WHERE id = $3 AND user_id = $4
     RETURNING *`,
    [name, description, id, userId]
  );

  return result.rows[0] ?? null;
}

export async function deleteAlbum(id: number, userId: number) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const album = await client.query(
      `SELECT id
       FROM albums
       WHERE id = $1 AND user_id = $2
       FOR UPDATE`,
      [id, userId]
    );

    if (album.rowCount === 0) {
      await client.query("ROLLBACK");
      return false;
    }

    await client.query(
      "DELETE FROM album_posts WHERE album_id = $1",
      [id]
    );

    await client.query(
      "DELETE FROM album_favorites WHERE album_id = $1",
      [id]
    );

    await client.query(
      "DELETE FROM albums WHERE id = $1 AND user_id = $2",
      [id, userId]
    );

    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function addPostToAlbum(
  albumId: number,
  postId: number,
  userId: number
) {
  const album = await pool.query(
    `SELECT id FROM albums
     WHERE id = $1 AND user_id = $2`,
    [albumId, userId]
  );

  if (album.rowCount === 0) {
    return null;
  }

  const post = await pool.query(
    `SELECT id FROM posts WHERE id = $1`,
    [postId]
  );

  if (post.rowCount === 0) {
    return null;
  }

  const result = await pool.query(
    `INSERT INTO album_posts (album_id, post_id)
     VALUES ($1, $2)
     ON CONFLICT (album_id, post_id) DO NOTHING
     RETURNING *`,
    [albumId, postId]
  );

  return result.rows[0] ?? false;
}

export async function findAlbumPosts(
  albumId: number,
  userId: number
) {
  const result = await pool.query(
    `SELECT p.id, p.author_id, p.title, p.description,
            p.image, p.created_at, p.updated_at, u.username
     FROM album_posts ap
     JOIN albums a ON a.id = ap.album_id
     JOIN posts p ON p.id = ap.post_id
     JOIN users u ON u.id = p.author_id
     WHERE a.id = $1 AND a.user_id = $2
     ORDER BY p.created_at DESC`,
    [albumId, userId]
  );

  return result.rows;
}

export async function removePostFromAlbum(
  albumId: number,
  postId: number,
  userId: number
) {
  const result = await pool.query(
    `DELETE FROM album_posts ap
     USING albums a
     WHERE ap.album_id = a.id
       AND ap.album_id = $1
       AND ap.post_id = $2
       AND a.user_id = $3
     RETURNING ap.post_id`,
    [albumId, postId, userId]
  );

  return result.rowCount !== null && result.rowCount > 0;
}