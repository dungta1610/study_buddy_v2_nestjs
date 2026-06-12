import { Injectable } from '@nestjs/common';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { LlmService } from '../llm/llm.service';
import {
  explainPrompt,
  EXPLAIN_SYSTEM,
} from '../prompts/explain.prompt';

@Injectable()
export class ExplainChain {
  private readonly chain;

  constructor(private readonly llmService: LlmService) {
    this.chain = explainPrompt
      .pipe(this.llmService.getModel())
      .pipe(new StringOutputParser());
  }

  async invoke(input: {
    topic: string;
    style: string;
    doc_context: string;
    messages: Array<{ role: string; content: string }>;
  }): Promise<string> {
    const systemMessage =
      EXPLAIN_SYSTEM[input.style] ?? EXPLAIN_SYSTEM['simple'];

    return this.chain.invoke({
      system_message: systemMessage,
      topic: input.topic,
      doc_context: input.doc_context
        ? `\nTài liệu tham khảo:\n${input.doc_context}`
        : '',
      messages: input.messages,
    });
  }
}
