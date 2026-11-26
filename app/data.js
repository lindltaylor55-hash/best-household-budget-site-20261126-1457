// Seed figures for the Harlow household, November 2026.
// Every amount is in dollars. This file only holds the starting data:
// the live state lives in localStorage once the store loads it.

export const HOUSEHOLD_NAME = 'The Harlow Household';
export const MONTH_LABEL = 'November 2026';
export const MONTH_KEY = '2026-11';

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f6b4f', icon: '⌂' },
  { id: 'groceries', label: 'Groceries', color: '#c98a2b', icon: '◍' },
  { id: 'transport', label: 'Transport', color: '#3a6ea5', icon: '➤' },
  { id: 'utilities', label: 'Utilities', color: '#7a5fb0', icon: '✦' },
  { id: 'dining', label: 'Dining out', color: '#c65b4e', icon: '❋' },
  { id: 'entertainment', label: 'Entertainment', color: '#b8457c', icon: '♪' },
  { id: 'health', label: 'Health', color: '#2e8b74', icon: '+' },
  { id: 'kids', label: 'Kids', color: '#8a6d3b', icon: '♥' },
  { id: 'pets', label: 'Pets', color: '#5b7d5a', icon: '🐾' },
  { id: 'clothing', label: 'Clothing', color: '#6b7c93', icon: '✂' },
  { id: 'subscriptions', label: 'Subscriptions', color: '#9c6b30', icon: '▣' },
  { id: 'other', label: 'Other', color: '#8a8a8a', icon: '•' },
];

export const INCOME_SOURCES = [
  { id: 'maya-salary', label: 'Maya — salary (teaching)', amount: 4200 },
  { id: 'sam-salary', label: 'Sam — salary (electrician)', amount: 3100 },
  { id: 'side', label: 'Weekend market stall', amount: 350 },
];

export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', payee: 'Maple Court Apartments', category: 'housing', amount: 1450, note: 'Monthly rent' },
  { id: 't02', date: '2026-11-01', payee: 'GreenGrocer Market', category: 'groceries', amount: 86.40, note: 'Weekly shop' },
  { id: 't03', date: '2026-11-02', payee: 'City Transit', category: 'transport', amount: 52, note: 'Monthly bus passes x2' },
  { id: 't04', date: '2026-11-03', payee: 'Northside Pharmacy', category: 'health', amount: 34.20, note: 'Prescriptions' },
  { id: 't05', date: '2026-11-04', payee: 'Paws & Claws Vet', category: 'pets', amount: 78, note: 'Biscuit check-up' },
  { id: 't06', date: '2026-11-05', payee: 'Riverstone Gym', category: 'health', amount: 45, note: 'Family membership' },
  { id: 't07', date: '2026-11-06', payee: 'GreenGrocer Market', category: 'groceries', amount: 112.75, note: 'Weekly shop + pantry' },
  { id: 't08', date: '2026-11-07', payee: 'The Noodle House', category: 'dining', amount: 48.60, note: 'Friday dinner out' },
  { id: 't09', date: '2026-11-08', payee: 'Fuel Stop', category: 'transport', amount: 41.30, note: 'Petrol' },
  { id: 't10', date: '2026-11-09', payee: 'BrightSpark Energy', category: 'utilities', amount: 128, note: 'Electricity bill' },
  { id: 't11', date: '2026-11-10', payee: 'Book Nook', category: 'kids', amount: 27.90, note: 'Reading books for Lily' },
  { id: 't12', date: '2026-11-11', payee: 'GreenGrocer Market', category: 'groceries', amount: 94.15, note: 'Weekly shop' },
  { id: 't13', date: '2026-11-12', payee: 'Cinema Lane', category: 'entertainment', amount: 32, note: 'Family film night' },
  { id: 't14', date: '2026-11-13', payee: 'Thread & Stitch', category: 'clothing', amount: 63.50, note: 'Winter coats for the kids' },
  { id: 't15', date: '2026-11-14', payee: 'StreamBox', category: 'subscriptions', amount: 15.99, note: 'Monthly streaming' },
  { id: 't16', date: '2026-11-15', payee: 'ClearWater Utilities', category: 'utilities', amount: 48, note: 'Water bill' },
  { id: 't17', date: '2026-11-16', payee: 'GreenGrocer Market', category: 'groceries', amount: 101.20, note: 'Weekly shop' },
  { id: 't18', date: '2026-11-17', payee: 'Corner Bakery', category: 'dining', amount: 22.40, note: 'Lunch with friends' },
  { id: 't19', date: '2026-11-18', payee: 'Fuel Stop', category: 'transport', amount: 38.75, note: 'Petrol' },
  { id: 't20', date: '2026-11-19', payee: 'Music Lessons', category: 'kids', amount: 60, note: 'Piano — November' },
  { id: 't21', date: '2026-11-20', payee: 'GreenGrocer Market', category: 'groceries', amount: 88.90, note: 'Weekly shop' },
  { id: 't22', date: '2026-11-21', payee: 'The Noodle House', category: 'dining', amount: 54.30, note: 'Birthday dinner' },
  { id: 't23', date: '2026-11-22', payee: 'Hardware Corner', category: 'other', amount: 29.95, note: 'Light bulbs + batteries' },
  { id: 't24', date: '2026-11-23', payee: 'PhoneLine Mobile', category: 'utilities', amount: 90, note: 'Two phone plans' },
  { id: 't25', date: '2026-11-24', payee: 'GreenGrocer Market', category: 'groceries', amount: 96.55, note: 'Weekly shop' },
  { id: 't26', date: '2026-11-25', payee: 'Board Game Night', category: 'entertainment', amount: 41.80, note: 'New board game' },
  { id: 't27', date: '2026-11-26', payee: 'Dentist — Dr. Rao', category: 'health', amount: 85, note: 'Check-up for Sam' },
  { id: 't28', date: '2026-11-26', payee: 'Pet Pantry', category: 'pets', amount: 36.40, note: 'Dog food + treats' },
];

export const SEED_BUDGETS = [
  { category: 'housing', limit: 1450 },
  { category: 'groceries', limit: 520 },
  { category: 'transport', limit: 220 },
  { category: 'utilities', limit: 320 },
  { category: 'dining', limit: 180 },
  { category: 'entertainment', limit: 120 },
  { category: 'health', limit: 200 },
  { category: 'kids', limit: 150 },
  { category: 'pets', limit: 140 },
  { category: 'clothing', limit: 120 },
  { category: 'subscriptions', limit: 60 },
  { category: 'other', limit: 100 },
];

export const SEED_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4200, note: 'Three months of essentials, kept in a separate account.' },
  { id: 'g2', name: 'Summer holiday', target: 2500, saved: 1100, note: 'A week by the coast next July — train, cottage, ice cream.' },
  { id: 'g3', name: 'Replace the car', target: 12000, saved: 3400, note: 'Saving towards a reliable used car in two years.' },
  { id: 'g4', name: 'Lily’s laptop', target: 800, saved: 320, note: 'For schoolwork, due before the new term.' },
];

export const SEED_BILLS = [
  { id: 'b1', name: 'Rent — Maple Court', amount: 1450, dueDay: 1, paid: true },
  { id: 'b2', name: 'Riverstone Gym', amount: 45, dueDay: 5, paid: true },
  { id: 'b3', name: 'StreamBox', amount: 15.99, dueDay: 8, paid: true },
  { id: 'b4', name: 'BrightSpark Energy', amount: 128, dueDay: 12, paid: true },
  { id: 'b5', name: 'ClearWater Utilities', amount: 48, dueDay: 18, paid: true },
  { id: 'b6', name: 'PhoneLine Mobile', amount: 90, dueDay: 20, paid: true },
  { id: 'b7', name: 'Home insurance', amount: 210, dueDay: 25, paid: false },
  { id: 'b8', name: 'Internet — FastLane', amount: 65, dueDay: 27, paid: false },
];

export const MONTHLY_TREND = [
  { month: 'Jun', income: 7400, spending: 3560 },
  { month: 'Jul', income: 7650, spending: 3890 },
  { month: 'Aug', income: 7650, spending: 4210 },
  { month: 'Sep', income: 7650, spending: 3740 },
  { month: 'Oct', income: 7650, spending: 3680 },
  { month: 'Nov', income: 7650, spending: 0 }, // filled in live from transactions
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}
