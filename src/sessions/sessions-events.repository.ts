import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  ConversationEvent,
} from './schemas/conversation-event.schema';

@Injectable()
export class SessionsEventsRepository {
  constructor(
    @InjectModel(ConversationEvent.name)
    private readonly eventModel: Model<ConversationEvent>,
  ) {}

  async createEvent(params: {
    sessionId: string;
    eventId: string;
    type: string;
    payload: Record<string, any>;
    timestamp: Date;
  }): Promise<ConversationEvent> {
    const doc = new this.eventModel({
      sessionId: params.sessionId,
      eventId: params.eventId,
      type: params.type,
      payload: params.payload,
      timestamp: params.timestamp,
    });
    return doc.save(); // relies on unique index for idempotency
  }

  async findEventsBySessionId(
    sessionId: string,
    offset: number,
    limit: number,
  ): Promise<ConversationEvent[]> {
    return this.eventModel
      .find({ sessionId })
      .sort({ timestamp: 1, _id: 1 })
      .skip(offset)
      .limit(limit)
      .exec();
  }

  async countBySessionId(sessionId: string): Promise<number> {
    return this.eventModel.countDocuments({ sessionId }).exec();
  }
}
