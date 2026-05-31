#!/usr/bin/env node
import chalk from 'chalk';
import inquirer from 'inquirer';
import ora from 'ora';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log(
    chalk.cyan.bold(`
╔══════════════════════════════════════════╗
║                                          ║
║        shaonu-authkit  v1.0.0            ║
║     Express + MongoDB Auth Scaffold      ║
║                                          ║
╚══════════════════════════════════════════╝
`)
);

const answers = await inquirer.prompt([
    {
        type: 'input',
        name: 'projectName',
        message: '📁 Project name:',
        default: 'shaonu-authkit-app',
        validate: (input) => {
            if (/^[a-z0-9-_]+$/.test(input)) return true;
            return 'Only lowercase letters, numbers, - and _ are allowed';
        },
    },
    {
        type: 'input',
        name: 'mongoUri',
        message: '🍃 MongoDB URI:',
        default: 'mongodb://localhost:27017/shaonu-authkit',
    },
    {
        type: 'input',
        name: 'jwtSecret',
        message: '🔑 JWT Secret:',
        default: 'shaonu-authkit-super-secret-change-this',
    },
    {
        type: 'input',
        name: 'port',
        message: '🚀 Port number:',
        default: '3000',
    },
    {
        type: 'input',
        name: 'emailUser',
        message: '📧 Gmail address (for sending emails):',
        default: 'yourgmail@gmail.com',
    },
    {
        type: 'input',
        name: 'emailPass',
        message: '🔑 Gmail App Password:',
        default: 'your-app-password',
    },
    {
        type: 'input',
        name: 'clientUrl',
        message: '🌐 Frontend URL (for reset password link):',
        default: 'http://localhost:5173',
    },
]);

const targetDir = path.join(process.cwd(), answers.projectName);
const templateDir = path.join(__dirname, '..', 'template');

if (fs.existsSync(targetDir)) {
    console.log(
        chalk.red(`\n❌ Folder "${answers.projectName}" already exists!`) +
            chalk.yellow('\n   Please choose a different project name.\n')
    );
    process.exit(1);
}

const createSpinner = ora('📋 Creating auth template...').start();

try {
    await fs.copy(templateDir, targetDir);
    createSpinner.succeed(chalk.green('Template created!'));
} catch (err) {
    createSpinner.fail(chalk.red('Failed to create template'));
    console.error(err);
    process.exit(1);
}

const envSpinner = ora('⚙️  Generating .env file...').start();

try {
    const envContent = `
PORT=${answers.port}
MONGO_URL=${answers.mongoUri}
JWT_SECRET=${answers.jwtSecret}
JWT_EXPIRES_IN=7d
NODE_ENV=development
EMAIL_USER=${answers.emailUser}
EMAIL_PASS=${answers.emailPass}
CLIENT_URL=${answers.clientUrl}
`.trim();

    await fs.writeFile(path.join(targetDir, '.env'), envContent);
    envSpinner.succeed(chalk.green('.env file created!'));
} catch (err) {
    envSpinner.fail(chalk.red('Failed to create .env file'));
    console.error(err);
    process.exit(1);
}

const pkgSpinner = ora('📝 Updating package.json...').start();

try {
    const pkgPath = path.join(targetDir, 'package.json');
    const pkg = await fs.readJson(pkgPath);
    pkg.name = answers.projectName;
    await fs.writeJson(pkgPath, pkg, { spaces: 2 });
    pkgSpinner.succeed(chalk.green('package.json updated!'));
} catch (err) {
    pkgSpinner.fail(chalk.red('Failed to update package.json'));
    console.error(err);
    process.exit(1);
}

const installSpinner = ora('📦 Installing dependencies...').start();

try {
    const installCmd = 'npm install';

    execSync(installCmd, {
        cwd: targetDir,
        stdio: 'ignore',
    });

    installSpinner.succeed(chalk.green('Dependencies installed!'));
} catch (err) {
    installSpinner.fail(chalk.red('Failed to install dependencies'));
    console.error(err);
    process.exit(1);
}

const runCmd = 'npm run dev';

console.log(`
${chalk.green.bold('╔══════════════════════════════════════════╗')}
${chalk.green.bold('║     ✅   shaonu-AuthKit is Ready!        ║')}
${chalk.green.bold('╚══════════════════════════════════════════╝')}

${chalk.cyan.bold('👉 Get started:')}
  ${chalk.yellow(`cd ${answers.projectName}`)}
  ${chalk.yellow(runCmd)}

${chalk.cyan.bold('📡 API Routes:')}
  ${chalk.white('POST')}  ${chalk.gray('/api/auth/register')}   → Register
  ${chalk.white('POST')}  ${chalk.gray('/api/auth/login')}      → Login
  ${chalk.white('POST')}  ${chalk.gray('/api/auth/logout')}     → Logout

${chalk.cyan.bold('📂 Project Structure:')}
  ${chalk.gray(`${answers.projectName}/`)}
  ${chalk.gray('├── src/')}
  ${chalk.gray('│   ├── config/db.js')}
  ${chalk.gray('│   ├── controllers/auth.controller.js')}
  ${chalk.gray('│   ├── models/user.model.js')}
  ${chalk.gray('│   ├── routes/auth.routes.js')}
  ${chalk.gray('│   └── app.js')}
  ${chalk.gray('├── .env')}
  ${chalk.gray('└── package.json')}

${chalk.gray('💡 Edit .env to update MongoDB URI or JWT Secret anytime')}
`);
