import { Command, END } from '@langchain/langgraph';
import { HumanMessage } from '@langchain/core/messages';
import { SupervisorChain } from '../../chains/supervisor.chain';
import { StudyStateType } from '../state';

/**
 * supervisor_node — port từ Python
 *
 * Python gốc dùng add_conditional_edges() đọc field "route" từ return dict.
 * LangGraph.js dùng Command({ goto }) — supervisor tự quyết định đi đâu.
 *
 * Ngoài routing, supervisor còn extract topic từ message nếu chưa có.
 */
export function createSupervisorNode(supervisorChain: SupervisorChain) {
  return async (state: StudyStateType): Promise<Command> => {
    const lastMessage = state.messages.at(-1);
    const content =
      lastMessage instanceof HumanMessage
        ? (lastMessage.content as string)
        : '';

    // Handle /style command locally — no LLM call needed
    const styleMatch = content.match(/^\/style\s+(simple|analogy|technical)/i);
    if (styleMatch) {
      return new Command({
        goto: END,
        update: { style: styleMatch[1].toLowerCase() },
      });
    }

    const route = await supervisorChain.invoke({
      last_message: content,
      has_pending_answer: Boolean(state.pendingAnswer),
    });

    // Extract topic from message if not set yet
    const topicMatch = content.match(
      /(?:explain|giải thích|quiz.*?on|về)\s+(.+)/i,
    );
    const topic = topicMatch ? topicMatch[1].trim() : (state.topic ?? content);

    return new Command({
      goto: route,
      update: { topic },
    });
  };
}
