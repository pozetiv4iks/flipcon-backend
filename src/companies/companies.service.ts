import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { Company } from './company.entity';
import { Invite } from './invite.entity';
import { Project } from '../projects/project.entity';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private companiesRepository: Repository<Company>,
    @InjectRepository(Invite)
    private invitesRepository: Repository<Invite>,
  ) {}

  async createInvite(companyId: string, projectIds: string[]): Promise<string> {
    const code = Math.random().toString(36).substring(2, 10).toUpperCase();
    const invite = this.invitesRepository.create({
      code,
      companyId,
      projects: projectIds.map(id => ({ id } as Project)),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });
    await this.invitesRepository.save(invite);
    return code;
  }

  async validateInvite(code: string): Promise<Invite | undefined> {
    return this.invitesRepository.findOne({
      where: { 
        code,
        expiresAt: MoreThan(new Date())
      },
      relations: ['projects']
    });
  }

  async getCompany(id: string): Promise<Company | undefined> {
    return this.companiesRepository.findOne({ where: { id } });
  }

  async createCompany(name: string): Promise<Company> {
    const company = this.companiesRepository.create({ name });
    return this.companiesRepository.save(company);
  }
}
