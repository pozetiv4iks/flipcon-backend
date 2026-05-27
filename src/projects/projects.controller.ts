import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ProjectsService } from './projects.service';
import { UsersService } from '../users/users.service';

@Controller('projects')
export class ProjectsController {
  constructor(
    private projectsService: ProjectsService,
    private usersService: UsersService,
  ) {}

  @UseGuards(AuthGuard('jwt'))
  @Get('my-projects')
  async getMyProjects(@Request() req) {
    const user = await this.usersService.findById(req.user.userId);
    if (!user) return [];
    
    // If admin, they might have access to all projects in their company
    if (user.role === 'admin' && user.companyId) {
      return this.projectsService.findByCompany(user.companyId);
    }
    
    // Otherwise, return only assigned projects
    return user.projects || [];
  }
}
