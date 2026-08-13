import { Schema, model, Document } from 'mongoose';

export type ReportStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'duplicate'
  | 'in_progress'
  | 'resolved'
  | 'rework'
  | 'closed';

export type ReportPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface IReportLocation {
  latitude: number;
  longitude: number;
  accuracyMeters?: number;
}

export interface IReportImage {
  id: string;
  url: string;
  thumbnailUrl?: string;
  alt?: string;
  caption?: string;
}

export interface ITimelineEvent {
  id: string;
  type: string;
  actorName: string;
  actorRole: string;
  note?: string;
  createdAt: string;
}

export interface IResolution {
  actionTaken: string;
  resultSummary: string;
  afterImages?: IReportImage[];
  resolvedAt: string;
}

export interface IReport extends Document {
  code: string;
  title: string;
  description: string;
  categoryId: string;
  wardId: string;
  address: string;
  location: IReportLocation;
  images: IReportImage[];
  status: ReportStatus;
  priority: ReportPriority;
  submittedBy: {
    userId: string;
    fullName: string;
    email: string;
    phone?: string;
  };
  assignedDepartmentId?: string;
  assignedTo?: {
    userId: string;
    fullName: string;
  };
  dueAt?: Date;
  interestedUserIds: string[];
  progressPercent: number;
  resolution?: IResolution;
  timeline: ITimelineEvent[];
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

const ReportSchema = new Schema<IReport>(
  {
    code: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    categoryId: { type: String, required: true },
    wardId: { type: String, required: true },
    address: { type: String, required: true },
    location: {
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true },
      accuracyMeters: { type: Number },
    },
    images: [
      {
        id: { type: String, required: true },
        url: { type: String, required: true },
        thumbnailUrl: { type: String },
        alt: { type: String },
        caption: { type: String },
      },
    ],
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'duplicate', 'in_progress', 'resolved', 'rework', 'closed'],
      default: 'pending',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    submittedBy: {
      userId: { type: String, required: true },
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String },
    },
    assignedDepartmentId: { type: String },
    assignedTo: {
      userId: { type: String },
      fullName: { type: String },
    },
    dueAt: { type: Date },
    interestedUserIds: [{ type: String }],
    progressPercent: { type: Number, default: 0 },
    resolution: {
      actionTaken: { type: String },
      resultSummary: { type: String },
      afterImages: [
        {
          id: { type: String },
          url: { type: String },
          thumbnailUrl: { type: String },
          alt: { type: String },
        },
      ],
      resolvedAt: { type: String },
    },
    timeline: [
      {
        id: { type: String, required: true },
        type: { type: String, required: true },
        actorName: { type: String, required: true },
        actorRole: { type: String, required: true },
        note: { type: String },
        createdAt: { type: String, required: true },
      },
    ],
    version: { type: Number, default: 1 },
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

export const Report = model<IReport>('Report', ReportSchema);
