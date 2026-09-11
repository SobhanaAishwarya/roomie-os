import { useMemo, useState } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useBills } from '../hooks/useBills'
import { useChores } from '../hooks/useChores'
import { useMaintenance } from '../hooks/useMaintenance'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import Avatar from '../components/common/Avatar'
import { ChevronLeftIcon, ChevronRightIcon, RepeatIcon } from '../components/common/icons'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

export default function CalendarPage() {
  const { members } = useHousehold()
  const { bills } = useBills()
  const { chores, getAssignee } = useChores()
  const { issues } = useMaintenance()

  const [cursor, setCursor] = useState(() => new Date())
  const nameOf = (id) => members.find((m) => m.userId === id)?.name || 'Someone'

  const monthLabel = cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })

  const days = useMemo(() => {
    const year = cursor.getFullYear()
    const month = cursor.getMonth()
    const firstOfMonth = new Date(year, month, 1)
    const startOffset = firstOfMonth.getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const cells = []
    for (let i = 0; i < startOffset; i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d))
    while (cells.length % 7 !== 0) cells.push(null)
    return cells
  }, [cursor])

  const eventsFor = (date) => {
    if (!date) return []
    const events = []
    bills.forEach((b) => {
      if (b.nextDueDate && sameDay(new Date(b.nextDueDate), date)) {
        events.push({ type: 'bill', label: `${b.name} due`, tone: 'info' })
      }
    })
    chores.forEach((c) => {
      if (!c.recurring?.enabled && c.dueDate && sameDay(new Date(c.dueDate), date)) {
        events.push({ type: 'chore', label: c.title, tone: 'accent' })
      }
    })
    issues.forEach((i) => {
      if (sameDay(new Date(i.createdAt), date)) {
        events.push({ type: 'maintenance', label: i.title, tone: 'warning' })
      }
    })
    return events
  }

  const today = new Date()
  const recurringChores = chores.filter((c) => c.recurring?.enabled)

  return (
    <div className="page-stack">
      <PageHeader title="Calendar" subtitle="Bills, chores, and maintenance in one view." />

      <Card>
        <div className="calendar-header">
          <Button variant="ghost" size="sm" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}>
            <ChevronLeftIcon width={16} height={16} />
          </Button>
          <h3>{monthLabel}</h3>
          <Button variant="ghost" size="sm" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}>
            <ChevronRightIcon width={16} height={16} />
          </Button>
        </div>
        <div className="calendar-grid">
          {WEEKDAYS.map((w) => (
            <div key={w} className="calendar-weekday">{w}</div>
          ))}
          {days.map((date, i) => {
            const events = eventsFor(date)
            return (
              <div key={i} className={`calendar-cell ${date && sameDay(date, today) ? 'calendar-cell-today' : ''} ${!date ? 'calendar-cell-empty' : ''}`}>
                {date && (
                  <>
                    <span className="calendar-date">{date.getDate()}</span>
                    <div className="calendar-events">
                      {events.slice(0, 2).map((e, idx) => (
                        <span key={idx} className={`calendar-event calendar-event-${e.tone}`}>{e.label}</span>
                      ))}
                      {events.length > 2 && <span className="calendar-event-more">+{events.length - 2} more</span>}
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </Card>

      <Card>
        <h2 className="section-heading">
          <span className="section-icon"><RepeatIcon /></span>
          This week's rotation
        </h2>
        {recurringChores.length === 0 ? (
          <p className="empty-hint">No recurring chores set up yet.</p>
        ) : (
          <ul className="mini-list">
            {recurringChores.map((c) => (
              <li key={c.id} className="mini-list-item">
                <span>{c.title}</span>
                <span className="chore-assignee">
                  <Avatar name={nameOf(getAssignee(c))} size={22} /> {nameOf(getAssignee(c))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
