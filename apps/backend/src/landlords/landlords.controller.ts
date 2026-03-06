import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { LandlordsService } from './landlords.service';

@ApiTags('landlords')
@Controller('landlords')
export class LandlordsController {
  constructor(private landlordsService: LandlordsService) {}

  // Placeholder controller - can be expanded later
}
