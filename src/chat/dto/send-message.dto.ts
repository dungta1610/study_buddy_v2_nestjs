import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendMessageDto {
  @ApiProperty({ example: 'explain Python GIL' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiPropertyOptional({
    example: 'thread-abc-123',
    description: 'Session ID. Auto-generated if omitted.',
  })
  @IsString()
  @IsOptional()
  threadId?: string;
}
