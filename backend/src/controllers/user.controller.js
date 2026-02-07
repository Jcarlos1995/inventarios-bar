import bcrypt from 'bcryptjs';
import { prisma } from '../config/database.js';
import { ROLES, ROLE_LABELS } from '../utils/roles.js';

const SALT_ROUNDS = 10;

const userSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
  createdAt: true,
};

const validRoles = Object.values(ROLES);

export const getUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: userSelect,
      orderBy: { name: 'asc' },
    });
    res.json({ data: users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUser = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: userSelect,
    });
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    res.json({ data: user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createUser = async (req, res) => {
  try {
    const { email, password, name, role } = req.body;

    if (!email?.trim() || !password?.trim() || !name?.trim()) {
      return res.status(400).json({ message: 'Email, contraseña y nombre son obligatorios' });
    }

    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: `Rol inválido. Use: ${validRoles.join(', ')}` });
    }

    const existing = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    if (existing) {
      return res.status(409).json({ message: 'Ya existe un usuario con ese email' });
    }

    const hashedPassword = await bcrypt.hash(password.trim(), SALT_ROUNDS);

    const user = await prisma.user.create({
      data: {
        email: email.trim().toLowerCase(),
        password: hashedPassword,
        name: name.trim(),
        role,
      },
      select: userSelect,
    });

    res.status(201).json({ data: user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { name, role, password, isActive } = req.body;
    const id = req.params.id;

    const data = {};
    if (name !== undefined) data.name = name.trim();
    if (role !== undefined) {
      if (!validRoles.includes(role)) {
        return res.status(400).json({ message: `Rol inválido. Use: ${validRoles.join(', ')}` });
      }
      data.role = role;
    }
    if (isActive !== undefined) data.isActive = Boolean(isActive);
    if (password?.trim()) {
      data.password = await bcrypt.hash(password.trim(), SALT_ROUNDS);
    }

    const user = await prisma.user.update({
      where: { id },
      data,
      select: userSelect,
    });

    res.json({ data: user });
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ message: 'Usuario no encontrado' });
    res.status(500).json({ message: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const id = req.params.id;

    // No permitir eliminar el propio usuario admin
    if (id === req.user.id) {
      return res.status(400).json({ message: 'No puedes desactivar tu propio usuario' });
    }

    await prisma.user.update({
      where: { id },
      data: { isActive: false },
    });

    res.json({ message: 'Usuario desactivado' });
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ message: 'Usuario no encontrado' });
    res.status(500).json({ message: error.message });
  }
};
