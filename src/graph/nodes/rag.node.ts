import { AIMessage, HumanMessage } from '@langchain/core/messages';
import { RetrieverService } from '../../rag/retriever.service';
import { StudyStateType } from '../state';

export function createRagNode(retrieverService: RetrieverService) {
  return async (state: StudyStateType): Promise<Partial<StudyStateType>> => {
    const lastMessage = state.messages.at(-1);
    const content =
      lastMessage instanceof HumanMessage
        ? (lastMessage.content as string)
        : '';

    // Parse: /load <filepath>
    const match = content.match(/^\/load\s+(.+)/i);
    if (!match) {
      return {
        messages: [
          new AIMessage('Usage: /load <path-to-file>\nExample: /load docs/sample.txt'),
        ],
      };
    }

    const filePath = match[1].trim();

    try {
      await retrieverService.loadDocuments(filePath);

      // Retrieve a broad sample to populate docContext
      const chunks = await retrieverService.retrieve('summary overview', 5);
      const docContext = chunks.map((c) => c.pageContent).join('\n\n---\n\n');

      return {
        messages: [
          new AIMessage(
            `✓ Loaded document: ${filePath}\n${chunks.length} chunks indexed and ready.`,
          ),
        ],
        docContext,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        messages: [new AIMessage(`✗ Failed to load document: ${message}`)],
      };
    }
  };
}
