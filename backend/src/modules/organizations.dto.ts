import { ArrayMaxSize, IsArray, IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { LocationFilterDto } from './locations.dto.js';
import { BLOOD_GROUPS } from '../common/blood-groups.js';

export class UpsertOrganizationProfileDto {
  @IsString() @MinLength(2) @MaxLength(160) name!: string;
  @IsString() @MinLength(2) @MaxLength(80) type!: string;
  @IsString() @MinLength(5) @MaxLength(32) phone!: string;
  @IsEmail() @MaxLength(254) contactEmail!: string;
  @IsString() @MinLength(2) @MaxLength(160) location!: string;
  @IsString() @MinLength(2) @MaxLength(80) division!: string;
  @IsString() @MinLength(2) @MaxLength(100) district!: string;
  @IsString() @MinLength(2) @MaxLength(100) upazila!: string;
  @IsOptional() @IsString() @MaxLength(255) website?: string;
  @IsString() @MinLength(10) @MaxLength(1500) description!: string;
  @IsArray() @ArrayMaxSize(20) @IsString({ each: true }) services!: string[];
  @IsOptional() @IsArray() @ArrayMaxSize(8) @IsIn(BLOOD_GROUPS, { each: true }) bloodGroups?: string[];
  @IsOptional() @IsString() @MaxLength(120) registrationNumber?: string;
}

export class CreateOrganizationPostDto {
  @IsString() @MinLength(4) @MaxLength(90) title!: string;
  @IsIn(['OFFER', 'REQUEST']) type!: 'OFFER' | 'REQUEST';
  @IsString() @MinLength(1) @MaxLength(50) category!: string;
  @IsString() @MinLength(12) @MaxLength(1000) description!: string;
  @IsOptional() @IsString() @MaxLength(80) area?: string;
  @IsOptional() @IsString() @MaxLength(80) division?: string;
  @IsOptional() @IsString() @MaxLength(100) district?: string;
  @IsOptional() @IsString() @MaxLength(100) upazila?: string;
  @IsOptional() @IsString() @MaxLength(100) contact?: string;
}

export class ListOrganizationsQueryDto extends LocationFilterDto {
  @IsOptional() @IsIn(BLOOD_GROUPS) bloodGroup?: string;
}

export class ListOrganizationPostsQueryDto extends LocationFilterDto {
  @IsString() @MinLength(1) @MaxLength(120) category!: string;
}
