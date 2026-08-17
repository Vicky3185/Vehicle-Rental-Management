const Notification = require('../models/Notification');
const dbMemoryService = require('../services/dbMemoryService');

// @desc Get Notifications
// @route GET /api/notifications
exports.getNotifications = async (req, res, next) => {
  try {
    if (dbMemoryService.isInMemoryMode()) {
      const list = dbMemoryService.getNotifications();
      return res.json({
        success: true,
        notifications: list
      });
    }

    const notifications = await Notification.find({ recipientRole: 'owner' }).sort({ createdAt: -1 }).limit(20);
    res.json({
      success: true,
      notifications
    });
  } catch (err) {
    next(err);
  }
};

// @desc Mark Notification as Read
// @route PATCH /api/notifications/:id/read
exports.markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (dbMemoryService.isInMemoryMode()) {
      const notifs = dbMemoryService.getNotifications();
      const n = notifs.find(item => item._id === id);
      if (n) n.isRead = true;
      return res.json({ success: true, message: 'Notification marked as read' });
    }

    await Notification.findByIdAndUpdate(id, { isRead: true });
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (err) {
    next(err);
  }
};
