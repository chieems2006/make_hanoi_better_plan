import { Schema, model, Document } from 'mongoose';

export interface IMessage extends Document {
  reportId: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  content: string;
  isInternal: boolean;
  createdAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    reportId: { type: String, required: true, index: true },
    senderId: { type: String, required: true },
    senderName: { type: String, required: true },
    senderRole: { type: String, required: true },
    content: { type: String, required: true },
    isInternal: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Message = model<IMessage>('Message', MessageSchema);
