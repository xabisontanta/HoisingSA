import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PhotosService } from './photos.service';

@ApiTags('photos')
@Controller('photos')
export class PhotosController {
  constructor(private photosService: PhotosService) {}

  // Placeholder controller - can be expanded later for photo upload functionality
}
