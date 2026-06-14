import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async seed(): Promise<{
    message: string;
    users: User[];
  }> {
    const existingUsers = await this.userRepository.count();

    if (existingUsers > 0) {
      return {
        message: 'Los usuarios ya fueron creados',
        users: await this.userRepository.find({
          order: { id: 'ASC' },
        }),
      };
    }

    const users = this.userRepository.create([
      {
        name: 'Juan Pérez',
        email: 'juan@example.com',
      },
      {
        name: 'María López',
        email: 'maria@example.com',
      },
      {
        name: 'Carlos Rodríguez',
        email: 'carlos@example.com',
      },
    ]);

    const savedUsers = await this.userRepository.save(users);

    return {
      message: 'Usuarios creados correctamente',
      users: savedUsers,
    };
  }

  async findAll(): Promise<User[]> {
    return this.userRepository.find({
      order: {
        id: 'ASC',
      },
    });
  }
}
