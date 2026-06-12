import { AIMessage, HumanMessage } from '@langchain/core/messages';
import { EvaluatorChain } from '../../chains/evaluator.chain';
import { StudyStateType } from '../state';

export function createEvaluatorNode(evaluatorChain: EvaluatorChain) {
  return async (state: StudyStateType): Promise<Partial<StudyStateType>> => {
    const lastMessage = state.messages.at(-1);
    const userAnswer =
      lastMessage instanceof HumanMessage
        ? (lastMessage.content as string)
        : '';

    const result = await evaluatorChain.invoke({
      pending_answer: state.pendingAnswer,
      user_answer: userAnswer,
    });

    const newScore = Math.min(100, state.score + result.score_delta);

    // Build feedback message shown to user
    const icon = result.correct ? '✓' : result.partial ? '◑' : '✗';
    const feedback = [
      `${icon} ${result.correct ? 'Correct!' : result.partial ? 'Partially correct.' : 'Incorrect.'}`,
      result.feedback,
      `Score: ${newScore}/100`,
    ].join('\n');

    return {
      messages: [new AIMessage(feedback)],
      score: newScore,
      // Clear pendingAnswer after evaluation
      pendingAnswer: '',
    };
  };
}
