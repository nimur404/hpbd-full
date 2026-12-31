import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsInt, IsOptional, IsString, MaxLength, Min, Max, MinLength } from 'class-validator';
import { BLOOD_GROUPS } from '../../../common/blood-groups.js';

export class UpsertVolunteerProfileDto {
  @IsString() @MinLength(7) @MaxLength(32) phone!: string;
  @IsString() @MinLength(2) @MaxLength(160) location!: string;
  @IsString() @MinLength(2) @MaxLength(80) division!: string;
  @IsString() @MinLength(2) @MaxLength(100) district!: string;
  @IsString() @MinLength(2) @MaxLength(100) upazila!: string;
  @IsString() @MinLength(10) @MaxLength(1000) bio!: string;
  @IsArray() @ArrayMaxSize(30) @IsString({ each: true }) skills!: string[];
  @IsOptional() @IsArray() @ArrayMaxSize(8) @IsIn(BLOOD_GROUPS, { each: true }) bloodGroups?: string[];
  @IsString() @MinLength(2) @MaxLength(80) availability!: string;
  @IsOptional() @IsInt() @Min(1) @Max(100) radiusKm?: number;
  @IsOptional() @IsBoolean() isAvailable?: boolean;
}

