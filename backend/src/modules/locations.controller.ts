import { Controller, Get, Param, Query } from '@nestjs/common';
import { apiResponse } from '../common/interfaces/api-response.interface.js';
import { LocationsService } from './locations.service.js';

@Controller('locations')
export class LocationsController {
  constructor(private readonly locations: LocationsService) {}

  @Get('divisions')
  async divisions() { return apiResponse(await this.locations.divisions()); }

  @Get('division/:name')
  async division(@Param('name') name: string) { return apiResponse(await this.locations.division(name)); }
}
