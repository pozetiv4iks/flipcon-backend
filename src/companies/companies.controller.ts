import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CompaniesService } from './companies.service';

@Controller('companies')
export class CompaniesController {
  constructor(private companiesService: CompaniesService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post('generate-invite')
  async generateInvite(@Request() req, @Body() body: any) {
    // Only admins should be able to generate invites
    if (req.user.role !== 'admin') {
      return { error: 'Unauthorized' };
    }
    
    const { projectIds } = body;
    const companyId = req.user.companyId || 'default-company'; // In real app, get from user record
    const code = await this.companiesService.createInvite(companyId, projectIds);
    
    return {
      inviteCode: code,
      inviteUrl: `http://localhost:3000/accept?code=${code}`,
    };
  }
}
