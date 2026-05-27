import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Project } from './project.entity';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private projectsRepository: Repository<Project>,
  ) {}

  async findAll(): Promise<Project[]> {
    return this.projectsRepository.find();
  }

  async findByIds(ids: string[]): Promise<Project[]> {
    return this.projectsRepository.find({
      where: { id: In(ids) }
    });
  }

  async findByCompany(companyId: string): Promise<Project[]> {
    return this.projectsRepository.find({
      where: { companyId }
    });
  }

  async create(projectData: Partial<Project>): Promise<Project> {
    const project = this.projectsRepository.create(projectData);
    return this.projectsRepository.save(project);
  }
}
