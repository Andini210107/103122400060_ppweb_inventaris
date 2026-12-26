import {
  BadGatewayException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import type { Mock } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  AiService,
  DEFAULT_GEMINI_MODEL,
  PRODUCT_DRAFT_SCHEMA,
} from './ai.service.js';

// Gemini palsu: test tidak memanggil internet & tidak memakai kuota API key
const { generateContent, clientOptions } = vi.hoisted(() => ({
  generateContent: vi.fn(),
  clientOptions: [] as unknown[],
}));

vi.mock('@google/genai', () => ({
  ThinkingLevel: { LOW: 'LOW' },
  GoogleGenAI: class {
    models = { generateContent };
    constructor(options: unknown) {
      clientOptions.push(options);
    }
  },
}));

const CATEGORIES = [
  { id: 'cat-makanan', name: 'Makanan' },
  { id: 'cat-minuman', name: 'Minuman' },
];

function geminiAnswer(data: Record<string, unknown>) {
  return { text: JSON.stringify(data) };
}

describe('AiService', () => {
  let service: AiService;
  let env: Record<string, string | undefined>;
  let prisma: { category: { findMany: Mock } };

  beforeEach(async () => {
    generateContent.mockReset();
    clientOptions.length = 0;
    env = { GEMINI_API_KEY: 'kunci-palsu' };
    prisma = { category: { findMany: vi.fn().mockResolvedValue(CATEGORIES) } };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiService,
        { provide: ConfigService, useValue: { get: (key: string) => env[key] } },
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<AiService>(AiService);
  });

  it('melempar ServiceUnavailableException bila GEMINI_API_KEY kosong', async () => {
    env.GEMINI_API_KEY = '';

    await expect(service.draftProduct('teh botol')).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
    expect(generateContent).not.toHaveBeenCalled();
  });

  it('memanggil Gemini dengan API key, model default, & format JSON (structured output)', async () => {
    generateContent.mockResolvedValue(
      geminiAnswer({
        name: 'Teh Botol Sosro 450ml',
        sku: 'TEH-BTL-450',
        description: 'Minuman teh manis dalam botol.',
        price: 5000,
        stock: 24,
        minStock: 6,
        categoryName: 'Minuman',
      }),
    );

    await service.draftProduct('teh botol sosro 450ml harga 5000 stok 24');

    expect(clientOptions).toEqual([{ apiKey: 'kunci-palsu' }]);
    expect(generateContent).toHaveBeenCalledWith({
      model: DEFAULT_GEMINI_MODEL,
      contents: expect.stringContaining('teh botol sosro 450ml'),
      config: expect.objectContaining({
        responseMimeType: 'application/json',
        responseJsonSchema: PRODUCT_DRAFT_SCHEMA,
        thinkingConfig: { thinkingLevel: 'LOW' },
      }),
    });
    // Nama kategori yang ada di database ikut dikirim ke AI
    const prompt = generateContent.mock.calls[0][0].contents as string;
    expect(prompt).toContain('"Makanan", "Minuman"');
  });

  it('memakai GEMINI_MODEL dari .env bila diisi', async () => {
    env.GEMINI_MODEL = 'gemini-model-lain';
    generateContent.mockResolvedValue(
      geminiAnswer({ name: 'X', sku: 'X', categoryName: '' }),
    );

    await service.draftProduct('produk x');

    expect(generateContent.mock.calls[0][0].model).toBe('gemini-model-lain');
  });

  it('mengubah jawaban AI menjadi draf produk & mencocokkan kategori (tidak peka huruf besar)', async () => {
    generateContent.mockResolvedValue(
      geminiAnswer({
        name: '  Indomie Goreng Rendang  ',
        sku: 'mie grg rdg',
        description: 'Mi instan goreng rasa rendang.',
        price: 3500.4,
        stock: 120,
        minStock: 10,
        categoryName: 'makanan',
      }),
    );

    const draft = await service.draftProduct('indomie goreng rendang');

    expect(draft).toEqual({
      name: 'Indomie Goreng Rendang',
      sku: 'MIE-GRG-RDG',
      description: 'Mi instan goreng rasa rendang.',
      price: 3500,
      stock: 120,
      minStock: 10,
      categoryId: 'cat-makanan',
    });
  });

  it('kategori tidak dikenal -> categoryId null; angka tidak valid -> nilai aman', async () => {
    generateContent.mockResolvedValue(
      geminiAnswer({
        name: 'Obeng Plus',
        sku: 'OBG-01',
        description: 'Obeng kepala plus.',
        price: -2000,
        stock: 'banyak',
        categoryName: 'Perkakas',
      }),
    );

    const draft = await service.draftProduct('obeng plus');

    expect(draft.categoryId).toBeNull();
    expect(draft.price).toBe(0);
    expect(draft.stock).toBe(0);
    expect(draft.minStock).toBe(5);
  });

  it('jawaban Gemini bukan JSON -> BadGatewayException', async () => {
    generateContent.mockResolvedValue({ text: 'maaf, saya tidak paham' });

    await expect(service.draftProduct('produk')).rejects.toBeInstanceOf(
      BadGatewayException,
    );
  });

  it('kuota Gemini habis (429) -> ServiceUnavailableException berpesan jelas', async () => {
    generateContent.mockRejectedValue(
      Object.assign(new Error('RESOURCE_EXHAUSTED'), { status: 429 }),
    );

    await expect(service.draftProduct('produk')).rejects.toThrow(
      /Kuota gratis Gemini/,
    );
  });

  it('API key salah (400 "API key not valid") -> pesan API key ditolak', async () => {
    generateContent.mockRejectedValue(
      Object.assign(new Error('API key not valid. Please pass a valid API key.'), {
        status: 400,
      }),
    );

    await expect(service.draftProduct('produk')).rejects.toThrow(
      /API key Gemini ditolak/,
    );
  });

  it('Gemini sibuk (503) -> ServiceUnavailableException', async () => {
    generateContent.mockRejectedValue(
      Object.assign(new Error('The model is overloaded'), { status: 503 }),
    );

    await expect(service.draftProduct('produk')).rejects.toThrow(
      /Server Gemini sedang sibuk/,
    );
  });

  it('error jaringan lain -> BadGatewayException', async () => {
    generateContent.mockRejectedValue(new Error('fetch failed'));

    await expect(service.draftProduct('produk')).rejects.toBeInstanceOf(
      BadGatewayException,
    );
  });
});
