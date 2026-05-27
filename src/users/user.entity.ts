import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, ManyToMany, JoinTable } from 'typeorm';
import { Company } from '../companies/company.entity';
import { Project } from '../projects/project.entity';

export type UserRole = 'admin' | 'worker';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password?: string;

  @Column({
    type: 'enum',
    enum: ['admin', 'worker'],
    default: 'worker',
  })
  role: UserRole;

  @ManyToOne(() => Company, (company) => company.users, { nullable: true })
  company: Company;

  @Column({ nullable: true })
  companyId: string;

  @ManyToMany(() => Project, (project) => project.users)
  @JoinTable()
  projects: Project[];
}
