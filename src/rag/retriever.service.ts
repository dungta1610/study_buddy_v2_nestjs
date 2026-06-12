import { MemoryVectorStore } from './memory-vector-store';
import { Document } from '@langchain/core/documents';
import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentLoaderService } from './document-loader.service';

const winkBM25 = require('wink-bm25-text-search');
const winkNLP = require('wink-nlp');
const model = require('wink-eng-lite-web-model');

@Injectable()
export class RetrieverService implements OnModuleInit {
  private readonly logger = new Logger(RetrieverService.name);

  private vectorStore!: MemoryVectorStore;
  private bm25Engine!: ReturnType<typeof winkBM25>;

  private docRegistry = new Map<string, Document>();
  private isLoaded = false;

  constructor(
    private readonly config: ConfigService,
    private readonly documentLoader: DocumentLoaderService,
  ) {}

  onModuleInit() {
    const embeddings = new GoogleGenerativeAIEmbeddings({
      apiKey: this.config.getOrThrow<string>('GOOGLE_API_KEY'),
      model: 'text-embedding-004',
    });
    this.vectorStore = new MemoryVectorStore(embeddings);

    const nlp = winkNLP(model);
    const its = nlp.its;

    this.bm25Engine = winkBM25();
    this.bm25Engine.defineConfig({ fldWeights: { text: 1 } });
    this.bm25Engine.definePrepTasks([
      (text: string) => {
        const doc = nlp.readDoc(text);
        return doc.tokens().out(its.normal) as string[];
      },
    ]);

    this.logger.log('RetrieverService initialized');
  }

  async loadDocuments(filePath: string): Promise<void> {
    const docs = await this.documentLoader.load(filePath);

    this.docRegistry.clear();
    this.bm25Engine = this.freshBm25Engine();

    docs.forEach((doc, index) => {
      const id = String(index);
      this.bm25Engine.addDoc({ text: doc.pageContent }, id);
      this.docRegistry.set(id, doc);
    });
    this.bm25Engine.consolidate();

    await this.vectorStore.addDocuments(docs);

    this.isLoaded = true;
    this.logger.log(`Loaded ${docs.length} chunks into retriever`);
  }

  async retrieve(query: string, topN = 3): Promise<Document[]> {
    if (!this.isLoaded) {
      this.logger.warn('No documents loaded, returning empty results');
      return [];
    }

    const candidateCount = topN * 3;

    const [bm25Results, vectorResults] = await Promise.all([
      Promise.resolve(this.searchBm25(query, candidateCount)),
      this.vectorStore.similaritySearch(query, candidateCount),
    ]);

    const merged = this.reciprocalRankFusion([bm25Results, vectorResults], topN);
    this.logger.debug(`Retrieved ${merged.length} chunks for query: "${query}"`);

    return merged;
  }

  get loaded(): boolean {
    return this.isLoaded;
  }

  private searchBm25(query: string, topN: number): Document[] {
    const results: Array<[string, number]> = this.bm25Engine.search(query, topN);
    return results
      .map(([id]) => this.docRegistry.get(id))
      .filter((doc): doc is Document => doc !== undefined);
  }

  private reciprocalRankFusion(
    resultSets: Document[][],
    topN: number,
    k = 60,
  ): Document[] {
    const scores = new Map<string, { doc: Document; score: number }>();

    for (const results of resultSets) {
      results.forEach((doc, rank) => {
        const key = doc.pageContent;
        const prev = scores.get(key) ?? { doc, score: 0 };
        scores.set(key, {
          doc,
          score: prev.score + 1 / (k + rank + 1),
        });
      });
    }

    return [...scores.values()]
      .sort((a, b) => b.score - a.score)
      .slice(0, topN)
      .map((entry) => entry.doc);
  }

  private freshBm25Engine() {
    const nlp = winkNLP(model);
    const its = nlp.its;
    const engine = winkBM25();
    engine.defineConfig({ fldWeights: { text: 1 } });
    engine.definePrepTasks([
      (text: string) => {
        const doc = nlp.readDoc(text);
        return doc.tokens().out(its.normal) as string[];
      },
    ]);
    return engine;
  }
}