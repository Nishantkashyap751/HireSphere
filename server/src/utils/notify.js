import Notification from '../models/Notification.js';
import User from '../models/User.js';

export async function notifyUser(req, userId, message, type = 'general') {
  if (!userId) return;
  const notification = await Notification.create({ userId, message, type });
  const io = req.app.get('io');
  if (io) io.emit('notification', notification);
}

export async function notifyAdmins(req, message, type = 'general') {
  const admins = await User.find({ role: 'admin' }).select('_id');
  await Promise.all(admins.map((a) => notifyUser(req, a._id, message, type)));
}

