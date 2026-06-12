import { Injectable, Logger } from '@nestjs/common';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { LlmService } from '../llm/llm.service';
import { evaluatorPrompt } from '../prompts/evaluator.prompt';

export interface EvaluationResult {
  correct: boolean;
  partial: boolean;
  feedback: string;
  score_delta: number;
}

@Injectable()
export class EvaluatorChain {
  private readonly logger = new Logger(EvaluatorChain.name);
  private readonly chain;

  constructor(private readonly llmService: LlmService) {
    this.chain = evaluatorPrompt
      .pipe(this.llmService.getModel())
      .pipe(new StringOutputParser());
  }

  async invoke(input: {
    pending_answer: string;
    user_answer: string;
  }): Promise<EvaluationResult> {
    const raw = await this.chain.invoke({
      pending_answer: input.pending_answer,
      user_answer: input.user_answer,
    });

    return this.parseResult(raw);
  }

  private parseResult(raw: string): EvaluationResult {
    const fallback: EvaluationResult = {
      correct: false,
      partial: false,
      feedback: 'Không thể phân tích kết quả chấm điểm.',
      score_delta: 0,
    };

    try {
      // Strip markdown fences if LLM wraps in ```json ... ```
      const cleaned = raw.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned) as EvaluationResult;

      return {
        correct: Boolean(parsed.correct),
        partial: Boolean(parsed.partial),
        feedback: parsed.feedback ?? '',
        score_delta: Number(parsed.score_delta) || 0,
      };
    } catch (err) {
      this.logger.warn(`Failed to parse evaluator response: ${raw}`, err);
      return fallback;
    }
  }
}
