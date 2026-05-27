import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { User } from '../users/user.entity';
import { CompaniesService } from '../companies/companies.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private companiesService: CompaniesService,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findOne(email);
    if (user && await bcrypt.compare(pass, user.password)) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user.id, role: user.role, companyId: user.companyId };
    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }

  async register(userData: any) {
    const existingUser = await this.usersService.findOne(userData.email);
    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    // For simplicity, create a company for every new admin
    const company = await this.companiesService.createCompany(`${userData.email}'s Company`);

    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const user = await this.usersService.create({
      ...userData,
      password: hashedPassword,
      role: userData.role || 'admin',
      companyId: company.id,
    });

    return this.login(user);
  }

  async registerWorker(userData: any, inviteCode: string) {
    const invite = await this.companiesService.validateInvite(inviteCode);
    if (!invite) {
      throw new BadRequestException('Invalid or expired invite code');
    }

    const existingUser = await this.usersService.findOne(userData.email);
    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const user = await this.usersService.create({
      ...userData,
      password: hashedPassword,
      role: 'admin',
      companyId: invite.companyId,
      projects: invite.projects,
    });

    return this.login(user);
  }
}
