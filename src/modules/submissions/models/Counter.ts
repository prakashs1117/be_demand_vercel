import mongoose, { Schema } from 'mongoose';
import { ICounter } from '@shared/interfaces';

const counterSchema = new Schema<ICounter>(
  {
    _id: { type: String, required: true },
    seq: { type: Number, default: 0 },
  },
  { _id: false }
);

const Counter = mongoose.model<ICounter>('Counter', counterSchema);

export async function generateRef(): Promise<string> {
  const year = new Date().getFullYear();
  const counterId = `submission_ref_${year}`;
  const doc = await Counter.findOneAndUpdate(
    { _id: counterId },
    { $inc: { seq: 1 } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  return `REQ-${year}-${String(doc!.seq).padStart(5, '0')}`;
}

export default Counter;
