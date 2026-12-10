import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, name: user.name, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export async function registerUser({ email, name, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim();
  const rawPassword = String(password || '');

  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    throw createHttpError(400, 'Укажите корректный email');
  }
  if (cleanName.length < 2) {
    throw createHttpError(400, 'Имя должно содержать минимум 2 символа');
  }
  if (rawPassword.length < 6) {
    throw createHttpError(400, 'Пароль должен содержать минимум 6 символов');
  }

  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    throw createHttpError(409, 'Пользователь с таким email уже зарегистрирован');
  }

  const passwordHash = await bcrypt.hash(rawPassword, 10);

  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      name: cleanName,
      passwordHash,
      role: 'user',
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
    },
  });

  const token = signToken(user);
  return { user, token };
}

export async function loginUser({ email, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');

  if (!normalizedEmail || !rawPassword) {
    throw createHttpError(400, 'Необходимо указать email и пароль');
  }

  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (!user) {
    throw createHttpError(401, 'Неверный email или пароль');
  }

  const isValid = await bcrypt.compare(rawPassword, user.passwordHash);
  if (!isValid) {
    throw createHttpError(401, 'Неверный email или пароль');
  }

  const safeUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt,
  };

  const token = signToken(safeUser);
  return { user: safeUser, token };
}

export async function getCurrentUser(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
    },
  });
  if (!user) {
    throw createHttpError(404, 'Пользователь не найден');
  }
  return user;
}
