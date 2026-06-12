import { VectorStore } from '@langchain/core/vectorstores';
import { EmbeddingsInterface } from '@langchain/core/embeddings';
import { DocumentInterface } from '@langchain/core/documents';

type MemoryEntry = { embedding: number[]; doc: DocumentInterface };

export class MemoryVectorStore extends VectorStore {
  private store: MemoryEntry[] = [];

  constructor(embeddings: EmbeddingsInterface) {
    super(embeddings, {});
  }

  _vectorstoreType(): string {
    return 'memory';
  }

  async addVectors(vectors: number[][], documents: DocumentInterface[]): Promise<void> {
    vectors.forEach((embedding, i) => {
      this.store.push({ embedding, doc: documents[i] });
    });
  }

  async addDocuments(documents: DocumentInterface[]): Promise<void> {
    const vectors = await this.embeddings.embedDocuments(
      documents.map((d) => d.pageContent),
    );
    await this.addVectors(vectors, documents);
  }

  async similaritySearchVectorWithScore(
    query: number[],
    k: number,
  ): Promise<[DocumentInterface, number][]> {
    return this.store
      .map(({ embedding, doc }) => [doc, cosineSimilarity(query, embedding)] as [DocumentInterface, number])
      .sort((a, b) => b[1] - a[1])
      .slice(0, k);
  }
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  return magA && magB ? dot / (Math.sqrt(magA) * Math.sqrt(magB)) : 0;
}
