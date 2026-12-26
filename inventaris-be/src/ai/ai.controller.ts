import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { AiService } from './ai.service.js';
import { ProductDraftDto } from './dto/product-draft.dto.js';

// Hanya user yang sudah login yang boleh memakai AI (kuota API key terbatas)
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  // POST /ai/product-draft -> AI mengisi draf data produk dari teks bebas
  @Post('product-draft')
  @HttpCode(HttpStatus.OK)
  productDraft(@Body() dto: ProductDraftDto) {
    return this.aiService.draftProduct(dto.prompt);
  }
}
