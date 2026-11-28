// models/Certification.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface ICertification extends Document {
  name:          string;
  issuer:        string;
  year:          string;
  credentialUrl: string;
  imagePath:     string;
  order:         number;
  isActive:      boolean;
  createdAt:     Date;
  updatedAt:     Date;
}

const CertificationSchema = new Schema<ICertification>(
  {
    name:          { type: String, required: true, maxlength: 200 },
    issuer:        { type: String, default: '', maxlength: 200 },
    year:          { type: String, default: '', maxlength: 4 },
    credentialUrl: { type: String, default: '' },
    imagePath:     { type: String, default: '' },
    order:         { type: Number, default: 0 },
    isActive:      { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Certification ||
  mongoose.model<ICertification>('Certification', CertificationSchema);