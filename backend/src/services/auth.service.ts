import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import {
  createUser,
  findUserByEmail,
  findUserById,
  updateUserProfile,
} from "../repositories/user.repository.js";

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("A variável JWT_SECRET não foi configurada.");
  }

  return secret;
}

export async function register(
  username: string,
  email: string,
  password: string
) {
  if (!username.trim() || !email.trim() || !password) {
    throw new Error("Preencha todos os campos obrigatórios.");
  }

  if (password.length < 8) {
    throw new Error("A senha deve ter pelo menos 8 caracteres.");
  }

  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new Error("Este e-mail já está cadastrado.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  return createUser(username.trim(), email.trim(), passwordHash);
}

export async function login(email: string, password: string) {
  if (!email.trim() || !password) {
    throw new Error("Informe o e-mail e a senha.");
  }

  const user = await findUserByEmail(email.trim());

  if (!user) {
    throw new Error("E-mail ou senha incorretos.");
  }

  const passwordIsValid = await bcrypt.compare(password, user.password);

  if (!passwordIsValid) {
    throw new Error("E-mail ou senha incorretos.");
  }

  const token = jwt.sign(
    { sub: String(user.id), username: user.username },
    getJwtSecret(),
    { expiresIn: "1h" }
  );

  return {
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
    },
    token,
  };
}

export async function getProfile(userId: number) {
  const user = await findUserById(userId);

  if (!user) {
    throw new Error("Usuário não encontrado.");
  }

  return user;
}

export async function editProfile(
  userId: number,
  username: string,
  bio: string | null,
  profileImage: string | null
) {
  if (!username?.trim()) {
    throw new Error("O nome de usuário é obrigatório.");
  }

  if (username.trim().length > 50) {
    throw new Error("O nome de usuário deve ter no máximo 50 caracteres.");
  }

  const user = await updateUserProfile(
    userId,
    username.trim(),
    bio?.trim() || null,
    profileImage?.trim() || null
  );

  if (!user) {
    throw new Error("Usuário não encontrado.");
  }

  return user;
}