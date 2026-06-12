import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RetrieverService } from './retriever.service';
import { DocumentLoaderService } from './document-loader.service';

@Module({
  imports: [ConfigModule],
  providers: [RetrieverService, DocumentLoaderService],
  exports: [RetrieverService],
})
export class RagModule {}
