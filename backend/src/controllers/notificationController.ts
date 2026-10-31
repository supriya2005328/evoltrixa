import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { Notification } from '../models/Notification.js';

export class NotificationController {
  public static async getNotifications(req: AuthRequest, res: Response): Promise<void> {
    const notifications = await Notification.find({ studentId: req.user!._id }).sort({ createdAt: -1 }).limit(30);
    const unreadCount = await Notification.countDocuments({ studentId: req.user!._id, read: false });

    res.status(200).json({ success: true, count: notifications.length, unreadCount, notifications });
  }

  public static async markAsRead(req: AuthRequest, res: Response): Promise<void> {
    const { id } = req.params;
    await Notification.findOneAndUpdate({ _id: id, studentId: req.user!._id }, { read: true });
    res.status(200).json({ success: true, message: 'Notification marked as read' });
  }

  public static async markAllAsRead(req: AuthRequest, res: Response): Promise<void> {
    await Notification.updateMany({ studentId: req.user!._id, read: false }, { read: true });
    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  }
}
