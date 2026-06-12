import { ChatPromptTemplate } from '@langchain/core/prompts';

/**
 * Difficulty ladder mirrors Python gốc:
 * score < 30  → easy   (True/False)
 * score 30-69 → medium (multiple choice)
 * score >= 70 → hard   (open-ended)
 */
export const QUIZ_DIFFICULTY: Record<string, string> = {
  easy: `Tạo một câu hỏi True/False đơn giản về chủ đề này.
Format trả về:
**Quiz (easy)** — Câu hỏi True/False
[Câu hỏi]
(True / False)
ANSWER: [True|False]`,

  medium: `Tạo một câu hỏi trắc nghiệm 4 đáp án (A, B, C, D) về chủ đề này.
Format trả về:
**Quiz (medium)** — Câu hỏi trắc nghiệm
[Câu hỏi]
A) ...
B) ...
C) ...
D) ...
ANSWER: [A|B|C|D]`,

  hard: `Tạo một câu hỏi mở yêu cầu giải thích sâu về chủ đề này.
Format trả về:
**Quiz (hard)** — Câu hỏi tự luận
[Câu hỏi]
ANSWER: [Đáp án mẫu chi tiết]`,
};

export function getDifficulty(score: number): string {
  if (score < 30) return 'easy';
  if (score < 70) return 'medium';
  return 'hard';
}

export const quizPrompt = ChatPromptTemplate.fromMessages([
  ['system', `Bạn là một gia sư tạo câu hỏi kiểm tra kiến thức.

{difficulty_instruction}

Nếu có tài liệu tham khảo, hãy dùng nội dung từ tài liệu để tạo câu hỏi.
{doc_context}`],
  ['placeholder', '{messages}'],
  ['human', 'Hãy tạo câu hỏi quiz về chủ đề: {topic}'],
]);
