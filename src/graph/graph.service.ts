import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import {
  StateGraph,
  MemorySaver,
  START,
  END,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  CompiledStateGraph,
} from '@langchain/langgraph';
import { BaseMessage } from '@langchain/core/messages';

import { StudyState, StudyStateType } from './state';
import { createSupervisorNode } from './nodes/supervisor.node';
import { createExplainNode } from './nodes/explain.node';
import { createQuizNode } from './nodes/quiz.node';
import { createEvaluatorNode } from './nodes/evaluator.node';
import { createRagNode } from './nodes/rag.node';
import { createSummaryNode } from './nodes/summary.node';

import { LlmService } from '../llm/llm.service';
import { RetrieverService } from '../rag/retriever.service';
import { SupervisorChain } from '../chains/supervisor.chain';
import { ExplainChain } from '../chains/explain.chain';
import { QuizChain } from '../chains/quiz.chain';
import { EvaluatorChain } from '../chains/evaluator.chain';

const ROUTES = ['explain', 'quiz', 'evaluate', 'rag', 'summary', END] as const;

@Injectable()
export class GraphService implements OnModuleInit {
  private readonly logger = new Logger(GraphService.name);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private graph!: CompiledStateGraph<any, any, any>;

  constructor(
    private readonly llmService: LlmService,
    private readonly retrieverService: RetrieverService,
    private readonly supervisorChain: SupervisorChain,
    private readonly explainChain: ExplainChain,
    private readonly quizChain: QuizChain,
    private readonly evaluatorChain: EvaluatorChain,
  ) {}

  onModuleInit() {
    this.graph = this.buildGraph();
    this.logger.log('StateGraph compiled and ready');
  }

  async invoke(
    userMessage: string,
    threadId: string,
  ): Promise<{ messages: BaseMessage[]; score: number }> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result: any = await this.graph.invoke(
      { messages: [{ role: 'user', content: userMessage }] },
      { configurable: { thread_id: threadId } },
    );

    return {
      messages: result.messages as BaseMessage[],
      score: result.score as number,
    };
  }

  async *stream(
    userMessage: string,
    threadId: string,
  ): AsyncGenerator<{ nodeName: string; updates: Partial<StudyStateType> }> {
    const graphStream = await this.graph.stream(
      { messages: [{ role: 'user', content: userMessage }] },
      {
        configurable: { thread_id: threadId },
        streamMode: 'updates',
      },
    );

    for await (const chunk of graphStream) {
      for (const [nodeName, updates] of Object.entries(chunk)) {
        yield { nodeName, updates: updates as Partial<StudyStateType> };
      }
    }
  }

  async getState(threadId: string): Promise<StudyStateType | null> {
    const snapshot = await this.graph.getState({
      configurable: { thread_id: threadId },
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (snapshot?.values as StudyStateType) ?? null;
  }

  private buildGraph() {
    const supervisorNode = createSupervisorNode(this.supervisorChain);
    const explainNode = createExplainNode(this.explainChain);
    const quizNode = createQuizNode(this.quizChain);
    const evaluatorNode = createEvaluatorNode(this.evaluatorChain);
    const ragNode = createRagNode(this.retrieverService);
    const summaryNode = createSummaryNode(this.llmService);

    return new StateGraph(StudyState)
      .addNode('supervisor', supervisorNode, { ends: [...ROUTES] })
      .addNode('explain', explainNode)
      .addNode('quiz', quizNode)
      .addNode('evaluate', evaluatorNode)
      .addNode('rag', ragNode)
      .addNode('summary', summaryNode)
      .addEdge(START, 'supervisor')
      .addEdge('explain', END)
      .addEdge('quiz', END)
      .addEdge('evaluate', END)
      .addEdge('rag', END)
      .addEdge('summary', END)
      .compile({ checkpointer: new MemorySaver() });
  }
}
