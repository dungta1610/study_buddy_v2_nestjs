import { ChatPromptTemplate } from '@langchain/core/prompts';

export const EXPLAIN_SYSTEM: Record<string, string> = {
  simple: `Bạn là một gia sư thân thiện. Hãy giải thích khái niệm bằng ngôn ngữ đơn giản,
dễ hiểu cho người mới bắt đầu. Tránh thuật ngữ kỹ thuật. Dùng câu ngắn, rõ ràng.`,

  analogy: `Bạn là một gia sư sáng tạo. Hãy giải thích khái niệm bằng các phép so sánh
và ví dụ thực tế từ cuộc sống hàng ngày. Mỗi khái niệm kỹ thuật phải được ánh xạ
sang một hình ảnh quen thuộc mà người học dễ liên tưởng.`,

  technical: `Bạn là một chuyên gia kỹ thuật. Hãy giải thích khái niệm một cách chuyên sâu,
chính xác, bao gồm cơ chế hoạt động bên trong, trade-off, và các edge case quan trọng.
Dùng thuật ngữ kỹ thuật chuẩn xác.`,
};

export const explainPrompt = ChatPromptTemplate.fromMessages([
  ['system', `{system_message}

Nếu có tài liệu tham khảo dưới đây, hãy ưu tiên dùng nội dung từ tài liệu để giải thích.
Nếu không có tài liệu, dùng kiến thức của bạn.

{doc_context}`],
  ['placeholder', '{messages}'],
  ['human', 'Hãy giải thích: {topic}'],
]);
