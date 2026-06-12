import { Module } from '@nestjs/common';
import { LlmModule } from '../llm/llm.module';
import { ExplainChain } from './explain.chain';
import { QuizChain } from './quiz.chain';
import { EvaluatorChain } from './evaluator.chain';
import { SupervisorChain } from './supervisor.chain';

@Module({
  imports: [LlmModule],
  providers: [ExplainChain, QuizChain, EvaluatorChain, SupervisorChain],
  exports: [ExplainChain, QuizChain, EvaluatorChain, SupervisorChain],
})
export class ChainsModule {}
