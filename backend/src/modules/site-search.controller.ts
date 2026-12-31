import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { apiResponse } from '../common/interfaces/api-response.interface.js';
import { SiteSearchService } from './site-search.service.js';

@Controller('search')
export class SiteSearchController {
  constructor(private readonly search: SiteSearchService) {}

  @Get()
  async searchSite(@Query('q') query?: string) {
    if (!query?.trim()) throw new BadRequestException('Enter a search term');
    if (query.length > 100) throw new BadRequestException('Search term is too long');
    return apiResponse(await this.search.search(query));
  }
}
