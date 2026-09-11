import { describe, expect, it } from 'vitest'
import { computeBalances, getExpenseSharesPaise, simplifyDebts, validateSplit } from './calculations'
import { toRupees } from './calculations'

const [a, b, c] = ['a', 'b', 'c']
const members = [a, b, c]

describe('equal split', () => {
  it('splits the ₹3,000 dinner example evenly', () => {
    const expense = { amount: 3000, paidBy: a, participants: members, splitMethod: 'equal', splitDetails: {} }
    const shares = getExpenseSharesPaise(expense)
    expect(toRupees(shares.a)).toBe(1000)
    expect(toRupees(shares.b)).toBe(1000)
    expect(toRupees(shares.c)).toBe(1000)

    const balances = computeBalances(members, [expense], [])
    expect(balances.a.balance).toBe(2000)
    expect(balances.b.balance).toBe(-1000)
    expect(balances.c.balance).toBe(-1000)

    const settlements = simplifyDebts({ a: balances.a.balance, b: balances.b.balance, c: balances.c.balance })
    expect(settlements).toEqual(
      expect.arrayContaining([
        { from: 'b', to: 'a', amount: 1000 },
        { from: 'c', to: 'a', amount: 1000 },
      ])
    )
  })
})

describe('exact / percentage / shares splits', () => {
  it('exact amounts must sum to the total', () => {
    expect(
      validateSplit({ amount: 1000, participants: [a, b], splitMethod: 'exact', splitDetails: { a: 400, b: 500 } })
    ).toMatch(/add up/)
    expect(
      validateSplit({ amount: 1000, participants: [a, b], splitMethod: 'exact', splitDetails: { a: 400, b: 600 } })
    ).toBeNull()
  })

  it('percentage splits distribute proportionally', () => {
    const expense = {
      amount: 2000,
      paidBy: a,
      participants: members,
      splitMethod: 'percentage',
      splitDetails: { a: 50, b: 25, c: 25 },
    }
    const shares = getExpenseSharesPaise(expense)
    expect(toRupees(shares.a)).toBe(1000)
    expect(toRupees(shares.b)).toBe(500)
    expect(toRupees(shares.c)).toBe(500)
  })

  it('share-based splits distribute proportionally to share counts', () => {
    const expense = {
      amount: 4000,
      paidBy: a,
      participants: members,
      splitMethod: 'shares',
      splitDetails: { a: 2, b: 1, c: 1 },
    }
    const shares = getExpenseSharesPaise(expense)
    expect(toRupees(shares.a)).toBe(2000)
    expect(toRupees(shares.b)).toBe(1000)
    expect(toRupees(shares.c)).toBe(1000)
  })
})

describe('settlements zero out balances', () => {
  it('recording the suggested settlements settles everyone', () => {
    const expense = { amount: 3000, paidBy: a, participants: members, splitMethod: 'equal', splitDetails: {} }
    const settlements = [
      { from: b, to: a, amount: 1000 },
      { from: c, to: a, amount: 1000 },
    ]
    const balances = computeBalances(members, [expense], settlements)
    expect(balances.a.balance).toBe(0)
    expect(balances.b.balance).toBe(0)
    expect(balances.c.balance).toBe(0)
  })
})
