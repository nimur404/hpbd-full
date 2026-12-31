import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { LocationFilterDto } from './locations.dto.js';
import { BLOOD_GROUPS } from '../common/blood-groups.js';

export class UpsertPaidServiceProfileDto {
  @IsString() @MinLength(7) @MaxLength(32) phone!: string;
  @IsString() @MinLength(2) @MaxLength(160) location!: string;
  @IsString() @MinLength(2) @MaxLength(80) division!: string;
  @IsString() @MinLength(2) @MaxLength(100) district!: string;
  @IsString() @MinLength(2) @MaxLength(100) upazila!: string;
  @IsString() @MinLength(10) @MaxLength(1000) description!: string;
  @IsArray() @ArrayMaxSize(30) @IsString({ each: true }) services!: string[];
  @IsOptional() @IsArray() @ArrayMaxSize(8) @IsIn(BLOOD_GROUPS, { each: true }) bloodGroups?: string[];
  @IsOptional() @IsString() @MaxLength(255) pricingDetails?: string;
  @IsOptional() @IsBoolean() isAvailable?: boolean;
}

export class ListPaidServicesQueryDto extends LocationFilterDto {
  @IsOptional() @IsString() @MaxLength(120) category?: string;
  @IsOptional() @IsIn(BLOOD_GROUPS) bloodGroup?: string;
}
