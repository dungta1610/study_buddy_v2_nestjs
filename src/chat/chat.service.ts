import { Injectable, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { AIMessage } from '@langchain/core/messages';
import { GraphService } from '../graph/graph.service';
import { SessionsService } from '../sessions/sessions.service';
import { ChatResponseDto } from './dto/chat-response.dto';

export interface StreamEvent {
  nodeName: string;
  content: string;
  score?: number;
  threadId: string;
}

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    private readonly graphService: GraphService,
    private readonly sessionsService: SessionsService,
  ) {}

  /**
   * Invoke graph and return final response.
   * Mirrors: Python result after graph.stream() loop completes.
   */
  async chat(
    message: string,
    threadId?: string,
  ): Promise<ChatResponseDto> {
    const resolvedThreadId = this.sessionsService.resolveThreadId(threadId);

    const { messages, score } = await this.graphService.invoke(
      message,
      resolvedThreadId,
    );

    // Get the last AI message — that's what the user sees
    const lastAiMessage = [...messages]
      .reverse()
      .find((m) => m instanceof AIMessage);

    const response = lastAiMessage
      ? (lastAiMessage.content as string)
      : 'No response generated.';

    this.logger.debug(
      `[${resolvedThreadId}] "${message}" → ${response.slice(0, 60)}...`,
    );

    return { threadId: resolvedThreadId, response, score };
  }

  /**
   * Stream graph node outputs as SSE events.
   * Mirrors: Python `for chunk in graph.stream(..., stream_mode="updates")`
   *
   * Each SSE event = one node completing.
   * Client sees supervisor output filtered out (same as Python main.py).
   */
  streamChat(message: string, threadId?: string): Observable<StreamEvent> {
    const resolvedThreadId = this.sessionsService.resolveThreadId(threadId);

    return new Observable<StreamEvent>((subscriber) => {
      const run = async () => {
        try {
          for await (const { nodeName, updates } of this.graphService.stream(
            message,
            resolvedThreadId,
          )) {
            // Skip internal nodes — mirrors Python: if node_name in ("__end__", "supervisor"): continue
            if (nodeName === '__end__' || nodeName === 'supervisor') continue;

            const messages = (updates.messages ?? []) as AIMessage[];
            const lastMsg = messages.at(-1);
            const content =
              lastMsg instanceof AIMessage
                ? (lastMsg.content as string)
                : '';

            if (content) {
              subscriber.next({
                nodeName,
                content,
                score: updates.score,
                threadId: resolvedThreadId,
              });
            }
          }
          subscriber.complete();
        } catch (err) {
          subscriber.error(err);
        }
      };

      void run();
    });
  }

  /**
   * Get current score for a session.
   * Mirrors: Python `/score` command → graph.get_state(config)
   */
  async getScore(threadId: string): Promise<{ threadId: string; score: number }> {
    const state = await this.graphService.getState(threadId);
    return {
      threadId,
      score: state?.score ?? 0,
    };
  }
}
