import { Reflector } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import type { Mock } from 'vitest';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { AiController } from './ai.controller.js';
import { AiService } from './ai.service.js';

describe('AiController', () => {
  let controller: AiController;
  let service: { draftProduct: Mock };

  beforeEach(async () => {
    // Service palsu: controller hanya meneruskan prompt ke service
    service = { draftProduct: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AiController],
      providers: [{ provide: AiService, useValue: service }],
    }).compile();

    controller = module.get<AiController>(AiController);
  });

  it('productDraft meneruskan prompt ke service & mengembalikan drafnya', async () => {
    const draft = { name: 'Teh Botol', sku: 'TEH-BTL' };
    service.draftProduct.mockResolvedValue(draft);

    const result = await controller.productDraft({ prompt: 'teh botol' });

    expect(service.draftProduct).toHaveBeenCalledWith('teh botol');
    expect(result).toBe(draft);
  });

  it('dilindungi JwtAuthGuard di tingkat kelas', () => {
    const guards = new Reflector().get<unknown[]>('__guards__', AiController);

    expect(guards).toEqual([JwtAuthGuard]);
  });
});
