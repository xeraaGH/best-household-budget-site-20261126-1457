/* Hearth & Ledger — seed data for the Marlowe family, November 2026.
   All figures are in US dollars. Income $6,850; spending $4,021.73;
   remaining $2,828.27; savings rate 41.3%. */
'use strict';

const HL_SEED = {
  household: 'The Marlowe family',
  month: 'November 2026',
  currency: 'USD',

  categories: ['Housing', 'Groceries', 'Dining', 'Transport', 'Utilities', 'Kids', 'Health', 'Fun', 'Income'],

  budgets: [
    { category: 'Housing', limit: 1850 },
    { category: 'Groceries', limit: 900 },
    { category: 'Dining', limit: 320 },
    { category: 'Transport', limit: 260 },
    { category: 'Utilities', limit: 410 },
    { category: 'Kids', limit: 350 },
    { category: 'Health', limit: 180 },
    { category: 'Fun', limit: 200 }
  ],

  transactions: [
    { id: 't01', date: '2026-11-01', note: 'Mortgage payment — 1428 Alder St', category: 'Housing', amount: -1850.00 },
    { id: 't02', date: '2026-11-02', note: 'Weekly shop — Whole Foods', category: 'Groceries', amount: -186.40 },
    { id: 't03', date: '2026-11-03', note: 'Salary — Marlowe Design Studio', category: 'Income', amount: 5400.00 },
    { id: 't04', date: '2026-11-04', note: 'Electric bill — Portland General', category: 'Utilities', amount: -132.00 },
    { id: 't05', date: '2026-11-05', note: 'Gas — Shell on Burnside', category: 'Transport', amount: -48.20 },
    { id: 't06', date: '2026-11-06', note: 'School lunch top-up — June', category: 'Kids', amount: -45.00 },
    { id: 't07', date: '2026-11-07', note: 'Pizza night — Apizza Scholls', category: 'Dining', amount: -38.50 },
    { id: 't08', date: '2026-11-08', note: 'Internet — CenturyLink', category: 'Utilities', amount: -79.00 },
    { id: 't09', date: '2026-11-09', note: 'Pharmacy — cough syrup & vitamins', category: 'Health', amount: -32.75 },
    { id: 't10', date: '2026-11-10', note: 'Farmers market — squash & apples', category: 'Groceries', amount: -64.30 },
    { id: 't11', date: '2026-11-12', note: 'Water bill — City of Portland', category: 'Utilities', amount: -64.00 },
    { id: 't12', date: '2026-11-13', note: 'TriMet monthly bus pass', category: 'Transport', amount: -72.00 },
    { id: 't13', date: '2026-11-14', note: 'Movie night — Cinema 21', category: 'Fun', amount: -42.00 },
    { id: 't14', date: '2026-11-14', note: 'Freelance logo work — Fern Bakery', category: 'Income', amount: 950.00 },
    { id: 't15', date: '2026-11-15', note: 'Weekly shop — Trader Joe\u2019s', category: 'Groceries', amount: -142.85 },
    { id: 't16', date: '2026-11-16', note: 'Dentist copay — June\u2019s checkup', category: 'Health', amount: -85.00 },
    { id: 't17', date: '2026-11-17', note: 'Takeout Thai — Pok Pok', category: 'Dining', amount: -46.20 },
    { id: 't18', date: '2026-11-18', note: 'Kids\u2019 shoes — June outgrew hers', category: 'Kids', amount: -89.99 },
    { id: 't19', date: '2026-11-19', note: 'Phone bill — T-Mobile', category: 'Utilities', amount: -96.00 },
    { id: 't20', date: '2026-11-20', note: 'Gas — Chevron on Powell', category: 'Transport', amount: -52.40 },
    { id: 't21', date: '2026-11-20', note: 'Tax refund — Oregon state', category: 'Income', amount: 500.00 },
    { id: 't22', date: '2026-11-21', note: 'Bookstore — Powell\u2019s, two novels', category: 'Fun', amount: -28.50 },
    { id: 't23', date: '2026-11-22', note: 'Bulk shop — Costco', category: 'Groceries', amount: -214.60 },
    { id: 't24', date: '2026-11-23', note: 'Coffee with friends — Stumptown', category: 'Dining', amount: -24.75 },
    { id: 't25', date: '2026-11-24', note: 'After-school art class — June', category: 'Kids', amount: -120.00 },
    { id: 't26', date: '2026-11-25', note: 'Streaming bundle — movies & music', category: 'Fun', amount: -24.99 },
    { id: 't27', date: '2026-11-26', note: 'Concert tickets — December show', category: 'Fun', amount: -68.00 },
    { id: 't28', date: '2026-11-26', note: 'Sushi dinner — Yama', category: 'Dining', amount: -64.30 },
    { id: 't29', date: '2026-11-27', note: 'Thanksgiving groceries — turkey & pie', category: 'Groceries', amount: -310.00 }
  ],

  bills: [
    { id: 'b1', name: 'Mortgage', detail: 'First Federal — 1428 Alder St', amount: 1850.00, due: '2026-11-01', paid: true },
    { id: 'b2', name: 'Internet', detail: 'CenturyLink 200 Mbps', amount: 79.00, due: '2026-11-08', paid: true },
    { id: 'b3', name: 'Electric', detail: 'Portland General Electric', amount: 132.00, due: '2026-11-12', paid: true },
    { id: 'b4', name: 'Water', detail: 'City of Portland', amount: 64.00, due: '2026-11-12', paid: true },
    { id: 'b5', name: 'Gym', detail: 'Lloyd Athletic Club — family plan', amount: 45.00, due: '2026-11-15', paid: true },
    { id: 'b6', name: 'Phone', detail: 'T-Mobile — two lines', amount: 96.00, due: '2026-11-19', paid: true },
    { id: 'b7', name: 'Home insurance', detail: 'Oregon Mutual — annual premium split', amount: 210.00, due: '2026-11-25', paid: false },
    { id: 'b8', name: 'Car insurance', detail: 'GEICO — Subaru Outback', amount: 148.00, due: '2026-11-28', paid: false }
  ],

  goals: [
    { id: 'g1', name: 'Emergency fund', detail: 'Six months of essentials, kept in a high-yield savings account.', saved: 5000, target: 8000 },
    { id: 'g2', name: 'Family trip to the coast', detail: 'A long weekend in Cannon Beach next spring — cabin, crabbing, kites.', saved: 1240, target: 2000 },
    { id: 'g3', name: 'New fridge', detail: 'The old one hums like a lawnmower. A quiet, energy-efficient replacement.', saved: 430, target: 900 }
  ],

  /* October 2026, for the Reports comparison. */
  october: {
    income: 6720,
    spending: { Housing: 1850, Groceries: 842, Dining: 148, Transport: 201, Utilities: 388, Kids: 312, Health: 96, Fun: 121 }
  }
};
