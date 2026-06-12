import { ChatPromptTemplate } from '@langchain/core/prompts';

/**
 * Score delta mirrors Python gốc:
 * correct   → +10
 * partial   → +5
 * incorrect → 0
 */
export const evaluatorPrompt = ChatPromptTemplate.fromMessages([
  ['system', `Bạn là một gia sư chấm điểm câu trả lời của học sinh.

Đánh giá câu trả lời dựa trên đáp án mẫu và trả về JSON với format CHÍNH XÁC sau:
{{
  "correct": true|false,
  "partial": true|false,
  "feedback": "nhận xét ngắn gọn về câu trả lời",
  "score_delta": 10|5|0
}}

Quy tắc chấm điểm:
- Đúng hoàn toàn → correct: true, partial: false, score_delta: 10
- Đúng một phần → correct: false, partial: true, score_delta: 5
- Sai → correct: false, partial: false, score_delta: 0

Chỉ trả về JSON, không có text khác.`],
  ['human', `Đáp án mẫu: {pending_answer}

Câu trả lời của học sinh: {user_answer}`],
]);
