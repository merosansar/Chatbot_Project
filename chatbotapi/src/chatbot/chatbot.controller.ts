import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiCookieAuth,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { ChatbotService } from './chatbot.service';
import { AccessTokenGuard } from '../common/guards/access-token.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { SendMessageDto, CreateConversationDto } from './dto/chat.dto';

@ApiTags('Chatbot')
@ApiCookieAuth('access_token')
@ApiBearerAuth('bearer')
@UseGuards(AccessTokenGuard)
@Controller('chatbot')
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) {}

  // POST /api/chatbot/chat — send a message (creates conversation if no id)
  @Post('chat')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Send a chat message',
    description:
      'Sends a message to Gemini AI. If conversationId is omitted, a new conversation is created automatically.',
  })
  @ApiResponse({ status: 200, description: 'AI reply returned' })
  @ApiResponse({ status: 401, description: 'Not authenticated' })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  async chat(
    @CurrentUser('id') userId: string,
    @Body() dto: SendMessageDto,
  ) {
    return this.chatbotService.chat(userId, dto);
  }

  // POST /api/chatbot/conversations — create a new conversation
  @Post('conversations')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new (empty) conversation' })
  @ApiResponse({ status: 201, description: 'Conversation created' })
  async createConversation(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateConversationDto,
  ) {
    return this.chatbotService.createConversation(userId, dto);
  }

  // GET /api/chatbot/conversations — list user's conversations
  @Get('conversations')
  @ApiOperation({ summary: "List the current user's conversations" })
  @ApiResponse({ status: 200, description: 'Array of conversations (metadata only, no messages)' })
  async getConversations(@CurrentUser('id') userId: string) {
    return this.chatbotService.getConversations(userId);
  }

  // GET /api/chatbot/conversations/:id — get conversation with messages
  @Get('conversations/:id')
  @ApiOperation({ summary: 'Get a single conversation with full message history' })
  @ApiParam({ name: 'id', description: 'MongoDB conversation ID' })
  @ApiResponse({ status: 200, description: 'Conversation with messages' })
  @ApiResponse({ status: 403, description: 'Conversation belongs to another user' })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  async getConversation(
    @CurrentUser('id') userId: string,
    @Param('id') conversationId: string,
  ) {
    return this.chatbotService.getConversation(userId, conversationId);
  }

  // DELETE /api/chatbot/conversations/:id — soft-delete a conversation
  @Delete('conversations/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete (soft-delete) a conversation' })
  @ApiParam({ name: 'id', description: 'MongoDB conversation ID' })
  @ApiResponse({ status: 204, description: 'Conversation deleted' })
  @ApiResponse({ status: 403, description: 'Conversation belongs to another user' })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  async deleteConversation(
    @CurrentUser('id') userId: string,
    @Param('id') conversationId: string,
  ) {
    await this.chatbotService.deleteConversation(userId, conversationId);
  }
}
