import { IsString, MaxLength, MinLength } from 'class-validator';

export class ProductDraftDto {
  // Teks bebas dari admin, misal "Indomie goreng rendang, harga 3500, stok 120"
  @IsString()
  @MinLength(3)
  @MaxLength(1000)
  prompt: string;
}
