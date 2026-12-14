import { IsEmail } from 'class-validator';

export class RecuperarDto {
  @IsEmail() email: string;
}
