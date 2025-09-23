import { z } from "zod";
import { numericField, stringField } from "../middleware/validateMiddleware";


export const createNotificationSchema = z.object({

      id: numericField("Notification ID", false),
      recieverType: stringField("Receiver Type", true),
      recieverId: numericField("Receiver ID", true),
      notificationTitle: stringField("Notification Title", false),
      notificationDescription: stringField("Notification Description", false),
      notificationType: stringField("Notification Type", false),
      senderType: stringField("Sender Type", false),
      senderId: numericField("Sender ID", false),
});