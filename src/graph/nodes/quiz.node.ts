import { AIMessage, HumanMessage } from '@langchain/core/messages';
import { QuizChain } from '../../chains/quiz.chain';
import { StudyStateType } from '../state';

export function createQuizNode(quizChain: QuizChain) {
  return async (state: StudyStateType): Promise<Partial<StudyStateType>> => {
    const history = state.messages.slice(0, -1).map((m) => ({
      role: m instanceof HumanMessage ? 'human' : 'assistant',
      content: m.content as string,
    }));

    const { question, answer } = await quizChain.invoke({
      topic: state.topic,
      score: state.score,
      doc_context: state.docContext,
      messages: history,
    });

    return {
      messages: [new AIMessage(question)],
      // Store answer for evaluator to use next turn
      pendingAnswer: answer,
    };
  };
}
