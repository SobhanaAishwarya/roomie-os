import { KEYS, insert, update, remove, query } from './storageService'
import { generateId } from '../utils/id'
import { logActivity } from './activityService'

export const GROCERY_CATEGORIES = ['Vegetables', 'Dairy', 'Snacks', 'Cleaning', 'Kitchen', 'Personal', 'Other']
export const GROCERY_PRIORITIES = ['low', 'medium', 'high']

export function getGroceries(householdId) {
  return query(KEYS.groceries, (g) => g.householdId === householdId).sort(
    (a, b) => new Date(b.addedAt) - new Date(a.addedAt)
  )
}

export function addGroceryItem({ householdId, item, quantity, unit, category, priority }, actor) {
  const grocery = {
    id: generateId(),
    householdId,
    item: item.trim(),
    quantity: Number(quantity) || 1,
    unit: unit || 'unit',
    category: category || 'Other',
    priority: priority || 'medium',
    addedBy: actor.id,
    addedAt: new Date().toISOString(),
    purchased: false,
    purchasedBy: null,
    purchasedAt: null,
  }
  insert(KEYS.groceries, grocery)
  logActivity(householdId, {
    actorId: actor.id,
    action: `added "${grocery.item}" to groceries`,
    targetType: 'grocery',
    targetId: grocery.id,
  })
  return grocery
}

export function markPurchased(id, actor, householdId) {
  const updated = update(KEYS.groceries, id, {
    purchased: true,
    purchasedBy: actor.id,
    purchasedAt: new Date().toISOString(),
  })
  logActivity(householdId, {
    actorId: actor.id,
    action: `bought "${updated?.item}"`,
    targetType: 'grocery',
    targetId: id,
  })
  return updated
}

export function unmarkPurchased(id) {
  return update(KEYS.groceries, id, { purchased: false, purchasedBy: null, purchasedAt: null })
}

export function updateGroceryItem(id, patch) {
  return update(KEYS.groceries, id, patch)
}

export function deleteGroceryItem(id, actor, householdId) {
  remove(KEYS.groceries, id)
  logActivity(householdId, { actorId: actor.id, action: 'removed a grocery item', targetType: 'grocery', targetId: id })
}
