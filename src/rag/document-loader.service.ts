import { Document } from '@langchain/core/documents';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class DocumentLoaderService {
  private readonly logger = new Logger(DocumentLoaderService.name);

  private readonly splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500,
    chunkOverlap: 50,
  });

  async load(filePath: string): Promise<Document[]> {
    const resolved = path.resolve(filePath);
    this.logger.log(`Loading document: ${resolved}`);

    const text = await fs.readFile(resolved, 'utf-8');
    const docs = await this.splitter.createDocuments([text]);

    this.logger.log(`Split into ${docs.length} chunks`);
    return docs;
  }
}