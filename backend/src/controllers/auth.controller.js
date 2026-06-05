import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env.js';
import { store } from '../data/store.js';

const registerSchema = z.object({
  name: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres'),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres')
});

const loginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres')
});

export async function register(req, res) {
  try {
    const data = registerSchema.parse(req.body);
    const exists = store.users.find((user) => user.email === data.email);

    if (exists) {
      return res.status(409).json({ error: 'E-mail já cadastrado' });
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = {
      id: crypto.randomUUID(),
      name: data.name,
      email: data.email,
      passwordHash,
      createdAt: new Date().toISOString()
    };

    store.users.push(user);
    store.save();

    return res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email
    });
  } catch (error) {
    if (error?.issues) {
      return res.status(400).json({ error: error.issues[0].message });
    }

    return res.status(500).json({ error: 'Erro ao criar conta' });
  }
}

export async function login(req, res) {
  try {
    const data = loginSchema.parse(req.body);
    const user = store.users.find((item) => item.email === data.email);

    if (!user) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const passwordMatches = await bcrypt.compare(data.password, user.passwordHash);

    if (!passwordMatches) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const token = jwt.sign(
      {
        sub: user.id,
        name: user.name,
        email: user.email
      },
      env.jwtSecret,
      { expiresIn: '7d' }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    if (error?.issues) {
      return res.status(400).json({ error: error.issues[0].message });
    }

    return res.status(500).json({ error: 'Erro ao fazer login' });
  }
}

export async function me(req, res) {
  return res.json({ user: req.user });
}