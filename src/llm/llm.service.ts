import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class LlmService {
    private readonly llm: ChatGoogleGenerativeAI;

    constructor(private readonly config: ConfigService) {
        const apiKey = this.config.get<string>('GOOGLE_API_KEY');

        if (!apiKey) throw new Error('GOOGLE_API_KEY is not set');

        this.llm = new ChatGoogleGenerativeAI({
            model: this.config.get<string>('GEMINI_MODEL', 'gemini-2.5-flash-preview-05-20'),
            apiKey,
            temperature: 0.7
        })
    }

    getModel(): ChatGoogleGenerativeAI {
        return this.llm;
    }
}
