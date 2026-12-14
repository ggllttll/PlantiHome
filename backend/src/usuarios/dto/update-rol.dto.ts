import { IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
export class UpdateRolDto { @Type(() => Number) @IsInt() @Min(1) idRol: number; }
