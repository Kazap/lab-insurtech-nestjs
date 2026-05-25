import { DataSource } from 'typeorm';
import { typeOrmConfig } from './typeorm.config';

// DataSource usado pela CLI do TypeORM (migration:run, migration:revert)
export default new DataSource(typeOrmConfig as any);
