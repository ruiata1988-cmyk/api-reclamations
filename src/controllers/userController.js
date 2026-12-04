// Gestion des profils (tous les rôles) et des utilisateurs (administrateur)
const bcrypt = require('bcrypt');
const User = require('../models/userModel');

const ROLES = ['admin', 'superviseur', 'technicien', 'utilisateur'];

// GET /api/users/me
exports.me = async (req, res, next) => {
  try { res.json(await User.findById(req.user.id)); } catch (err) { next(err); }
};

// PUT /api/users/me
exports.updateMe = async (req, res, next) => {
  try {
    const { nom, prenom, telephone } = req.body;
    if (!nom || !prenom) return res.status(400).json({ message: 'Le nom et le prénom sont obligatoires.' });
    res.json({ message: 'Profil mis à jour.', user: await User.updateProfile(req.user.id, { nom, prenom, telephone }) });
  } catch (err) { next(err); }
};

// PUT /api/users/me/password
exports.changePassword = async (req, res, next) => {
  try {
    const { ancien, nouveau } = req.body;
    if (!ancien || !nouveau || nouveau.length < 8) {
      return res.status(400).json({ message: 'Ancien et nouveau mot de passe requis (8 caractères minimum).' });
    }
    const { password_hash } = await User.findHashById(req.user.id);
    if (!(await bcrypt.compare(ancien, password_hash))) {
      return res.status(401).json({ message: 'Ancien mot de passe incorrect.' });
    }
    await User.updatePassword(req.user.id, await bcrypt.hash(nouveau, 10));
    res.json({ message: 'Mot de passe modifié.' });
  } catch (err) { next(err); }
};

// GET /api/users?role=technicien  (admin, superviseur)
exports.list = async (req, res, next) => {
  try { res.json(await User.findAll(req.query.role)); } catch (err) { next(err); }
};

// GET /api/users/:id  (admin, superviseur)
exports.getOne = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable.' });
    res.json(user);
  } catch (err) { next(err); }
};

// POST /api/users  (admin) : création d'un compte avec un rôle précis
exports.create = async (req, res, next) => {
  try {
    const { nom, prenom, email, telephone, password, role } = req.body;
    if (!nom || !prenom || !email || !password || !ROLES.includes(role)) {
      return res.status(400).json({ message: `Champs obligatoires manquants ou rôle invalide (${ROLES.join(', ')}).` });
    }
    if (await User.findByEmail(email.toLowerCase())) return res.status(409).json({ message: 'Cet e-mail est déjà utilisé.' });
    const user = await User.create({
      nom, prenom, email: email.toLowerCase(), telephone, role, passwordHash: await bcrypt.hash(password, 10),
    });
    res.status(201).json({ message: 'Compte créé.', user });
  } catch (err) { next(err); }
};

// PATCH /api/users/:id/role  (admin)
exports.changeRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!ROLES.includes(role)) return res.status(400).json({ message: `Rôle invalide (${ROLES.join(', ')}).` });
    if (Number(req.params.id) === req.user.id) {
      return res.status(400).json({ message: 'Vous ne pouvez pas modifier votre propre rôle.' });
    }
    const user = await User.updateRole(req.params.id, role);
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable.' });
    res.json({ message: 'Rôle modifié.', user });
  } catch (err) { next(err); }
};

// PATCH /api/users/:id/status  (admin) : activer ou désactiver un compte
exports.changeStatus = async (req, res, next) => {
  try {
    if (typeof req.body.actif !== 'boolean') return res.status(400).json({ message: 'Le champ « actif » doit valoir true ou false.' });
    if (Number(req.params.id) === req.user.id) {
      return res.status(400).json({ message: 'Vous ne pouvez pas désactiver votre propre compte.' });
    }
    const user = await User.updateStatus(req.params.id, req.body.actif);
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable.' });
    res.json({ message: req.body.actif ? 'Compte activé.' : 'Compte désactivé.', user });
  } catch (err) { next(err); }
};
