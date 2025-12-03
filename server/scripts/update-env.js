import { writeFileSync, readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const envPath = join(__dirname, '../.env');

let envContent = '';

// Read existing .env if it exists
if (existsSync(envPath)) {
  envContent = readFileSync(envPath, 'utf-8');
} else {
  // Create default .env content
  envContent = `# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=chatflow
DB_USER=postgres
DB_PASSWORD=root

# JWT Secret (change this in production!)
JWT_SECRET=chatflow-super-secret-jwt-key-change-in-production-2024

# Server Port
PORT=3001
`;
}

// Update password to root if it's different
envContent = envContent.replace(
  /DB_PASSWORD=.*/g,
  'DB_PASSWORD=root'
);

// Ensure all required variables are present
if (!envContent.includes('DB_HOST=')) {
  envContent = 'DB_HOST=localhost\n' + envContent;
}
if (!envContent.includes('DB_PORT=')) {
  envContent = 'DB_PORT=5432\n' + envContent;
}
if (!envContent.includes('DB_NAME=')) {
  envContent = 'DB_NAME=chatflow\n' + envContent;
}
if (!envContent.includes('DB_USER=')) {
  envContent = 'DB_USER=postgres\n' + envContent;
}
if (!envContent.includes('JWT_SECRET=')) {
  envContent += '\n# JWT Secret\nJWT_SECRET=chatflow-super-secret-jwt-key-change-in-production-2024\n';
}
if (!envContent.includes('PORT=')) {
  envContent += '\n# Server Port\nPORT=3001\n';
}

writeFileSync(envPath, envContent);
console.log('✅ Updated server/.env with password "root"');
console.log('📄 File location:', envPath);

