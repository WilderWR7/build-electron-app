import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InitialUsers1718280000000 } from './migrations/1718280000000-InitialUsers';
import { User } from './users/user.entity';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', '127.0.0.1'),
        port: configService.get<number>('DB_PORT', 5434),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database:
          configService.get<string>('DB_NAME') ??
          configService.get<string>('DB_DATABASE'),
        entities: [User],
        migrations: [InitialUsers1718280000000],
        migrationsRun: true,
        synchronize: false,
      }),
    }),

    UsersModule,
  ],
})
export class AppModule {}
