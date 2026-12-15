import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsString,
  Matches,
} from 'class-validator';

export class CreateOrderDto {
  @ApiProperty({ type: [String], example: ['64f1a2b3c4d5e6f7890a1234'] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @Matches(/^[a-f\d]{24}$/i, {
    each: true,
    message: 'Cada produtoId deve ser um ID válido.',
  })
  produtoIds: string[];

  @ApiProperty({ enum: ['pix', 'cartao'], example: 'pix' })
  @IsIn(['pix', 'cartao'])
  metodoPagamento: 'pix' | 'cartao';
}