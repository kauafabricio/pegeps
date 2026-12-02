import { Schema, model, type Document, type Types } from 'mongoose';
import { TrailKind } from '../domain/index.js';

export interface TrailModuleJustificationDoc {
  moduleId: Types.ObjectId;
  justificativa?: string | null;
}

export interface TrailDocument extends Document {
  _id: Types.ObjectId;
  slug: string;
  title: string;
  description: string;
  kind: TrailKind;
  ownerId?: Types.ObjectId;
  moduleIds: Types.ObjectId[];
  moduleJustifications?: TrailModuleJustificationDoc[];
  firstStep: string;
  createdAt: Date;
}

const trailModuleJustificationSchema = new Schema<TrailModuleJustificationDoc>(
  {
    moduleId: { type: Schema.Types.ObjectId, ref: 'Module', required: true },
    justificativa: { type: String, maxlength: 200, default: null },
  },
  { _id: false },
);

const trailSchema = new Schema<TrailDocument>(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    kind: { type: String, enum: Object.values(TrailKind), required: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User' },
    moduleIds: { type: [{ type: Schema.Types.ObjectId, ref: 'Module' }], required: true },
    moduleJustifications: { type: [trailModuleJustificationSchema], default: undefined },
    firstStep: { type: String, required: true },
  },
  {
    collection: 'trails',
    timestamps: { createdAt: true, updatedAt: false },
  },
);

export const TrailModel = model<TrailDocument>('Trail', trailSchema);
