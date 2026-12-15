import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({ example: 'Senha123' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(72)
  senhaAtual: string;

  @ApiProperty({ example: 'NovaSenha456' })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  novaSenha: string;
}
