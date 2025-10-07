import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import { generateToken } from '../utils/generateToken';

export const register = async (req: Request, res: Response) => {
  const { name, email, password, phone, address, avatar } = req.body;
  const existingUser = await User.findOne({ email });
  if (existingUser) return res.status(400).json({ message: 'Email already exists' });

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    phone,
    address,
    avatar
  });

  res.status(201).json({ token: generateToken(user._id.toString()) });
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !user.password) return res.status(400).json({ message: 'Invalid credentials' });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

  res.json({ token: generateToken(user._id.toString()) });
};

export const getProfile = async (req: Request, res: Response) => {
  res.json((req as any).user);
};

export const updateProfile = async (req: Request, res: Response) => {
  const user = await User.findById((req as any).user._id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const fields = ['name', 'phone', 'address', 'avatar'];
  fields.forEach(field => {
    if (req.body[field] !== undefined) user[field] = req.body[field];
  });
  await user.save();
  res.json(user);
};