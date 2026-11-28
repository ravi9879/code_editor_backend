import { Router } from 'express';
import { analyzeCode } from '../services/analyzer.js';

const router = Router();

router.post('/analyze', (request, response) => {
  const { code, language = 'javascript' } = request.body ?? {};
  if (typeof code !== 'string' || !code.trim()) {
    return response.status(400).json({ error: 'Provide a non-empty code string.' });
  }
  if (code.length > 50000) {
    return response.status(413).json({ error: 'Code must be 50,000 characters or fewer.' });
  }
  return response.json(analyzeCode(code, language));
});

export default router;
