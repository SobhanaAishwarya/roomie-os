import { KEYS, clearAll, insert, insertMany, writeValue, writeCollection, getAll } from '../services/storageService'
import { logActivity } from '../services/activityService'
import { createExpense } from '../services/expenseService'
import { recordSettlement } from '../services/settlementService'
import { createBill } from '../services/billService'
import { createChore, updateChore, completeChore } from '../services/choreService'
import { addGroceryItem, markPurchased } from '../services/groceryService'
import { addInventoryItem } from '../services/inventoryService'
import { reportIssue, assignIssue, updateIssueStatus } from '../services/maintenanceService'

const ID = {
  aishwarya: 'demo-u-aishwarya',
  rahul: 'demo-u-rahul',
  sneha: 'demo-u-sneha',
  priya: 'demo-u-priya',
}
const HOUSEHOLD_ID = 'demo-household-1'
const ALL = [ID.aishwarya, ID.rahul, ID.sneha, ID.priya]

const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString()
const daysFromNow = (n) => daysAgo(-n)

function actor(userId, name) {
  return { id: userId, name }
}

const NAMES = { [ID.aishwarya]: 'Aishwarya', [ID.rahul]: 'Rahul', [ID.sneha]: 'Sneha', [ID.priya]: 'Priya' }
const actorOf = (id) => actor(id, NAMES[id])

// Builds a full, realistic demo household from scratch (wiping any existing RoomieOS
// data first) and returns the id to log in as. Uses the real domain services wherever
// possible so activity/notification side effects are generated exactly like real usage.
export function seedDemoData() {
  clearAll()

  const users = [
    {
      id: ID.aishwarya,
      name: 'Aishwarya',
      email: 'aishwarya@roomieos.demo',
      password: 'demo1234',
      householdIds: [HOUSEHOLD_ID],
      currentHouseholdId: HOUSEHOLD_ID,
      createdAt: daysAgo(60),
    },
    {
      id: ID.rahul,
      name: 'Rahul',
      email: 'rahul@roomieos.demo',
      password: 'demo1234',
      householdIds: [HOUSEHOLD_ID],
      currentHouseholdId: HOUSEHOLD_ID,
      createdAt: daysAgo(58),
    },
    {
      id: ID.sneha,
      name: 'Sneha',
      email: 'sneha@roomieos.demo',
      password: 'demo1234',
      householdIds: [HOUSEHOLD_ID],
      currentHouseholdId: HOUSEHOLD_ID,
      createdAt: daysAgo(55),
    },
    {
      id: ID.priya,
      name: 'Priya',
      email: 'priya@roomieos.demo',
      password: 'demo1234',
      householdIds: [HOUSEHOLD_ID],
      currentHouseholdId: HOUSEHOLD_ID,
      createdAt: daysAgo(50),
    },
  ]
  insertMany(KEYS.users, users)

  const household = {
    id: HOUSEHOLD_ID,
    name: 'Sunshine PG, Whitefield',
    city: 'Bengaluru',
    description: 'A 3BHK shared by four friends near Whitefield.',
    monthlyBudget: 30000,
    numRooms: 3,
    currency: 'INR',
    inviteCode: 'SUNNY7',
    ownerId: ID.aishwarya,
    members: [
      { userId: ID.aishwarya, role: 'owner', joinedAt: daysAgo(60) },
      { userId: ID.rahul, role: 'admin', joinedAt: daysAgo(58) },
      { userId: ID.sneha, role: 'member', joinedAt: daysAgo(55) },
      { userId: ID.priya, role: 'member', joinedAt: daysAgo(50) },
    ],
    rules: [
      { id: 'r1', text: 'Quiet hours: 10 PM – 7 AM', addedBy: ID.aishwarya, addedAt: daysAgo(59) },
      { id: 'r2', text: 'Inform the group before having guests over', addedBy: ID.aishwarya, addedAt: daysAgo(59) },
      { id: 'r3', text: 'Clean shared spaces right after use', addedBy: ID.rahul, addedAt: daysAgo(50) },
      { id: 'r4', text: 'Log shared purchases in RoomieOS the same day', addedBy: ID.aishwarya, addedAt: daysAgo(45) },
    ],
    createdAt: daysAgo(60),
  }
  insert(KEYS.households, household)

  logActivity(HOUSEHOLD_ID, { actorId: ID.aishwarya, action: 'created the household', targetType: 'household' })
  ;[ID.rahul, ID.sneha, ID.priya].forEach((id) =>
    logActivity(HOUSEHOLD_ID, { actorId: id, action: 'joined the household', targetType: 'household' })
  )

  // ---- Expenses: ~2 months of spend across every category and every split method ----
  const expenseSeeds = [
    { d: 58, title: 'Rent - January', amount: 12000, category: 'Rent', paidBy: ID.aishwarya, splitMethod: 'equal', participants: ALL },
    { d: 56, title: 'Internet bill', amount: 999, category: 'Utilities', paidBy: ID.rahul, splitMethod: 'equal', participants: ALL },
    { d: 54, title: 'Big grocery run', amount: 2850, category: 'Groceries', paidBy: ID.sneha, splitMethod: 'equal', participants: ALL },
    { d: 50, title: 'Electricity - January', amount: 2100, category: 'Utilities', paidBy: ID.priya, splitMethod: 'equal', participants: ALL },
    { d: 47, title: 'Dinner at Truffles', amount: 3000, category: 'Food', paidBy: ID.aishwarya, splitMethod: 'equal', participants: ALL },
    { d: 44, title: 'Cleaning supplies', amount: 640, category: 'Cleaning', paidBy: ID.rahul, splitMethod: 'equal', participants: ALL },
    {
      d: 40,
      title: 'Movie night tickets',
      amount: 1200,
      category: 'Entertainment',
      paidBy: ID.sneha,
      splitMethod: 'percentage',
      participants: ALL,
      splitDetails: { [ID.aishwarya]: 30, [ID.rahul]: 30, [ID.sneha]: 20, [ID.priya]: 20 },
    },
    {
      d: 36,
      title: 'Airport cab share',
      amount: 450,
      category: 'Transport',
      paidBy: ID.priya,
      splitMethod: 'exact',
      participants: [ID.aishwarya, ID.priya],
      splitDetails: { [ID.aishwarya]: 300, [ID.priya]: 150 },
    },
    { d: 33, title: 'Rent - February', amount: 12000, category: 'Rent', paidBy: ID.rahul, splitMethod: 'equal', participants: ALL },
    { d: 30, title: 'Internet bill', amount: 999, category: 'Utilities', paidBy: ID.sneha, splitMethod: 'equal', participants: ALL },
    { d: 28, title: 'Vegetables & fruits', amount: 780, category: 'Groceries', paidBy: ID.aishwarya, splitMethod: 'equal', participants: ALL },
    { d: 24, title: 'Electricity - February', amount: 2450, category: 'Utilities', paidBy: ID.rahul, splitMethod: 'equal', participants: ALL },
    {
      d: 20,
      title: 'Weekend BBQ groceries',
      amount: 1650,
      category: 'Food',
      paidBy: ID.priya,
      splitMethod: 'shares',
      participants: ALL,
      splitDetails: { [ID.aishwarya]: 2, [ID.rahul]: 1, [ID.sneha]: 1, [ID.priya]: 2 },
    },
    { d: 15, title: 'Plumber visit', amount: 800, category: 'Maintenance', paidBy: ID.sneha, splitMethod: 'equal', participants: [ID.sneha, ID.rahul] },
    { d: 10, title: 'Grocery restock', amount: 2200, category: 'Groceries', paidBy: ID.aishwarya, splitMethod: 'equal', participants: ALL },
    { d: 6, title: 'Netflix + Spotify family plans', amount: 700, category: 'Entertainment', paidBy: ID.rahul, splitMethod: 'equal', participants: ALL },
    { d: 3, title: 'Cab share to mall', amount: 300, category: 'Transport', paidBy: ID.priya, splitMethod: 'equal', participants: [ID.sneha, ID.priya] },
    { d: 1, title: 'Dinner order - Swiggy', amount: 980, category: 'Food', paidBy: ID.aishwarya, splitMethod: 'equal', participants: ALL },
  ]
  expenseSeeds.forEach((seed) => {
    createExpense(
      {
        householdId: HOUSEHOLD_ID,
        title: seed.title,
        amount: seed.amount,
        category: seed.category,
        paidBy: seed.paidBy,
        participants: seed.participants,
        splitMethod: seed.splitMethod,
        splitDetails: seed.splitDetails || {},
        date: daysAgo(seed.d),
        notes: '',
      },
      actorOf(seed.paidBy)
    )
  })

  // ---- Settlements already recorded, partially clearing older balances ----
  recordSettlement({ householdId: HOUSEHOLD_ID, from: ID.sneha, to: ID.aishwarya, amount: 1500, date: daysAgo(25) }, actorOf(ID.sneha))
  recordSettlement({ householdId: HOUSEHOLD_ID, from: ID.priya, to: ID.rahul, amount: 800, date: daysAgo(12) }, actorOf(ID.priya))

  // ---- Recurring bills: one overdue, one due soon, one comfortably upcoming ----
  createBill(
    { householdId: HOUSEHOLD_ID, name: 'Rent', amount: 12000, category: 'Rent', frequency: 'monthly', nextDueDate: daysFromNow(2), responsibleId: ID.aishwarya, participants: ALL },
    actorOf(ID.aishwarya)
  )
  createBill(
    { householdId: HOUSEHOLD_ID, name: 'Internet', amount: 999, category: 'Internet', frequency: 'monthly', nextDueDate: daysFromNow(12), responsibleId: ID.rahul, participants: ALL },
    actorOf(ID.rahul)
  )
  createBill(
    { householdId: HOUSEHOLD_ID, name: 'Electricity', amount: 2200, category: 'Utilities', frequency: 'monthly', nextDueDate: daysAgo(3), responsibleId: ID.sneha, participants: ALL },
    actorOf(ID.sneha)
  )

  // ---- Chores: three recurring rotations at different points in their cycle, one completed one-off ----
  const kitchen = createChore(
    { householdId: HOUSEHOLD_ID, title: 'Kitchen cleanup', description: 'Wipe counters, wash dishes, take out kitchen trash.', priority: 'medium', recurring: { enabled: true }, rotationGroup: [ID.aishwarya, ID.rahul, ID.sneha, ID.priya] },
    actorOf(ID.aishwarya)
  )
  updateChore(kitchen.id, { rotationStartDate: daysAgo(35), completedWeeks: ['0', '1', '2'] })

  const bathroom = createChore(
    { householdId: HOUSEHOLD_ID, title: 'Bathroom cleaning', description: 'Scrub both bathrooms, refill soap and toilet paper.', priority: 'medium', recurring: { enabled: true }, rotationGroup: [ID.rahul, ID.sneha, ID.priya, ID.aishwarya] },
    actorOf(ID.aishwarya)
  )
  updateChore(bathroom.id, { rotationStartDate: daysAgo(28), completedWeeks: ['0', '1'] })

  const garbage = createChore(
    { householdId: HOUSEHOLD_ID, title: 'Take out the garbage', description: 'Bins go out Tuesday and Friday mornings.', priority: 'low', recurring: { enabled: true }, rotationGroup: [ID.sneha, ID.priya, ID.aishwarya, ID.rahul] },
    actorOf(ID.aishwarya)
  )
  updateChore(garbage.id, { rotationStartDate: daysAgo(21), completedWeeks: ['0'] })

  const chair = createChore(
    { householdId: HOUSEHOLD_ID, title: 'Fix the wobbly dining chair', description: 'Tighten the loose screws on the third chair.', priority: 'low', dueDate: daysAgo(5), recurring: { enabled: false }, assignedTo: ID.priya },
    actorOf(ID.aishwarya)
  )
  completeChore(chair, actorOf(ID.priya))

  // ---- Groceries: shopping list with a mix of purchased and pending ----
  const milk = addGroceryItem({ householdId: HOUSEHOLD_ID, item: 'Milk', quantity: 2, unit: 'litre', category: 'Dairy', priority: 'high' }, actorOf(ID.priya))
  addGroceryItem({ householdId: HOUSEHOLD_ID, item: 'Tomatoes', quantity: 1, unit: 'kg', category: 'Vegetables', priority: 'medium' }, actorOf(ID.sneha))
  const chips = addGroceryItem({ householdId: HOUSEHOLD_ID, item: 'Chips', quantity: 3, unit: 'packet', category: 'Snacks', priority: 'low' }, actorOf(ID.rahul))
  addGroceryItem({ householdId: HOUSEHOLD_ID, item: 'Dish soap', quantity: 1, unit: 'bottle', category: 'Cleaning', priority: 'medium' }, actorOf(ID.aishwarya))
  addGroceryItem({ householdId: HOUSEHOLD_ID, item: 'Toilet paper (12-pack)', quantity: 1, unit: 'pack', category: 'Personal', priority: 'high' }, actorOf(ID.sneha))
  const eggs = addGroceryItem({ householdId: HOUSEHOLD_ID, item: 'Eggs', quantity: 12, unit: 'unit', category: 'Kitchen', priority: 'medium' }, actorOf(ID.priya))
  markPurchased(chips.id, actorOf(ID.rahul), HOUSEHOLD_ID)
  markPurchased(eggs.id, actorOf(ID.priya), HOUSEHOLD_ID)
  void milk

  // ---- Shared inventory: long-running stock levels ----
  addInventoryItem({ householdId: HOUSEHOLD_ID, item: 'Rice', quantity: 4, unit: 'kg', minQuantity: 2 }, actorOf(ID.aishwarya))
  addInventoryItem({ householdId: HOUSEHOLD_ID, item: 'Cooking Oil', quantity: 1, unit: 'litre', minQuantity: 2 }, actorOf(ID.sneha))
  addInventoryItem({ householdId: HOUSEHOLD_ID, item: 'Milk (backup)', quantity: 0.5, unit: 'litre', minQuantity: 1 }, actorOf(ID.priya))
  addInventoryItem({ householdId: HOUSEHOLD_ID, item: 'Gas cylinder', quantity: 1, unit: 'cylinder', minQuantity: 1 }, actorOf(ID.rahul))
  addInventoryItem({ householdId: HOUSEHOLD_ID, item: 'Detergent', quantity: 0, unit: 'kg', minQuantity: 2 }, actorOf(ID.sneha))
  addInventoryItem({ householdId: HOUSEHOLD_ID, item: 'Toilet paper', quantity: 6, unit: 'roll', minQuantity: 4 }, actorOf(ID.aishwarya))

  // ---- Maintenance issues across every status ----
  const leak = reportIssue(
    { householdId: HOUSEHOLD_ID, title: 'Bathroom tap leaking', description: 'Common bathroom tap drips continuously, worse at night.', location: 'Common bathroom', priority: 'high' },
    actorOf(ID.sneha)
  )
  assignIssue(leak, ID.rahul, actorOf(ID.aishwarya))
  updateIssueStatus(leak, 'in-progress', actorOf(ID.rahul))

  reportIssue(
    { householdId: HOUSEHOLD_ID, title: 'WiFi router restarting randomly', description: 'Drops connection a few times a day.', location: 'Living room', priority: 'medium' },
    actorOf(ID.priya)
  )

  const fan = reportIssue(
    { householdId: HOUSEHOLD_ID, title: 'Ceiling fan wobbling', description: 'Bedroom 2 fan wobbles and makes noise at high speed.', location: 'Bedroom 2', priority: 'medium' },
    actorOf(ID.rahul)
  )
  assignIssue(fan, ID.priya, actorOf(ID.aishwarya))
  updateIssueStatus(fan, 'resolved', actorOf(ID.priya))

  // ---- Spread activity + notification timestamps so the feed looks lived-in, not seeded a second ago ----
  const activities = getAll(KEYS.activities).filter((a) => a.householdId === HOUSEHOLD_ID)
  writeCollection(
    KEYS.activities,
    activities.map((a, i, arr) => ({ ...a, createdAt: daysAgo(Math.round((30 * (arr.length - 1 - i)) / (arr.length - 1 || 1))) }))
  )

  const notifications = getAll(KEYS.notifications).filter((n) => n.householdId === HOUSEHOLD_ID)
  writeCollection(
    KEYS.notifications,
    notifications.map((n, i, arr) => ({
      ...n,
      createdAt: daysAgo(Math.round((10 * (arr.length - 1 - i)) / (arr.length - 1 || 1))),
      read: i < Math.floor(arr.length * 0.6),
    }))
  )

  writeValue(KEYS.session, { userId: ID.aishwarya })

  return { userId: ID.aishwarya, householdId: HOUSEHOLD_ID }
}
