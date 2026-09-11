// All internal money math is done in integer paise to avoid floating-point drift.
export const toPaise = (rupees) => Math.round((Number(rupees) || 0) * 100)
export const toRupees = (paise) => paise / 100

// Splits `totalPaise` (an integer) across `weights` proportionally, returning
// integer paise per weight whose sum is exactly `totalPaise` (largest-remainder method).
function distributeByWeights(totalPaise, weights) {
  const totalWeight = weights.reduce((sum, w) => sum + w, 0)
  if (totalWeight <= 0) return weights.map(() => 0)

  const raw = weights.map((w) => (totalPaise * w) / totalWeight)
  const floors = raw.map(Math.floor)
  const allocated = floors.reduce((sum, v) => sum + v, 0)
  const remainder = totalPaise - allocated

  const byFractionDesc = raw
    .map((r, i) => ({ i, frac: r - floors[i] }))
    .sort((a, b) => b.frac - a.frac)

  const result = [...floors]
  for (let k = 0; k < remainder; k++) {
    result[byFractionDesc[k % byFractionDesc.length].i] += 1
  }
  return result
}

// Returns { personId: sharePaise } for one expense. Shares always sum to the
// expense's total paise (exact splits are validated to sum to the total beforehand).
export function getExpenseSharesPaise(expense) {
  const { participants, splitMethod, splitDetails = {} } = expense
  const totalPaise = toPaise(expense.amount)

  if (splitMethod === 'exact') {
    return Object.fromEntries(
      participants.map((id) => [id, toPaise(splitDetails[id])])
    )
  }

  const weights =
    splitMethod === 'equal'
      ? participants.map(() => 1)
      : participants.map((id) => Number(splitDetails[id]) || 0)

  const shares = distributeByWeights(totalPaise, weights)
  return Object.fromEntries(participants.map((id, i) => [id, shares[i]]))
}

// Validates that a split's inputs are internally consistent before it becomes an expense.
export function validateSplit({ amount, participants, splitMethod, splitDetails = {} }) {
  if (!participants || participants.length === 0) return 'Select at least one participant.'
  if (!amount || Number(amount) <= 0) return 'Enter an amount greater than zero.'

  if (splitMethod === 'exact') {
    const sum = participants.reduce((s, id) => s + (Number(splitDetails[id]) || 0), 0)
    if (Math.abs(sum - Number(amount)) > 0.01) {
      return `Exact amounts must add up to the total (currently ${sum.toFixed(2)} of ${Number(amount).toFixed(2)}).`
    }
  } else if (splitMethod === 'percentage') {
    const sum = participants.reduce((s, id) => s + (Number(splitDetails[id]) || 0), 0)
    if (Math.abs(sum - 100) > 0.01) {
      return `Percentages must add up to 100% (currently ${sum.toFixed(2)}%).`
    }
  } else if (splitMethod === 'shares') {
    const sum = participants.reduce((s, id) => s + (Number(splitDetails[id]) || 0), 0)
    if (sum <= 0) return 'Enter share values greater than zero for at least one person.'
  }

  return null
}

// Computes, for every member: how much they paid, how much they owe across all
// expenses, any recorded settlements, and their net balance (paid − owed, adjusted
// for settlements). Positive balance = should receive money; negative = owes money.
export function computeBalances(memberIds, expenses, settlements) {
  const paidPaise = {}
  const owedPaise = {}
  memberIds.forEach((id) => {
    paidPaise[id] = 0
    owedPaise[id] = 0
  })

  expenses.forEach((expense) => {
    paidPaise[expense.paidBy] = (paidPaise[expense.paidBy] || 0) + toPaise(expense.amount)
    const shares = getExpenseSharesPaise(expense)
    Object.entries(shares).forEach(([personId, sharePaise]) => {
      owedPaise[personId] = (owedPaise[personId] || 0) + sharePaise
    })
  })

  const balancePaise = {}
  memberIds.forEach((id) => {
    balancePaise[id] = (paidPaise[id] || 0) - (owedPaise[id] || 0)
  })

  // A settlement is a direct payment from `from` to `to` that settles debt
  // outside of any shared expense: it moves both balances toward zero.
  settlements.forEach((s) => {
    const amountPaise = toPaise(s.amount)
    balancePaise[s.from] = (balancePaise[s.from] || 0) + amountPaise
    balancePaise[s.to] = (balancePaise[s.to] || 0) - amountPaise
  })

  const result = {}
  memberIds.forEach((id) => {
    result[id] = {
      paid: toRupees(paidPaise[id] || 0),
      owed: toRupees(owedPaise[id] || 0),
      balance: toRupees(balancePaise[id] || 0),
    }
  })
  return result
}

// Reduces a set of net balances into a minimal-ish list of "from pays to amount"
// transactions using a greedy largest-creditor/largest-debtor match.
export function simplifyDebts(balanceRupeesByPerson) {
  const creditors = []
  const debtors = []

  Object.entries(balanceRupeesByPerson).forEach(([id, balance]) => {
    const paise = toPaise(balance)
    if (paise > 0) creditors.push({ id, amount: paise })
    else if (paise < 0) debtors.push({ id, amount: -paise })
  })

  creditors.sort((a, b) => b.amount - a.amount)
  debtors.sort((a, b) => b.amount - a.amount)

  const transactions = []
  let ci = 0
  let di = 0
  while (ci < creditors.length && di < debtors.length) {
    const creditor = creditors[ci]
    const debtor = debtors[di]
    const amount = Math.min(creditor.amount, debtor.amount)

    if (amount > 0) {
      transactions.push({ from: debtor.id, to: creditor.id, amount: toRupees(amount) })
    }

    creditor.amount -= amount
    debtor.amount -= amount
    if (creditor.amount === 0) ci++
    if (debtor.amount === 0) di++
  }

  return transactions
}
