import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { registerUser, loginUser } from '../services/auth.service';

export async function register(req: Request, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  try {
    const user = await registerUser(req.body);
    res.status(201).json({ message: 'User registered successfully.', user });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'EMAIL_TAKEN') {
      res.status(409).json({ message: 'Email is already registered.' });
      return;
    }
    res.status(500).json({ message: 'Internal server error.' });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  try {
    const token = await loginUser(req.body);
    res.status(200).json({ message: 'Login successful.', token });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'INVALID_CREDENTIALS') {
      res.status(401).json({ message: 'Invalid email or password.' });
      return;
    }
    res.status(500).json({ message: 'Internal server error.' });
  }
}
