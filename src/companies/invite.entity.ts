import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, ManyToMany, JoinTable } from 'typeorm';
import { Company } from './company.entity';
import { Project } from '../projects/project.entity';

@Entity()
export class Invite {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @ManyToOne(() => Company, (company) => company.invites)
  company: Company;

  @Column()
  companyId: string;

  @ManyToMany(() => Project)
  @JoinTable()
  projects: Project[];

  @Column()
  expiresAt: Date;
}
