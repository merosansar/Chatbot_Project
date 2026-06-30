import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  Logger,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  Conversation,
  ConversationDocument,
} from './schemas/conversation.schema';
import { SendMessageDto, CreateConversationDto } from './dto/chat.dto';

@Injectable()
export class ChatbotService {
  private readonly genAI: GoogleGenerativeAI;
  private readonly logger = new Logger(ChatbotService.name);
  private readonly modelName = 'gemini-2.0-flash';

  constructor(
    private readonly configService: ConfigService,
    @InjectModel(Conversation.name)
    private readonly conversationModel: Model<ConversationDocument>,
  ) {
    const apiKey = this.configService.get<string>('gemini.apiKey');
    if (!apiKey) throw new Error('GEMINI_API_KEY is not configured');
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  // POST /api/chatbot/conversations — start a new conversation
  async createConversation(userId: string, dto: CreateConversationDto) {
    const conversation = await this.conversationModel.create({
      userId,
      title: dto.title || 'New Conversation',
      messages: [],
    });
    return conversation;
  }

  // GET /api/chatbot/conversations — list user's conversations
  async getConversations(userId: string) {
    return this.conversationModel
      .find({ userId, isActive: true })
      .select('_id title createdAt updatedAt')
      .sort({ updatedAt: -1 })
      .lean();
  }

  // GET /api/chatbot/conversations/:id — get one conversation
  async getConversation(userId: string, conversationId: string) {
    const conv = await this.conversationModel
      .findById(conversationId)
      .lean();
    if (!conv) throw new NotFoundException('Conversation not found');
    if (conv.userId !== userId) throw new ForbiddenException('Access denied');
    return conv;
  }

  // DELETE /api/chatbot/conversations/:id
  async deleteConversation(userId: string, conversationId: string) {
    const conv = await this.conversationModel.findById(conversationId);
    if (!conv) throw new NotFoundException('Conversation not found');
    if (conv.userId !== userId) throw new ForbiddenException('Access denied');
    conv.isActive = false;
    await conv.save();
  }

  // POST /api/chatbot/chat — send a message
  async chat(userId: string, dto: SendMessageDto) {
    let conversation: ConversationDocument;

    if (dto.conversationId) {
      const found = await this.conversationModel.findById(dto.conversationId);
      if (!found) throw new NotFoundException('Conversation not found');
      if (found.userId !== userId) throw new ForbiddenException('Access denied');
      conversation = found;
    } else {
      conversation = await this.conversationModel.create({
        userId,
        title: dto.message.slice(0, 50),
        messages: [],
      });
    }

    try {
      const model = this.genAI.getGenerativeModel({
        model: this.modelName,
        systemInstruction:
          'You are a helpful, friendly, and knowledgeable AI assistant. Provide clear, concise, and accurate responses.',
      });

      const geminiHistory = conversation.messages.map((msg) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      }));

      const chat = model.startChat({ history: geminiHistory });
      const result = await chat.sendMessage(dto.message);
      const assistantReply = result.response.text();

      // Append both messages to conversation
      conversation.messages.push(
        { role: 'user', content: dto.message, timestamp: new Date() } as any,
        { role: 'assistant', content: assistantReply, timestamp: new Date() } as any,
      );

      // Auto-title from first user message
      if (conversation.messages.length <= 2) {
        conversation.title = dto.message.slice(0, 60);
      }

      await conversation.save();

      return {
        conversationId: conversation._id,
        reply: assistantReply,
        title: conversation.title,
      };
    } catch (error) {
      this.logger.error('Error calling Gemini API', error);
      throw new InternalServerErrorException('Failed to get response from AI');
    }
  }
}
