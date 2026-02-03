import AuditLog from '../models/auditLog.model.js';

/**
 * Service pour enregistrer les actions importantes dans la base de données
 * On ajoute "export" juste avant "const"
 */
export const logAction = async ({ action, userId, entityType, entityId, details }) => {
  try {
    await AuditLog.create({
      action,
      userId: userId || undefined,
      entityType,
      entityId: entityId || undefined,
      details: details || {},
    });
  } catch (err) {
    console.error('Failed to write audit log:', err.message);
  }
};

// Tu peux garder ceci pour la compatibilité, mais c'est l'export du haut qui compte
export default { logAction };