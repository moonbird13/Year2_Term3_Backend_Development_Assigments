import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

export default {
    HOST: process.env.DB_HOST || '127.0.0.1',
    USER: process.env.DB_USER || 'root',
    PASSWORD: process.env.DB_PASSWORD || '',
    DB: process.env.DB_NAME || 'school_db',
    PORT: Number(process.env.DB_PORT) || 3306,
    dialect: process.env.DB_DIALECT || 'sqlite',
    storage: process.env.DB_STORAGE || path.resolve(process.cwd(), 'src', 'database.sqlite')
};
