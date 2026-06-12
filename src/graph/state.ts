import { Annotation, MessagesAnnotation } from '@langchain/langgraph';

/**
 * StudyState — port từ Python TypedDict sang LangGraph.js Annotation.Root
 *
 * Python gốc:
 *   class StudyState(TypedDict):
 *     messages: Annotated[list, add_messages]
 *     topic: str
 *     style: str
 *     score: int
 *     pending_answer: str
 *     doc_context: str
 *
 * Khác biệt:
 *   - MessagesAnnotation.spec cung cấp messages + add_messages reducer tự động
 *   - Các field còn lại dùng reducer (_, b) => b — last-write-wins (giống Python)
 *   - snake_case → camelCase theo convention TypeScript
 */
export const StudyState = Annotation.Root({
  // messages với add_messages reducer — append, không replace
  ...MessagesAnnotation.spec,

  // Chủ đề đang học, cập nhật khi supervisor nhận diện topic mới
  topic: Annotation<string>({
    reducer: (_, b) => b,
    default: () => '',
  }),

  // Style giải thích: 'simple' | 'analogy' | 'technical'
  style: Annotation<string>({
    reducer: (_, b) => b,
    default: () => 'simple',
  }),

  // Điểm tích lũy 0–100
  score: Annotation<number>({
    reducer: (_, b) => b,
    default: () => 0,
  }),

  // Đáp án đang chờ evaluator — được set bởi quiz_node, cleared bởi evaluator_node
  pendingAnswer: Annotation<string>({
    reducer: (_, b) => b,
    default: () => '',
  }),

  // Context từ RAG — tồn tại qua nhiều turns nhờ checkpointing
  docContext: Annotation<string>({
    reducer: (_, b) => b,
    default: () => '',
  }),
});

export type StudyStateType = typeof StudyState.State;
