import User from '../models/user.model.js';
import { hashPassword } from '../utils/hashPassword.js';
import { logAction } from '../services/audit.service.js';

// ✅ Ajoute "export" ici
export const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    // ... reste du code identique
    const hashed = await hashPassword(password);
    const user = await User.create({ name, email, password: hashed, role: role || 'USER' });

    if (req.user) {
      await logAction({
        action: 'CREATE_USER',
        userId: req.user._id,
        entityType: 'User',
        entityId: user._id,
        details: { name: user.name, email: user.email, role: user.role },
      });
    }

    return res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

// ✅ Ajoute "export" ici
export const listUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

// ❌ Supprime ou commente cette ligne :
// export default { createUser, listUsers };