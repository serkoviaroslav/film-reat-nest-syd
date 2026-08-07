import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsISO8601,
  IsNumber,
  IsPositive,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';

export class ScheduleDto {
  @IsUUID()
  id: string;

  @IsISO8601()
  daytime: string;

  @IsInt()
  @Min(0)
  hall: number;

  @IsInt()
  @IsPositive()
  rows: number;

  @IsInt()
  @IsPositive()
  seats: number;

  @IsInt()
  @IsPositive()
  price: number;

  @IsArray()
  @IsString({ each: true })
  taken: string[];
}

export class FilmDto {
  @IsUUID()
  id: string;

  @IsNumber()
  rating: number;

  @IsString()
  director: string;

  @IsArray()
  @IsString({ each: true })
  tags: string[];

  @IsString()
  image: string;

  @IsString()
  cover: string;

  @IsString()
  title: string;

  @IsString()
  about: string;

  @IsString()
  description: string;
}

export class FilmWithScheduleDto extends FilmDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScheduleDto)
  schedule: ScheduleDto[];
}
