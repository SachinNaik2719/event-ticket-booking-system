import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prismaClient';
import { AuthPayload } from '../types';

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

/**
 * Registers a new user. Throws if the email is already taken.
 */
export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new Error('EMAIL_TAKEN');
  }

  const hashedPassword = await bcrypt.hash(input.password, 10);
  const user = await prisma.user.create({
    data: {
      email: input.email,
      password: hashedPassword,
      name: input.name,
      role: 'user',
    },
  });

  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

/**
 * Validates credentials and returns a signed JWT on success.
 * Throws if the email is not found or the password is wrong.
 */
export async function loginUser(input: LoginInput): Promise<string> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) {
    throw new Error('INVALID_CREDENTIALS');
  }

  const passwordMatch = await bcrypt.compare(input.password, user.password);
  if (!passwordMatch) {
    throw new Error('INVALID_CREDENTIALS');
  }

  const payload: AuthPayload = { userId: user.id, email: user.email, role: user.role };
  const secret = process.env.JWT_SECRET as string;
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  const token = jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions);
  return token;
}
