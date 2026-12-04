// Crée une notification pour un ou plusieurs utilisateurs
const db = require('../config/db');

module.exports = async (userIds, incidentId, message) => {
  const ids = [...new Set(userIds.filter(Boolean))]; // supprime les doublons et les valeurs vides
  for (const id of ids) {
    await db.query(
      'INSERT INTO notifications (user_id, incident_id, message) VALUES ($1, $2, $3)',
      [id, incidentId, message]
    );
  }
};
