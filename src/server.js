import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import analysisRoutes from './routes/analysis.js';
// import dy from 'body-parser';

const app = express();
const MONGODB_URI = "mongodb+srv://ravigupta77389:Ravi500@ravip.d9vmqop.mongodb.net/?retryWrites=true&w=majority&appName=ravip";
const port = 8000;
const execFileAsync = promisify(execFile);
const CLIENT_ORIGIN ='http://localhost:5173';

app.use(cors());
// app.use(dy.json());
// app.use(dy.urlencoded({ extended: true }));



// app.use(cors({ origin: CLIENT_ORIGIN.split(',') || true }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});
app.use('/api', analysisRoutes);
app.post('/api/run', async (request, response) => {
  const { code, language } = request.body ?? {};
  if (typeof code !== 'string' || !code.trim()) {
    return response.status(400).json({ error: 'Provide non-empty code to run.' });
  }
  if (code.length > 50000) {
    return response.status(413).json({ error: 'Code must be 50,000 characters or fewer.' });
  }
  if (!['javascript', 'python', 'cpp'].includes(language)) {
    return response.status(400).json({ error: 'Language must be javascript, python, or cpp.' });
  }

  try {
    if (language === 'javascript') {
      const result = await execFileAsync(process.execPath, ['-e', code], { timeout: 5000, maxBuffer: 1024 * 1024 });
      return response.json({ stdout: result.stdout, stderr: result.stderr, exitCode: 0 });
    }
    if (language === 'python') {
      const result = await execFileAsync('python', ['-c', code], { timeout: 5000, maxBuffer: 1024 * 1024 });
      return response.json({ stdout: result.stdout, stderr: result.stderr, exitCode: 0 });
    }

    const tempDirectory = await mkdtemp(join(tmpdir(), 'patchwork-cpp-'));
    const sourcePath = join(tempDirectory, 'main.cpp');
    const executablePath = join(tempDirectory, 'main.exe');
    try {
      await writeFile(sourcePath, code, 'utf8');
      await execFileAsync('g++', [sourcePath, '-std=c++17', '-o', executablePath], { timeout: 10000, maxBuffer: 1024 * 1024 });
      const result = await execFileAsync(executablePath, [], { timeout: 5000, maxBuffer: 1024 * 1024 });
      return response.json({ stdout: result.stdout, stderr: result.stderr, exitCode: 0 });
    } finally {
      await rm(tempDirectory, { recursive: true, force: true });
    }
  } catch (error) {
    const exitCode = Number.isInteger(error?.code) ? error.code : 1;
    return response.json({
      stdout: error?.stdout ?? '',
      stderr: error?.stderr || error?.message || 'Execution failed.',
      exitCode,
    });
  }
});
app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ error: 'Unexpected server error' });
});

if (MONGODB_URI) {
  mongoose.connect(MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch((error) => console.error('MongoDB connection failed:', error.message));
} else {
  console.log('MONGODB_URI is not set; starting without database persistence.');
}

app.get('/', (_request, response) => {
  response.send('Hello from the backend!');
});

app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
