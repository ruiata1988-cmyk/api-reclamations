// Inscription et connexion
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

const createToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

// POST /api/auth/register : tout nouveau compte reçoit le rôle « utilisateur »
exports.register = async (req, res, next) => {
  try {
    const { nom, prenom, email, telephone, password } = req.body;
    if (!nom || !prenom || !email || !password) {
      return res.status(400).json({ message: 'Nom, prénom, e-mail et mot de passe sont obligatoires.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 8 caractères.' });
    }
    if (await User.findByEmail(email.toLowerCase())) {
      return res.status(409).json({ message: 'Cet e-mail est déjà utilisé.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ nom, prenom, email: email.toLowerCase(), telephone, passwordHash });
    res.status(201).json({ message: 'Compte créé avec succès.', token: createToken(user), user });
  } catch (err) { next(err); }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'E-mail et mot de passe obligatoires.' });

    const user = await User.findByEmail(email.toLowerCase());
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: 'E-mail ou mot de passe incorrect.' });
    }
    if (!user.actif) return res.status(403).json({ message: 'Ce compte a été désactivé.' });

    delete user.password_hash;
    res.json({ message: 'Connexion réussie.', token: createToken(user), user });
  } catch (err) { next(err); }
};
