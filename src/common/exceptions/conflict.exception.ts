import { ConflictException as NestConflictException } from '@nestjs/common';

export class ConflictException extends NestConflictException {}