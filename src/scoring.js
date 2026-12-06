import { CARS } from './data/cars';

export const PRIORITY_LABELS = {
  fuel: 'Fuel Economy',
  maint: 'Low Maintenance',
  resale: 'Resale Value',
  comfort: 'Comfort',
  space: 'Cabin Space',
};

// Seat choice -> minimum seats a car needs
const seatOk = (car, seats) => {
  if (seats === '1-2') return car.seats >= 2;
  if (seats === '3-4') return car.seats >= 4;
  if (seats === '5') return car.seats >= 5;
  if (seats === '7+') return car.seats >= 7;
  return true;
};

// Ranked priorities -> weights. 1st = x3, 2nd = x2, 3rd = x1, others 0.
export function weightsFromPriorities(priorities) {
  const w = { fuel: 0, maint: 0, resale: 0, comfort: 0, space: 0 };
  const scale = [3, 2, 1];
  (priorities || []).forEach((k, i) => { w[k] = scale[i] ?? 0; });
  return w;
}

// points = rating x weight; score % = points / maximum points
export function scoreWeighted(car, weights) {
  const rows = Object.entries(weights)
    .filter(([, w]) => w > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([key, w]) => ({ key, label: PRIORITY_LABELS[key], weight: w, rating: car.ratings[key], points: car.ratings[key] * w }));
  const total = rows.reduce((s, r) => s + r.points, 0);
  const max = rows.reduce((s, r) => s + r.weight * 5, 0);
  return { rows, total, max, percent: max ? Math.round((total / max) * 100) : 0 };
}

export function scoreCar(car, priorities) {
  return scoreWeighted(car, weightsFromPriorities(priorities));
}

// The weights the user is using right now (What-If adjustments win over the ranked list)
export function activeWeights(prefs) {
  if (prefs.weights) return prefs.weights;
  const p = prefs.priorities && prefs.priorities.length ? prefs.priorities : ['fuel', 'maint', 'resale'];
  return weightsFromPriorities(p);
}

// Filter by budget / seats / transmission, then rank by score.
export function findMatches(prefs, budgetOverride, weightsOverride) {
  const budget = budgetOverride ?? prefs.budget;
  const weights = weightsOverride ?? activeWeights(prefs);
  return CARS.filter(
    (c) =>
      c.price <= budget &&
      seatOk(c, prefs.seats) &&
      (!prefs.trans || prefs.trans === 'No Preference' || c.trans === prefs.trans)
  )
    .map((c) => ({ car: c, score: scoreWeighted(c, weights) }))
    .sort((a, b) => b.score.percent - a.score.percent || a.car.price - b.car.price)
    .slice(0, 5);
}

// Default % for browse list (no priorities chosen): balanced across all five.
export function quickPercent(car) {
  const v = Object.values(car.ratings);
  return Math.round((v.reduce((s, x) => s + x, 0) / (v.length * 5)) * 100);
}

// Price analysis (S14): where the asking price sits in the typical range
export function priceStatus(car) {
  const [lo, hi] = car.range;
  const pos = (car.price - lo) / (hi - lo); // 0 = lowest, 1 = highest
  if (car.price < lo) return { label: 'Below market', badge: 'Great price', pos: 0 };
  if (car.price > hi) return { label: 'Above market', badge: 'Check price', pos: 1 };
  if (pos <= 0.4) return { label: 'Fairly priced', badge: 'Good value', pos };
  if (pos <= 0.75) return { label: 'Fairly priced', badge: 'Within market', pos };
  return { label: 'On the high side', badge: 'Ask for a discount', pos };
}
