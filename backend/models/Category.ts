import { Schema, model, Document } from 'mongoose';

export interface ICategory extends Document {
  code: string;
  name: string;
  description?: string;
  icon?: string;
  slaHours?: number;
}

const CategorySchema = new Schema<ICategory>(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String },
    icon: { type: String },
    slaHours: { type: Number, default: 48 },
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

export const Category = model<ICategory>('Category', CategorySchema);
