import { Injectable } from '@nestjs/common';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { LlmService } from '../llm/llm.service';
import {
  quizPrompt,
  QUIZ_DIFFICULTY,
  getDifficulty,
} from '../prompts/quiz.prompt';

export interface QuizResult {
  question: string;   // full formatted output including ANSWER line
  answer: string;     // extracted answer for evaluator
}

@Injectable()
export class QuizChain {
  private readonly chain;

  constructor(private readonly llmService: LlmService) {
    this.chain = quizPrompt
      .pipe(this.llmService.getModel())
      .pipe(new StringOutputParser());
  }

  async invoke(input: {
    topic: string;
    score: number;
    doc_context: string;
    messages: Array<{ role: string; content: string }>;
  }): Promise<QuizResult> {
    const difficulty = getDifficulty(input.score);
    const difficultyInstruction = QUIZ_DIFFICULTY[difficulty];

    const raw = await this.chain.invoke({
      difficulty_instruction: difficultyInstruction,
      topic: input.topic,
      doc_context: input.doc_context
        ? `\nTài liệu tham khảo:\n${input.doc_context}`
        : '',
      messages: input.messages,
    });

    // Extract the ANSWER line to store as pending_answer for evaluator
    const answerMatch = raw.match(/ANSWER:\s*(.+)/i);
    const answer = answerMatch ? answerMatch[1].trim() : '';

    // Remove ANSWER line from the question shown to user
    const question = raw.replace(/ANSWER:.*/i, '').trim();

    return { question, answer };
  }
}
