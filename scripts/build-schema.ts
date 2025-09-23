import fs from 'fs';
import path from 'path';

const basePath = path.join(__dirname, '../prisma/base.prisma');
const modelsDir = path.join(__dirname, '../prisma/models');
const outputPath = path.join(__dirname, '../prisma/schema.prisma');

// Read the base schema (generator + datasource)
const baseSchema = fs.readFileSync(basePath, 'utf-8');

// Read and combine all model definitions
const modelFiles = fs
      .readdirSync(modelsDir)
      .filter((file) => file.endsWith('.prisma'));

let models = '';

for (const file of modelFiles) {
      const modelContent = fs.readFileSync(path.join(modelsDir, file), 'utf-8');
      models += `\n\n// From: ${file}\n${modelContent}`;
}

// 🧹 Overwrite schema.prisma
fs.writeFileSync(outputPath, baseSchema + '\n\n' + models.trim());

console.log('✅ schema.prisma built successfully!');
