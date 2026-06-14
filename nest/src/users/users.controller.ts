import { Controller, Get } from '@nestjs/common';
import { User } from './user.entity';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('seed')
  seed(): Promise<{
    message: string;
    users: User[];
  }> {
    return this.usersService.seed();
  }

  @Get()
  findAll(): Promise<User[]> {
    return this.usersService.findAll();
  }
}
