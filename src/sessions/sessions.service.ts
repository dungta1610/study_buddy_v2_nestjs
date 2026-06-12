import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';

/**
 * SessionsService quản lý thread_id cho mỗi conversation.
 *
 * Python gốc dùng hardcoded config:
 *   config = {"configurable": {"thread_id": "study_session_001"}}
 *
 * NestJS version: client tự gửi threadId hoặc server generate mới.
 * MemorySaver trong GraphService lưu state theo thread_id —
 * cùng threadId = resume đúng session cũ.
 */
@Injectable()
export class SessionsService {
  /**
   * Trả về threadId hợp lệ:
   * - Nếu client gửi lên → dùng luôn
   * - Nếu không có → generate UUID mới
   */
  resolveThreadId(threadId?: string): string {
    return threadId?.trim() || randomUUID();
  }
}
