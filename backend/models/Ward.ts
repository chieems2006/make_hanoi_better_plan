import { Schema, model, Document } from 'mongoose';

export interface IWard extends Document {
  code: string;
  name: string;
  district: string;
}

const WardSchema = new Schema<IWard>(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    district: { type: String, required: true },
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

export const Ward = model<IWard>('Ward', WardSchema);
