import { KEYS, getAll, insert, remove, query } from './storageService'
import { generateId } from '../utils/id'
import { computeBalances, simplifyDebts } from '../utils/calculations'
import { formatCurrency } from '../utils/formatters'
import { logActivity } from './activityService'
import { notify } from './notificationService'

export function getSettlements(householdId) {
  return query(KEYS.settlements, (s) => s.householdId === householdId).sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  )
}

// The core "who owes whom" engine: balance = amountPaid − amountOwed across every
// expense, then adjusted for settlements already recorded. Positive = should receive
// money, negative = owes money, zero = settled up.
export function getHouseholdBalances(householdId, memberIds) {
  const expenses = getAll(KEYS.expenses).filter((e) => e.householdId === householdId)
  const settlements = getAll(KEYS.settlements).filter((s) => s.householdId === householdId)
  return computeBalances(memberIds, expenses, settlements)
}

// Reduces those balances to the minimum set of "A pays B" transactions.
export function getSuggestedSettlements(householdId, memberIds) {
  const balances = getHouseholdBalances(householdId, memberIds)
  const balanceRupees = Object.fromEntries(memberIds.map((id) => [id, balances[id]?.balance || 0]))
  return simplifyDebts(balanceRupees)
}

export function recordSettlement({ householdId, from, to, amount, date }, actor) {
  const settlement = {
    id: generateId(),
    householdId,
    from,
    to,
    amount: Number(amount),
    date: date || new Date().toISOString(),
  }
  insert(KEYS.settlements, settlement)

  logActivity(householdId, {
    actorId: actor.id,
    action: `settled ${formatCurrency(settlement.amount)}`,
    targetType: 'settlement',
    targetId: settlement.id,
  })
  notify(householdId, {
    userId: to,
    type: 'settlement',
    message: `${actor.name} settled ${formatCurrency(settlement.amount)} with you`,
    relatedType: 'settlement',
    relatedId: settlement.id,
  })

  return settlement
}

export function removeSettlement(id) {
  remove(KEYS.settlements, id)
}
