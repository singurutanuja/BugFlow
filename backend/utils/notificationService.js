
const Notification = require("../models/Notification");

const createNotification = async ({
  recipient,
  sender = null,
  issue = null,
  type,
  message
}) => {
  try {
    if (!recipient) return null;

    const notification = await Notification.create({
      recipient,
      sender,
      issue,
      type,
      message
    });

    return notification;

  } catch (error) {
    console.error("Notification creation failed:", error.message);
    return null;
  }
};

module.exports = { createNotification };
