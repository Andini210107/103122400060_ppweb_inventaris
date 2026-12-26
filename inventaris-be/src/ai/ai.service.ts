import {
  BadGatewayException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { PrismaService } from '../prisma/prisma.service.js';

// Model default: Gemini 4 Hydrogen (tersedia di free tier Google AI Studio).
// Bisa diganti lewat GEMINI_MODEL di .env tanpa mengubah kode.
export const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';

// Data yang dikirim balik ke frontend untuk mengisi form produk
export interface ProductDraft {
  name: string;
  sku: string;
  description: string;
  price: number;
  stock: number;
  minStock: number;
  categoryId: string | null; // null = AI tidak menemukan kategori yang cocok
}

// Bentuk JSON yang WAJIB dikembalikan Gemini (structured output)
export const PRODUCT_DRAFT_SCHEMA = {
  type: 'object',
  properties: {
    name: {
      type: 'string',
      description: 'Nama produk yang rapi, maksimal 200 karakter',
    },
    sku: {
      type: 'string',
      description:
        'Kode SKU dari huruf besar, angka, dan tanda hubung, misal MIE-GRG-001',
    },
    description: {
      type: 'string',
      description: 'Deskripsi singkat 1-2 kalimat dalam bahasa Indonesia',
    },
    price: {
      type: 'integer',
      description: 'Harga dalam rupiah, bilangan bulat >= 0',
    },
    stock: { type: 'integer', description: 'Jumlah stok, bilangan bulat >= 0' },
    minStock: {
      type: 'integer',
      description: 'Batas stok menipis, bilangan bulat >= 0',
    },
    categoryName: {
      type: 'string',
      description:
        'Nama kategori, persis salah satu dari daftar yang diberikan, atau string kosong',
    },
  },
  required: [
    'name',
    'sku',
    'description',
    'price',
    'stock',
    'minStock',
    'categoryName',
  ],
};

interface CategoryRef {
  id: string;
  name: string;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async draftProduct(prompt: string): Promise<ProductDraft> {
    const apiKey = this.config.get<string>('GEMINI_API_KEY')?.trim();
    if (!apiKey) {
      throw new ServiceUnavailableException(
        'GEMINI_API_KEY belum diisi di file .env server. Buat API key di Google AI Studio, isi di .env, lalu restart server.',
      );
    }
    const model =
      this.config.get<string>('GEMINI_MODEL')?.trim() || DEFAULT_GEMINI_MODEL;

    // Daftar kategori dikirim ke AI supaya ia memilih kategori yang memang ada
    const categories: CategoryRef[] = await this.prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });

    let text: string | undefined;
    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model,
        contents: buildPrompt(
          prompt,
          categories.map((c) => c.name),
        ),
        config: {
          responseMimeType: 'application/json',
          responseJsonSchema: PRODUCT_DRAFT_SCHEMA,
          temperature: 0.2,
          // Mengisi form tidak butuh penalaran panjang: thinking LOW jauh lebih cepat
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
      text = response.text;
    } catch (err) {
      // Catat penyebab asli di terminal server supaya mudah dilacak
      const status = (err as { status?: unknown })?.status;
      const statusText = typeof status === 'number' ? String(status) : '-';
      const detail = err instanceof Error ? err.message : 'error tidak dikenal';
      this.logger.warn(
        `Gemini gagal (status ${statusText}): ${detail.slice(0, 500)}`,
      );
      throw toGeminiException(err, model);
    }

    try {
      return toDraft(text, categories);
    } catch (err) {
      this.logger.warn(
        `Jawaban Gemini tidak bisa dibaca: ${String(text).slice(0, 300)}`,
      );
      throw err;
    }
  }
}

function buildPrompt(userText: string, categoryNames: string[]) {
  const daftar =
    categoryNames.length > 0
      ? categoryNames.map((n) => `"${n}"`).join(', ')
      : '(belum ada kategori)';

  return [
    'Kamu membantu admin toko mengisi form produk di aplikasi inventaris.',
    'Ubah teks bebas dari admin menjadi data produk.',
    'Aturan:',
    '- Harga dalam rupiah, bilangan bulat. "3.500", "3500", dan "3,5 ribu" semuanya berarti 3500.',
    '- Bila stok tidak disebut, isi 0. Bila batas stok menipis tidak disebut, isi 5.',
    '- SKU: buat dari nama produk, huruf besar dan tanda hubung, misal "MIE-GRG-RDG".',
    '- Deskripsi: 1-2 kalimat singkat dalam bahasa Indonesia.',
    `- categoryName harus PERSIS salah satu dari: ${daftar}. Bila tidak ada yang cocok, isi string kosong.`,
    '',
    `Teks admin: """${userText}"""`,
  ].join('\n');
}

function toDraft(
  text: string | undefined,
  categories: CategoryRef[],
): ProductDraft {
  let raw: unknown;
  try {
    raw = JSON.parse(text ?? '');
  } catch {
    raw = null;
  }
  if (!raw || typeof raw !== 'object') {
    throw new BadGatewayException(
      'Jawaban Gemini bukan JSON yang valid, silakan coba lagi',
    );
  }
  const data = raw as Record<string, unknown>;

  const categoryName = str(data.categoryName, 100).toLowerCase();
  const category = categories.find(
    (c) => c.name.toLowerCase() === categoryName,
  );

  return {
    name: str(data.name, 200),
    sku: str(data.sku, 50).toUpperCase().replace(/\s+/g, '-'),
    description: str(data.description, 2000),
    price: int(data.price, 0),
    stock: int(data.stock, 0),
    minStock: int(data.minStock, 5),
    categoryId: category?.id ?? null,
  };
}

// String dirapikan & dipotong sesuai batas validasi CreateProductDto
function str(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

// Angka dibulatkan; nilai negatif / bukan angka diganti nilai cadangan
function int(value: unknown, fallback: number) {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback;
}

// Ubah error dari Gemini menjadi pesan yang jelas untuk frontend
function toGeminiException(err: unknown, model: string) {
  const status = (err as { status?: unknown })?.status;
  if (status === 429) {
    return new ServiceUnavailableException(
      'Kuota gratis Gemini sedang habis atau terlalu banyak permintaan, coba lagi sebentar lagi',
    );
  }
  const detail = err instanceof Error ? err.message : '';
  if (
    status === 401 ||
    status === 403 ||
    (status === 400 && /api key/i.test(detail))
  ) {
    return new ServiceUnavailableException(
      'API key Gemini ditolak. Cek kembali GEMINI_API_KEY di file .env',
    );
  }
  if (status === 400) {
    return new BadGatewayException(
      `Permintaan ke Gemini ditolak: ${detail.slice(0, 300)}`,
    );
  }
  if (status === 404) {
    return new ServiceUnavailableException(
      `Model "${model}" tidak ditemukan. Cek GEMINI_MODEL di file .env`,
    );
  }
  if (typeof status === 'number' && status >= 500) {
    return new ServiceUnavailableException(
      `Server Gemini sedang sibuk/bermasalah (status ${status}), coba lagi sebentar lagi`,
    );
  }
  return new BadGatewayException('Gagal menghubungi Gemini, coba lagi');
}
