import { Injectable } from '@nestjs/common';
import { SessionsRepository } from './sessions.repository';
import { SessionsEventsRepository } from './sessions-events.repository';
import { CreateSessionDto } from './dtos/create-session.dto';
import { AddEventDto } from './dtos/add-event.dto';
import { NotFoundException } from '../common/exceptions/not-found.exception';
import { ConversationSession } from './schemas/conversation-session.schema';
import { ConversationEvent } from './schemas/conversation-event.schema';

@Injectable()
export class SessionsService {
  constructor(
    private readonly sessionsRepo: SessionsRepository,
    private readonly eventsRepo: SessionsEventsRepository,
  ) {}

  async upsertSession(dto: CreateSessionDto): Promise<ConversationSession> {
    // Idempotent under concurrent requests
    return this.sessionsRepo.upsertBySessionId(dto.sessionId, {
      language: dto.language,
      metadata: dto.metadata,
      status: dto.status,
    });
  }

  async addEvent(
    sessionId: string,
    dto: AddEventDto,
  ): Promise<ConversationEvent> {
    const session = await this.sessionsRepo.findBySessionId(sessionId);
    if (!session) {
      throw new NotFoundException('Session not found');
    }

    try {
      return await this.eventsRepo.createEvent({
        sessionId,
        eventId: dto.eventId,
        type: dto.type,
        payload: dto.payload,
        timestamp: new Date(dto.timestamp),
      });
    } catch (err: any) {
      // Mongo duplicate key => treat as idempotent success
      if (err?.code === 11000) {
        const existing = await this.eventsRepo
          .findEventsBySessionId(sessionId, 0, 1)
          .then(events => events.find(e => e.eventId === dto.eventId));
        if (existing) return existing;
      }
      throw err;
    }
  }

  async getSessionWithEvents(params: {
    sessionId: string;
    offset: number;
    limit: number;
  }): Promise<{
    session: ConversationSession;
    events: ConversationEvent[];
    totalEvents: number;
  }> {
    const session = await this.sessionsRepo.findBySessionId(params.sessionId);
    if (!session) {
      throw new NotFoundException('Session not found');
    }

    const [events, totalEvents] = await Promise.all([
      this.eventsRepo.findEventsBySessionId(
        params.sessionId,
        params.offset,
        params.limit,
      ),
      this.eventsRepo.countBySessionId(params.sessionId),
    ]);

    return {
      session,
      events,
      totalEvents,
    };
  }

  async completeSession(sessionId: string): Promise<ConversationSession> {
    const session = await this.sessionsRepo.findBySessionId(sessionId);
    if (!session) {
      throw new NotFoundException('Session not found');
    }

    // Idempotent: even if called multiple times
    const updated = await this.sessionsRepo.completeSession(sessionId);
    return updated!;
  }
}
