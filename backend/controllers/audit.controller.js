import AuditLog from '../models/auditLog.model.js';

/**
 * Liste les 500 derniers logs d'audit avec les détails de l'utilisateur
 */
// Ajoute "export" ici
export const listAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 }) 
      .limit(500);

    return res.json(logs);
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching audit logs', error: error.message });
  }
};

//  Supprime l'export default
// export default { listAuditLogs };