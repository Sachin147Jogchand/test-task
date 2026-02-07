import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  ConversationSession,
} from './schemas/conversation-session.schema';

@Injectable()
export class SessionsRepository {
  constructor(
    @InjectModel(ConversationSession.name)
    private readonly sessionModel: Model<ConversationSession>,
  ) {}

  // Idempotent "create or get" using upsert
  async upsertBySessionId(
    sessionId: string,
    data: {
      language: string;
      metadata?: Record<string, any>;
      status?: string;
    },
  ): Promise<ConversationSession> {
    const now = new Date();
    const update = {
      $setOnInsert: {
        sessionId,
        startedAt: now,
      },
      $set: {
        language: data.language,
        metadata: data.metadata ?? {},
        status: data.status ?? 'initiated',
      },
    };

    const doc = await this.sessionModel
      .findOneAndUpdate({ sessionId }, update, {
        upsert: true,
        new: true,
      })
      .exec();

    return doc;
  }

  async findBySessionId(
    sessionId: string,
  ): Promise<ConversationSession | null> {
    return this.sessionModel.findOne({ sessionId }).exec();
  }

  async completeSession(sessionId: string): Promise<ConversationSession | null> {
    const now = new Date();
    // Idempotent: only update if not completed yet
    return this.sessionModel
      .findOneAndUpdate(
        { sessionId },
        {
          $set: {
            status: 'completed',
            endedAt: now,
          },
        },
        { new: true },
      )
      .exec();
  }
}
