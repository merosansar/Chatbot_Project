import { IsString, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ChatMessageItemDto {
  @ApiProperty({ enum: ['user', 'assistant'] })
  @IsString()
  role: 'user' | 'assistant';

  @ApiProperty({ example: 'What is the capital of France?' })
  @IsString()
  content: string;
}

export class SendMessageDto {
  @ApiProperty({ example: 'Explain quantum computing in simple terms' })
  @IsString()
  message: string;

  @ApiPropertyOptional({
    example: '665f1c2e8b3e4a0012a3c456',
    description: 'Existing conversation ID. Omit to start a new conversation.',
  })
  @IsString()
  @IsOptional()
  conversationId?: string;
}

export class CreateConversationDto {
  @ApiPropertyOptional({ example: 'Trip planning ideas', default: 'New Conversation' })
  @IsString()
  @IsOptional()
  title?: string;
}
