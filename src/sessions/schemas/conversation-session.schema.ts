import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ConversationSessionStatus =
  | 'initiated'
  | 'active'
  | 'completed'
  | 'failed';

@Schema({ collection: 'conversation_sessions', timestamps: true })
export class ConversationSession extends Document {
  @Prop({ type: String, required: true, unique: true, index: true })
  sessionId: string;

  @Prop({
    type: String,
    enum: ['initiated', 'active', 'completed', 'failed'],
    required: true,
    default: 'initiated',
    index: true,
  })
  status: ConversationSessionStatus;

  @Prop({ type: String, required: true })
  language: string;

  @Prop({ type: Date, required: true })
  startedAt: Date;

  @Prop({ type: Date, required: false, default: null })
  endedAt?: Date | null;

  @Prop({ type: Object, required: false })
  metadata?: Record<string, any>;
}

export const ConversationSessionSchema =
  SchemaFactory.createForClass(ConversationSession);

ConversationSessionSchema.index({ status: 1, startedAt: -1 });
ConversationSessionSchema.index({ startedAt: -1 });
