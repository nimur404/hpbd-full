import { IsOptional, IsString, MaxLength } from 'class-validator';

export class LocationFilterDto {
  @IsOptional() @IsString() @MaxLength(80) division?: string;
  @IsOptional() @IsString() @MaxLength(100) district?: string;
  @IsOptional() @IsString() @MaxLength(100) upazila?: string;
  @IsOptional() @IsString() @MaxLength(160) location?: string;
}

export function composeLocation(value: LocationFilterDto) {
  return [value.upazila, value.district, value.division].map((part) => part?.trim()).filter(Boolean).join(', ');
}

