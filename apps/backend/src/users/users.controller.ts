import { Controller, Get, Put, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { updateLandlordSchema } from '@housing-listings/shared';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'User profile retrieved successfully' })
  async getProfile(@Request() req: any) {
    const user = await this.usersService.findById(req.user.id);
    if (!user) {
      throw new Error('User not found');
    }

    // Remove sensitive data
    const { passwordHash, ...userProfile } = user;
    return {
      success: true,
      data: userProfile,
    };
  }

  @Put('profile')
  @ApiOperation({ summary: 'Update user profile' })
  @ApiResponse({ status: 200, description: 'Profile updated successfully' })
  async updateProfile(
    @Request() req: any,
    @Body(new ZodValidationPipe(updateLandlordSchema)) updateData: any,
  ) {
    const updatedUser = await this.usersService.updateProfile(req.user.id, updateData);
    
    // Remove sensitive data
    const { passwordHash, ...userProfile } = updatedUser;
    return {
      success: true,
      data: userProfile,
      message: 'Profile updated successfully',
    };
  }
}
