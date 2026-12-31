import { IsBoolean, IsIn, IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';

const CATEGORY_ICONS = ['medical', 'blood', 'doctor', 'pharmacy', 'ambulance', 'rescue', 'community', 'other'];

export class CreateServiceCategoryDto {
  @IsString() @MinLength(2) @MaxLength(100) name!: string;
  @IsOptional() @IsString() @MaxLength(120) slug?: string;
  @IsOptional() @IsString() @MaxLength(300) description?: string;
  @IsOptional() @IsIn(CATEGORY_ICONS) icon?: string;
  @IsOptional() @IsInt() @Min(0) displayOrder?: number;
}

export class UpdateServiceCategoryDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(100) name?: string;
  @IsOptional() @IsString() @MaxLength(300) description?: string;
  @IsOptional() @IsIn(CATEGORY_ICONS) icon?: string;
  @IsOptional() @IsBoolean() isActive?: boolean;
  @IsOptional() @IsInt() @Min(0) displayOrder?: number;
}
