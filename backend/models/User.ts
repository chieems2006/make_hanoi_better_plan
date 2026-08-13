import { Schema, model, Document } from 'mongoose';

export type UserRole = 'CITIZEN' | 'STAFF' | 'ADMIN';
export type UserStatus = 'active' | 'inactive' | 'locked';

export interface IUser extends Document {
  fullName: string;
  email: string;
  phone?: string;
  password?: string;
  role: UserRole;
  status: UserStatus;
  departmentId?: string;
  wardIds?: string[];
  avatarUrl?: string;
  consentAccepted?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['CITIZEN', 'STAFF', 'ADMIN'], default: 'CITIZEN' },
    status: { type: String, enum: ['active', 'inactive', 'locked'], default: 'active' },
    departmentId: { type: String },
    wardIds: [{ type: String }],
    avatarUrl: { type: String },
    consentAccepted: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.password;
        return ret;
      },
    },
  }
);

export const User = model<IUser>('User', UserSchema);
