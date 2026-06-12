import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  Param,
  Sse,
  MessageEvent,
  Res,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { Observable, map } from 'rxjs';
import * as express from 'express';
import { ChatService } from './chat.service';
import { SendMessageDto } from './dto/send-message.dto';
import { ChatResponseDto } from './dto/chat-response.dto';

@ApiTags('chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  /**
   * POST /chat
   * Non-streaming — returns full response when graph completes.
   * Equivalent to waiting for the Python while-loop to finish printing.
   */
  @Post()
  @ApiOperation({ summary: 'Send message, get full response' })
  async chat(@Body() dto: SendMessageDto): Promise<ChatResponseDto> {
    return this.chatService.chat(dto.message, dto.threadId);
  }

  /**
   * GET /chat/stream?message=...&threadId=...
   * SSE streaming — each node emits an event as it completes.
   * Mirrors: Python `for chunk in graph.stream(..., stream_mode="updates")`
   *
   * Usage:
   *   curl -N "http://localhost:3000/chat/stream?message=explain+GIL&threadId=my-session"
   */
  @Sse('stream')
  @ApiOperation({ summary: 'Stream graph node outputs via SSE' })
  @ApiQuery({ name: 'message', required: true })
  @ApiQuery({ name: 'threadId', required: false })
  streamChat(
    @Query('message') message: string,
    @Query('threadId') threadId: string,
    @Res() res: express.Response,
  ): Observable<MessageEvent> {
    // Required headers for SSE
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('X-Accel-Buffering', 'no'); // disable nginx buffering

    return this.chatService.streamChat(message, threadId).pipe(
      map((event) => ({
        data: JSON.stringify(event),
        type: event.nodeName,
      })),
    );
  }

  /**
   * GET /chat/sessions/:threadId/score
   * Mirrors: Python `/score` command
   */
  @Get('sessions/:threadId/score')
  @ApiOperation({ summary: 'Get current score for a session' })
  async getScore(
    @Param('threadId') threadId: string,
  ): Promise<{ threadId: string; score: number }> {
    return this.chatService.getScore(threadId);
  }
}
