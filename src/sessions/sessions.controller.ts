import {
    Body,
    Controller,
    Get,
    Param,
    Post,
    Query,
  } from '@nestjs/common';
  import { SessionsService } from './sessions.service';
  import { CreateSessionDto } from './dtos/create-session.dto';
  import { AddEventDto } from './dtos/add-event.dto';
  import { GetSessionQueryDto } from './dtos/get-session-query.dto';
  
  @Controller('sessions')
  export class SessionsController {
    constructor(private readonly sessionsService: SessionsService) {}
  
    // 1. Create or Upsert Session
    @Post()
    async createOrUpsertSession(@Body() dto: CreateSessionDto) {
      const session = await this.sessionsService.upsertSession(dto);
      return {
        session,
      };
    }
  
    // 2. Add Event to Session
    @Post(':sessionId/events')
    async addEvent(
      @Param('sessionId') sessionId: string,
      @Body() dto: AddEventDto,
    ) {
      const event = await this.sessionsService.addEvent(sessionId, dto);
      return { event };
    }
  
    // 3. Get Session with Events (paginated, ordered by timestamp)
    @Get(':sessionId')
    async getSessionWithEvents(
      @Param('sessionId') sessionId: string,
      @Query() query: GetSessionQueryDto,
    ) {
      const offset = query.offset ?? 0;
      const limit = query.limit ?? 20;
  
      const result = await this.sessionsService.getSessionWithEvents({
        sessionId,
        offset,
        limit,
      });
  
      return {
        session: result.session,
        events: result.events,
        pagination: {
          offset,
          limit,
          total: result.totalEvents,
        },
      };
    }
  
    // 4. Complete Session
    @Post(':sessionId/complete')
    async completeSession(@Param('sessionId') sessionId: string) {
      const session = await this.sessionsService.completeSession(sessionId);
      return { session };
    }
  }
  