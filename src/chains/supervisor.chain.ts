import { Injectable, Logger } from '@nestjs/common';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { LlmService } from '../llm/llm.service';
import { supervisorPrompt } from '../prompts/supervisor.prompt';

export type Route = 'explain' | 'quiz' | 'evaluate' | 'rag' | 'summary';

const VALID_ROUTES: Route[] = ['explain', 'quiz', 'evaluate', 'rag', 'summary'];

@Injectable()
export class SupervisorChain {
  private readonly logger = new Logger(SupervisorChain.name);
  private readonly chain;

  constructor(private readonly llmService: LlmService) {
    this.chain = supervisorPrompt
      .pipe(this.llmService.getModel())
      .pipe(new StringOutputParser());
  }

  async invoke(input: {
    last_message: string;
    has_pending_answer: boolean;
  }): Promise<Route> {
    // /load command is deterministic — no need to call LLM
    if (input.last_message.trim().startsWith('/load')) {
      return 'rag';
    }

    const raw = await this.chain.invoke({
      last_message: input.last_message,
      has_pending_answer: input.has_pending_answer ? 'true' : 'false',
    });

    const route = raw.trim().toLowerCase() as Route;

    if (!VALID_ROUTES.includes(route)) {
      this.logger.warn(`Unknown route "${route}", defaulting to "explain"`);
      return 'explain';
    }

    this.logger.debug(`Routed "${input.last_message}" → ${route}`);
    return route;
  }
}
