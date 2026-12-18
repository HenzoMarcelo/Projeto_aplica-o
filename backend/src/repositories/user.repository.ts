import { pool } from "../db.js";

export interface User {
  id: number;
  username: string;
  email: string;
  password: string;
}

export async function findUserByEmail(
  email: string
): Promise<User | null> {
  const result = await pool.query<User>(
    `SELECT id, username, email, password
     FROM users
     WHERE email = $1`,
    [email]
  );

  return result.rows[0] ?? null;
}

export async function createUser(
  username: string,
  email: string,
  passwordHash: string
): Promise<Omit<User, "password">> {
  const result = await pool.query<User>(
    `INSERT INTO users (username, email, password)
     VALUES ($1, $2, $3)
     RETURNING id, username, email`,
    [username, email, passwordHash]
  );

  return result.rows[0];
}

export async function findUserById(userId: number) {
  const result = await pool.query(
    `SELECT id, username, email, profile_image, bio, created_at
     FROM users
     WHERE id = $1`,
    [userId]
  );

  return result.rows[0] ?? null;
}

export async function updateUserProfile(
  userId: number,
  username: string,
  bio: string | null,
  profileImage: string | null
) {
  const result = await pool.query(
    `UPDATE users
     SET username = $1,
         bio = $2,
         profile_image = $3
     WHERE id = $4
     RETURNING id, username, email, profile_image, bio, created_at`,
    [username, bio, profileImage, userId]
  );

  return result.rows[0] ?? null;
}