import { KEYS, insert, update, remove, query } from './storageService'
import { generateId } from '../utils/id'
import { logActivity } from './activityService'
import { notify } from './notificationService'

export function getInventory(householdId) {
  return query(KEYS.inventory, (i) => i.householdId === householdId).sort((a, b) => a.item.localeCompare(b.item))
}

export function getInventoryStatus(item) {
  if (item.quantity <= 0) return 'out'
  if (item.quantity <= item.minQuantity) return 'low'
  return 'available'
}

export function addInventoryItem({ householdId, item, quantity, unit, minQuantity }, actor) {
  const entry = {
    id: generateId(),
    householdId,
    item: item.trim(),
    quantity: Number(quantity) || 0,
    unit: unit || 'unit',
    minQuantity: Number(minQuantity) || 1,
    updatedAt: new Date().toISOString(),
  }
  insert(KEYS.inventory, entry)
  logActivity(householdId, {
    actorId: actor.id,
    action: `added "${entry.item}" to shared inventory`,
    targetType: 'inventory',
    targetId: entry.id,
  })
  return entry
}

export function setQuantity(item, quantity, actor) {
  const updated = update(KEYS.inventory, item.id, {
    quantity: Math.max(0, Number(quantity) || 0),
    updatedAt: new Date().toISOString(),
  })
  if (getInventoryStatus(updated) !== 'available' && getInventoryStatus(item) === 'available') {
    notify(item.householdId, {
      type: 'inventory-low',
      message: `${updated.item} is running ${getInventoryStatus(updated) === 'out' ? 'out' : 'low'}`,
      relatedType: 'inventory',
      relatedId: item.id,
    })
  }
  logActivity(item.householdId, {
    actorId: actor.id,
    action: `updated "${item.item}" stock`,
    targetType: 'inventory',
    targetId: item.id,
  })
  return updated
}

export function updateInventoryItem(id, patch) {
  return update(KEYS.inventory, id, patch)
}

export function deleteInventoryItem(id, actor, householdId) {
  remove(KEYS.inventory, id)
  logActivity(householdId, {
    actorId: actor.id,
    action: 'removed an inventory item',
    targetType: 'inventory',
    targetId: id,
  })
}
