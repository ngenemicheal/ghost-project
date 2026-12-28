import 'dotenv/config';
import { defineConfig as ormConfig } from '@prisma/orm-postgres/config';
import { definePrismaConfig } from 'prisma/config';

export default definePrismaConfig({
  orm: ormConfig({
    contract: "./app/generated/contract.prisma",
    db: {
      connection: process.env['DATABASE_URL']!,
    },
  }),
});
