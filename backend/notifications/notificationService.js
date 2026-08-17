const Notification = require('../models/Notification');
const dbMemoryService = require('../services/dbMemoryService');

class NotificationService {
  /**
   * Dispatches system notification to Owner / Customer
   */
  async createNotification({ recipientRole = 'owner', recipientId = 'owner', title, message, type, metadata = {} }) {
    try {
      if (dbMemoryService.isInMemoryMode()) {
        const notif = dbMemoryService.addNotification({
          recipientRole,
          recipientId,
          title,
          message,
          type,
          isRead: false,
          metadata
        });
        return notif;
      }

      const notif = await Notification.create({
        recipientRole,
        recipientId,
        title,
        message,
        type,
        metadata
      });
      return notif;
    } catch (err) {
      console.error('Failed to create notification:', err);
    }
  }
}

module.exports = new NotificationService();
