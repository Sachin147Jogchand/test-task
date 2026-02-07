import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ConversationEventType =
  | 'user_speech'
  | 'bot_speech'
  | 'system';

@Schema({ collection: 'conversation_events', timestamps: true })
export class ConversationEvent extends Document {
  @Prop({ type: String, required: true })
  sessionId: string;

  @Prop({ type: String, required: true })
  eventId: string;

  @Prop({
    type: String,
    enum: ['user_speech', 'bot_speech', 'system'],
    required: true,
  })
  type: ConversationEventType;

  @Prop({ type: Object, required: true })
  payload: Record<string, any>;

  @Prop({ type: Date, required: true, index: true })
  timestamp: Date;
}

export const ConversationEventSchema =
  SchemaFactory.createForClass(ConversationEvent);

// Unique eventId per session (idempotency for events)
ConversationEventSchema.index({ sessionId: 1, eventId: 1 }, { unique: true });

// Efficient retrieval ordered by timestamp with pagination
ConversationEventSchema.index({ sessionId: 1, timestamp: 1, _id: 1 });
