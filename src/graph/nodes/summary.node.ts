import { AIMessage, HumanMessage } from '@langchain/core/messages';
import { LlmService } from '../../llm/llm.service';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { StudyStateType } from '../state';

const summaryPrompt = ChatPromptTemplate.fromMessages([
  [
    'system',
    'Bạn là trợ lý tóm tắt. Hãy tóm tắt ngắn gọn những gì đã được học và thảo luận trong cuộc hội thoại này.',
  ],
  ['placeholder', '{messages}'],
  ['human', 'Tóm tắt cuộc hội thoại trên.'],
]);

export function createSummaryNode(llmService: LlmService) {
  const chain = summaryPrompt
    .pipe(llmService.getModel())
    .pipe(new StringOutputParser());

  return async (state: StudyStateType): Promise<Partial<StudyStateType>> => {
    const history = state.messages.map((m) => ({
      role: m instanceof HumanMessage ? 'human' : 'assistant',
      content: m.content as string,
    }));

    const summary = await chain.invoke({ messages: history });

    return {
      messages: [new AIMessage(`📋 **Tóm tắt**\n\n${summary}`)],
    };
  };
}
