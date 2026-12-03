import mongoose, { Document, Schema } from 'mongoose';

export interface IFruit extends Document {
  name: string;
  color?: string;
  taste?: string;
  inStock?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FruitSchema: Schema = new Schema<IFruit>(
  {
    name: {
      type: String,
      required: [true, 'Fruit name is required'],
      trim: true,
    },
    color: {
      type: String,
      trim: true,
      default: 'Unknown',
    },
    taste: {
      type: String,
      trim: true,
      default: 'Sweet',
    },
    inStock: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Fruit = mongoose.model<IFruit>('Fruit', FruitSchema);
