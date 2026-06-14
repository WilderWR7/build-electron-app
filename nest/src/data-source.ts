import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { InitialUsers1718280000000 } from './migrations/1718280000000-InitialUsers';
import { User } from './users/user.entity';

config();

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 5434),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME ?? process.env.DB_DATABASE,
  entities: [User],
  migrations: [InitialUsers1718280000000],
  synchronize: false,
});
