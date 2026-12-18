import { generateNextId } from '../utils/idGenerator.js';
import { nowIsoTimestamp } from '../utils/dateHelpers.js';

export function createNotification(notifications, { userId, message, type, relatedRecordId }) {
  const nextId = generateNextId('NTF', notifications, 1001);
  const newItem = {
    id: nextId,
    userId,
    message,
    type,
    relatedRecordId: relatedRecordId || null,
    isRead: false,
    createdDate: nowIsoTimestamp()
  };
  return [newItem, ...notifications];
}

export function markNotificationRead(notifications, notificationId) {
  return notifications.map((n) =>
    n.id === notificationId ? { ...n, isRead: true } : n
  );
}

export function markAllNotificationsRead(notifications, userId) {
  return notifications.map((n) =>
    n.userId === userId ? { ...n, isRead: true } : n
  );
}
