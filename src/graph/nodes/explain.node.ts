import { AIMessage, HumanMessage } from '@langchain/core/messages';
import { ExplainChain } from '../../chains/explain.chain';
import { StudyStateType } from '../state';

export function createExplainNode(explainChain: ExplainChain) {
  return async (state: StudyStateType): Promise<Partial<StudyStateType>> => {
    // Convert LangChain messages to simple role/content objects for prompt
    const history = state.messages.slice(0, -1).map((m) => ({
      role: m instanceof HumanMessage ? 'human' : 'assistant',
      content: m.content as string,
    }));

    const response = await explainChain.invoke({
      topic: state.topic,
      style: state.style,
      doc_context: state.docContext,
      messages: history,
    });

    return {
      messages: [new AIMessage(response)],
    };
  };
}
