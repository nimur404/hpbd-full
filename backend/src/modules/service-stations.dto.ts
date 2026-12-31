import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsOptional, IsString, IsUUID, MaxLength, MinLength, ValidateNested } from 'class-validator';

export class ServiceStationRecordDto {
  @IsUUID() categoryId!: string;
  @IsString() @MinLength(2) @MaxLength(160) name!: string;
  @IsString() @MinLength(3) @MaxLength(32) phone!: string;
  @IsOptional() @IsString() @MaxLength(32) alternatePhone?: string;
  @IsString() @MinLength(2) @MaxLength(80) division!: string;
  @IsString() @MinLength(2) @MaxLength(100) district!: string;
  @IsString() @MinLength(2) @MaxLength(100) upazila!: string;
}

export class CreateServiceStationsBulkDto {
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(100) @ValidateNested({ each: true }) @Type(() => ServiceStationRecordDto)
  entries!: ServiceStationRecordDto[];
}

export class ListServiceStationsQueryDto {
  @IsOptional() @IsUUID() categoryId?: string;
  @IsOptional() @IsString() @MaxLength(80) division?: string;
  @IsOptional() @IsString() @MaxLength(100) district?: string;
  @IsOptional() @IsString() @MaxLength(100) upazila?: string;
  @IsOptional() @IsString() @MaxLength(160) search?: string;
}
