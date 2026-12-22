import mongoose, { Schema, models } from 'mongoose';

const UserSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      // Nilai ini adalah hash bcrypt (selalu ~60 karakter), jadi validasi panjang
      // password asli dilakukan di script/endpoint sebelum hashing.
    },
  },
  {
    timestamps: true,
  }
);

const User = models.User || mongoose.model('User', UserSchema);

export default User;