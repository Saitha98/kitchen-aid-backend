// api/generate.ts
import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Only allow POST from the app
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');

  // Simple token check (must match Info.plist later)
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token || token !== process.env.KITCHENAID_API_KEY) {
    return res.status(401).send('Unauthorized');
  }

  // Parse inputs (ok if empty—this is a mock)
  const { ingredients = [], preferences = {}, constraints = {} } = req.body || {};
  const titleBits = ingredients.slice(0, 3).map((i: any) => i.name).join(', ') || 'Pantry Staples';

  const recipe = {
    id: crypto.randomUUID(),
    title: `Use-It-Up Skillet with ${titleBits}`,
    servings: constraints?.servings ?? 2,
    timeMinutes: 25,
    ingredients: ingredients.map((i: any) => ({
      id: crypto.randomUUID(),
      name: i.name,
      quantity: i.quantity ?? null,
      expiresOn: null
    })),
    steps: [
      { id: crypto.randomUUID(), order: 1, instruction: 'Review allergens/exclusions; substitute as needed.' },
      { id: crypto.randomUUID(), order: 2, instruction: 'Prep ingredients and cook as directed.' }
    ],
    notes: preferences?.diets?.length ? `Diet: ${preferences.diets.join(', ')}` : null
  };

  return res.status(200).json(recipe);
}
