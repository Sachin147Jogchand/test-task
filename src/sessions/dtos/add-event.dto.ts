import { IsString, IsIn, IsObject, IsDateString } from 'class-validator';

export class AddEventDto {
  @IsString()
  eventId: string;

  @IsIn(['user_speech', 'bot_speech', 'system'])
  type: 'user_speech' | 'bot_speech' | 'system';

  @IsObject()
  payload: Record<string, any>;

  @IsDateString()
  timestamp: string;
}
