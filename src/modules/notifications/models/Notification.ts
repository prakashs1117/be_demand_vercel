import mongoose, { Schema } from 'mongoose';
import { INotification } from '@shared/interfaces';
import { formatDistanceToNow } from 'date-fns';

const notificationSchema = new Schema<INotification>(
  {
    userId: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ['approval', 'chat', 'request', 'system'],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
    linkTo: { type: String, default: '' },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      virtuals: false,
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;

        // Relative time string: "10 min ago", "Yesterday", etc.
        if (ret.createdAt) {
          ret.time = formatDistanceToNow(new Date(ret.createdAt), { addSuffix: true });
          delete ret.createdAt;
        }

        return ret;
      },
    },
  }
);

notificationSchema.index({ userId: 1, createdAt: -1 });

const Notification = mongoose.model<INotification>('Notification', notificationSchema);
export default Notification;
