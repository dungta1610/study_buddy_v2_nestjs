import { Module } from '@nestjs/common';
import { LlmModule } from '../llm/llm.module';
import { RagModule } from '../rag/rag.module';
import { ChainsModule } from '../chains/chains.module';
import { GraphService } from './graph.service';

@Module({
  imports: [LlmModule, RagModule, ChainsModule],
  providers: [GraphService],
  exports: [GraphService],
})
export class GraphModule {}
