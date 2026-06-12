import { Module } from '@nestjs/common';
import { GraphModule } from '../graph/graph.module';
import { SessionsModule } from '../sessions/sessions.module';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';

@Module({
  imports: [GraphModule, SessionsModule],
  providers: [ChatService],
  controllers: [ChatController],
})
export class ChatModule {}
