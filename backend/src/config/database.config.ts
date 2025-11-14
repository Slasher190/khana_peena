import { ConfigService } from '@nestjs/config';

export const getDatabaseUrl = (configService: ConfigService): string => {
  const host = configService.get<string>('DB_HOST', 'localhost');
  const port = configService.get<number>('DB_PORT', 5432);
  const username = configService.get<string>('DB_USERNAME', 'postgres');
  const password = configService.get<string>('DB_PASSWORD', 'postgres');
  const database = configService.get<string>('DB_DATABASE', 'khana_peena');
  
  return `postgresql://${username}:${password}@${host}:${port}/${database}?schema=public`;
};

