import { IsBooleanString, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { BLOOD_GROUPS } from '../../../common/blood-groups.js';
import { LocationFilterDto } from '../../locations.dto.js';

export class ListVolunteersQueryDto extends LocationFilterDto {
  @IsOptional() @IsString() @MaxLength(120) category?: string;
  @IsOptional() @IsBooleanString() available?: string;
  @IsOptional() @IsIn(BLOOD_GROUPS) bloodGroup?: string;
}

