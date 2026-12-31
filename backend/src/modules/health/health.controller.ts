import { Controller, Get } from '@nestjs/common';
import { apiResponse } from '../../common/interfaces/api-response.interface.js';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return apiResponse({ status: 'ok' });
  }
}
