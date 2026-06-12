import { ApiProperty } from '@nestjs/swagger';

export class ChatResponseDto {
  @ApiProperty({ example: 'thread-abc-123' })
  threadId: string;

  @ApiProperty({ example: 'GIL là Global Interpreter Lock...' })
  response: string;

  @ApiProperty({ example: 10 })
  score: number;
}
