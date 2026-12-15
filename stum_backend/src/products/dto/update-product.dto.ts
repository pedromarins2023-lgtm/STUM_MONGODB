import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const IMAGEM_VALIDA = /^(https?:\/\/|\/?assets\/)/;
const MENSAGEM_IMAGEM =
  'A imagem deve ser um endereço http(s) ou um caminho assets/...';

const limpar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class UpdateProductDto {
  @ApiPropertyOptional({ example: 'Jogo atualizado' })
  @IsOptional()
  @Transform(limpar)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nome?: string;

  @ApiPropertyOptional({ example: 49.9, minimum: 0, maximum: 100000 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100000)
  preco?: number;

  @ApiPropertyOptional({ example: 'assets/jogos/capa-atualizada.png' })
  @IsOptional()
  @Transform(limpar)
  @IsString()
  @MaxLength(500)
  @Matches(IMAGEM_VALIDA, { message: MENSAGEM_IMAGEM })
  imagem?: string;

  @ApiPropertyOptional({
    type: [String],
    example: ['assets/jogos/capa-atualizada.png'],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @Matches(IMAGEM_VALIDA, { each: true, message: MENSAGEM_IMAGEM })
  imagens?: string[];

  @ApiPropertyOptional({ type: [String], example: ['Aventura', 'Ação'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(40, { each: true })
  tags?: string[];

  @ApiPropertyOptional({ example: 'Descrição atualizada do jogo.' })
  @IsOptional()
  @Transform(limpar)
  @IsString()
  @MaxLength(2000)
  descricao?: string;

  @ApiPropertyOptional({ example: 'https://example.com/trailer' })
  @IsOptional()
  @Transform(limpar)
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  trailerUrl?: string;

  @ApiPropertyOptional({ example: 123456 })
  @IsOptional()
  @IsInt()
  @Min(1)
  steamAppId?: number;
}