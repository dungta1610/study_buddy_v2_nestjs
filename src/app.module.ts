import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { LlmModule } from './llm/llm.module';
import { RagModule } from './rag/rag.module';
import { ChatModule } from './chat/chat.module';
import { envValidationSchema } from './common/env.validation';

@Module({
  imports: [
    ConfigModule.forRoot({ validationSchema: envValidationSchema, isGlobal: true }),
    LlmModule,
    RagModule,
    ChatModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
