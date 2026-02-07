import { IsString, IsOptional, IsObject, IsIn } from 'class-validator';

export class CreateSessionDto {
  @IsString()
  sessionId: string;

  @IsString()
  language: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @IsOptional()
  @IsIn(['initiated', 'active', 'completed', 'failed'])
  status?: 'initiated' | 'active' | 'completed' | 'failed';
}
