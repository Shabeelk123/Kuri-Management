import { useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Icon from '../../components/Icon'
import TopBar from '../../components/TopBar'
import Card from '../../components/Card'
import Button from '../../components/Button'
import ProgressBar from '../../components/ProgressBar'
import StatusChip from '../../components/StatusChip'
import RecipientReel, { buildReelSpin } from '../../components/RecipientReel'
import OrganizerBottomNav from '../../components/OrganizerBottomNav'
import { useKuriDetail } from '../../hooks/useKuriDetail'
import { supabase } from '../../lib/supabase'
import { currentRoundIndex, roundLabel, dueDateForMonth } from '../../lib/dates'
import { formatCurrency, formatDate } from '../../lib/format'

const TABS = ['Overview', 'Members', 'Payments', 'Pick recipient', 'Past recipients']

export default function KuriDetail() {
  const { kuriId } = useParams()
  const { kuri, members, payments, recipients, loading, refresh } = useKuriDetail(kuriId)
  const [tab, setTab] = useState('Overview')

  if (loading || !kuri) {
    return (
      <>
        <TopBar title="Kuri" showBack />
        <main className="flex-1 flex flex-col w-full max-w-xl mx-auto pt-4 pb-28 px-margin">
          <p className="font-body-md text-body-md text-on-surface-variant">LoadingÃ¢â‚¬Â¦</p>
        </main>
        <OrganizerBottomNav />
      </>
    )
  }

  const roundIndex = currentRoundIndex(kuri)
  const accepted = members.filter((m) => m.status === 'accepted')

  let subtitle
  if (kuri.status === 'completed') {
    subtitle = 'Completed'
  } else if (roundIndex === null) {
    subtitle = 'No round open yet'
  } else {
    subtitle = `Round ${roundIndex + 1} of ${kuri.num_months}`
  }

  return (
    <>
      <TopBar title={kuri.name} subtitle={subtitle} showBack />
      <main className="flex-1 flex flex-col relative w-full max-w-xl mx-auto pt-4 pb-28 px-margin bg-surface">
        <div className="flex gap-2 overflow-x-auto py-1 mb-3 -mx-margin px-margin">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`shrink-0 px-3.5 py-2 rounded-full font-label-md text-label-md font-semibold transition-colors ${
                tab === t
                  ? 'bg-primary-container text-on-primary'
                  : 'bg-surface-container-high text-on-surface-variant'
              }`}
              type="button"
            >
              {t}
            </button>
          ))}
        </div>

        {tab === 'Overview' && (
          <OverviewTab kuri={kuri} members={accepted} payments={payments} roundIndex={roundIndex} onChange={refresh} />
        )}
        {tab === 'Members' && <MembersTab kuri={kuri} members={members} onChange={refresh} />}
        {tab === 'Payments' && (
          <PaymentsTab kuri={kuri} members={accepted} payments={payments} roundIndex={roundIndex} onChange={refresh} />
        )}
        {tab === 'Pick recipient' && (
          <PickRecipientTab kuri={kuri} members={accepted} recipients={recipients} roundIndex={roundIndex} onChange={refresh} />
        )}
        {tab === 'Past recipients' && (
          <PastRecipientsTab kuri={kuri} recipients={recipients} members={members} />
        )}
      </main>
      <OrganizerBottomNav />
    </>
  )
}

const DUE_DAYS = [1, 5, 10, 15, 20, 25]

function OverviewTab({ kuri, members, payments, roundIndex, onChange }) {
  const navigate = useNavigate()
  const isOccasion = kuri.schedule_type === 'occasion'
  const noRoundOpen = isOccasion && roundIndex === null

  const paidThisRound = noRoundOpen ? [] : payments.filter((p) => p.month === roundIndex)
  const collected = paidThisRound.reduce((sum, p) => sum + Number(p.amount), 0)
  const expected = members.length * Number(kuri.monthly_installment)
  const unpaidCount = members.length - paidThisRound.length
  const dueDate = !isOccasion && roundIndex !== null ? dueDateForMonth(kuri, roundIndex) : null
  const isPastDue = dueDate ? new Date() > new Date(`${dueDate}T23:59:59`) : false

  const [name, setName] = useState(kuri.name)
  const [dueDay, setDueDay] = useState(kuri.due_day)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [opening, setOpening] = useState(false)

  async function saveDetails(e) {
    e.preventDefault()
    if (!supabase) return
    setSaving(true)
    setSaved(false)
    const { error } = await supabase.from('kuris').update({ name, due_day: dueDay }).eq('id', kuri.id)
    setSaving(false)
    if (error) {
      window.alert(`Couldn't save changes: ${error.message}`)
      return
    }
    setSaved(true)
    onChange()
  }

  async function deleteKuri() {
    if (!supabase) return
    setDeleting(true)
    const { error } = await supabase.from('kuris').delete().eq('id', kuri.id)
    if (error) {
      setDeleting(false)
      window.alert(`Couldn't delete this Kuri: ${error.message}`)
      return
    }
    navigate('/organizer')
  }

  async function openRound() {
    if (!supabase) return
    setOpening(true)
    const nextRound = roundIndex === null ? 0 : roundIndex + 1
    const { error } = await supabase.from('kuris').update({ current_round: nextRound }).eq('id', kuri.id)
    if (!error) {
      // Fire-and-forget: the round is already open; nothing waits on notifications landing.
      supabase.from('notifications').insert(
        members.map((m) => ({
          kuri_id: kuri.id,
          member_id: m.id,
          type: 'payment_due',
          message: `A payment is now due for "${kuri.name}" Ã¢â‚¬â€ ${formatCurrency(kuri.monthly_installment)} for Round ${nextRound + 1}.`,
        }))
      )
    }
    setOpening(false)
    onChange()
  }

  return (
    <div className="flex flex-col gap-4">
      {isOccasion && (
        <Card>
          <div className="flex items-center gap-2 mb-2">
            <Icon name="celebration" className="text-secondary text-xl" />
            <h3 className="font-headline-md text-headline-md text-primary">Round Control</h3>
          </div>
          {noRoundOpen ? (
            <p className="font-body-md text-body-md text-on-surface-variant mb-3">
              No round is open yet Ã¢â‚¬â€ members won't be asked to pay anything until you open one.
            </p>
          ) : (
            <p className="font-body-md text-body-md text-on-surface-variant mb-3">
              Round {roundIndex + 1} of {kuri.num_months} is currently open for payment.
            </p>
          )}
          {(noRoundOpen || roundIndex + 1 < kuri.num_months) && (
            <Button size="md" disabled={opening} onClick={openRound} icon={<Icon name="campaign" className="text-[18px]" />}>
              {opening ? 'OpeningÃ¢â‚¬Â¦' : `Open Round ${(roundIndex === null ? 0 : roundIndex + 1) + 1}`}
            </Button>
          )}
        </Card>
      )}

      {!noRoundOpen && (
        <Card>
          <div className="flex items-baseline justify-between mb-2">
            <h3 className="font-headline-md text-headline-md text-primary">
              {isOccasion ? "This Round's Collection" : "This Month's Collection"}
            </h3>
          </div>
          <ProgressBar percent={expected ? (collected / expected) * 100 : 0} className="mb-3" />
          <div className="flex items-center justify-between">
            <div>
              <span className="font-label-md text-label-md text-on-surface-variant block">Collected</span>
              <span className="font-numeric-sub text-numeric-sub font-bold text-primary">
                {formatCurrency(collected)}
              </span>
            </div>
            <div className="text-right">
              <span className="font-label-md text-label-md text-on-surface-variant block">Expected</span>
              <span className="font-numeric-sub text-numeric-sub font-bold text-on-surface-variant">
                {formatCurrency(expected)}
              </span>
            </div>
          </div>
          {dueDate && (
            <div className="mt-3 flex items-center gap-1.5 text-on-surface-variant">
              <Icon name="event" className="text-[16px]" />
              <span className="font-label-md text-label-md">Due {formatDate(dueDate)}</span>
            </div>
          )}
        </Card>
      )}

      {!noRoundOpen && (
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <span className="font-label-md text-label-md text-on-surface-variant">Members</span>
            <div className="font-headline-lg text-headline-lg text-primary mt-0.5">{members.length}</div>
          </Card>
          <Card>
            <span className="font-label-md text-label-md text-on-surface-variant">
              {isPastDue ? 'Overdue' : 'Not yet paid'}
            </span>
            <div
              className={`font-headline-lg text-headline-lg mt-0.5 ${isPastDue ? 'text-error' : 'text-secondary'}`}
            >
              {unpaidCount}
            </div>
          </Card>
        </div>
      )}

      <Card>
        <h3 className="font-headline-md text-headline-md text-primary mb-3">Kuri Settings</h3>
        <form onSubmit={saveDetails} className="flex flex-col gap-3">
          <div>
            <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="edit-kuri-name">
              Group Name
            </label>
            <input
              id="edit-kuri-name"
              className="w-full h-12 mt-1 px-3.5 bg-surface-container-low text-on-surface rounded-lg font-body-lg text-body-lg focus:outline-none"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="edit-due-day">
              Monthly Payment Due Day
            </label>
            <select
              id="edit-due-day"
              className="w-full h-12 mt-1 px-3.5 bg-surface-container-low text-on-surface rounded-lg font-body-lg text-body-lg focus:outline-none"
              value={dueDay}
              onChange={(e) => setDueDay(Number(e.target.value))}
            >
              {DUE_DAYS.map((day) => (
                <option key={day} value={day}>
                  {day}
                  {day === 1 ? 'st' : 'th'} of every month
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" size="md" variant="secondary" disabled={saving}>
            {saving ? 'SavingÃ¢â‚¬Â¦' : saved ? 'Saved Ã¢Å“â€œ' : 'Save changes'}
          </Button>
        </form>

        <div className="mt-5 pt-4 border-t border-surface-container">
          {!confirmingDelete ? (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="w-full h-12 rounded-lg text-error font-label-lg text-label-lg font-bold flex items-center justify-center gap-2 active:bg-error-container/30 transition-colors"
            >
              <Icon name="delete" className="text-[18px]" />
              Delete this Kuri
            </button>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="font-label-md text-label-md text-on-surface-variant text-center">
                This permanently deletes the Kuri, its members, payments, and history. This can't be
                undone.
              </p>
              <div className="flex gap-2">
                <Button variant="secondary" size="md" onClick={() => setConfirmingDelete(false)}>
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  size="md"
                  disabled={deleting}
                  onClick={deleteKuri}
                >
                  {deleting ? 'DeletingÃ¢â‚¬Â¦' : 'Yes, delete'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

function MembersTab({ kuri, members, onChange }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState(null)

  // Normalise to digits-only with country code, e.g. "919876543210"
  function cleanPhone(raw) {
    const d = raw.replace(/\D/g, '')
    if (d.startsWith('91') && d.length === 12) return d
    if (d.length === 10) return `91${d}`
    return d
  }

  async function addMember(e) {
    e.preventDefault()
    if (!supabase) return
    setAdding(true)
    setAddError(null)
    const cleaned = cleanPhone(phone)
    if (cleaned.length < 12) {
      setAdding(false)
      setAddError('Please enter a valid 10-digit mobile number.')
      return
    }
    const { data: newMember, error } = await supabase
      .from('members')
      .insert({
        kuri_id: kuri.id,
        name,
        phone: cleaned,
      })
      .select()
      .single()
    if (error) {
      setAdding(false)
      setAddError(error.message)
      return
    }
    // Fire-and-forget: the invite is already saved; nothing waits on the notification.
    supabase.from('notifications').insert({
      kuri_id: kuri.id,
      member_id: newMember.id,
      type: 'invited',
      message: `You've been invited to join "${kuri.name}" Ã¢â‚¬â€ ${formatCurrency(kuri.monthly_installment)}/month for ${kuri.num_months} months.`,
    })
    setName('')
    setPhone('')
    setAdding(false)
    onChange()
  }

  const [removingId, setRemovingId] = useState(null)
  const [confirmingRemoveId, setConfirmingRemoveId] = useState(null)

  async function removeMember(member) {
    if (!supabase) return
    setRemovingId(member.id)
    const { error } = await supabase.from('members').delete().eq('id', member.id)
    setRemovingId(null)
    setConfirmingRemoveId(null)
    if (error) {
      window.alert(
        member.has_received
          ? "Can't remove this member Ã¢â‚¬â€ they've already received a payout, which is part of the Kuri's permanent history."
          : error.message
      )
      return
    }
    onChange()
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <form onSubmit={addMember} className="flex flex-col gap-3">
          <h3 className="font-headline-md text-headline-md text-primary">Add Member</h3>
          <input
            className="w-full h-12 px-3.5 bg-surface-container-low text-on-surface rounded-lg font-body-lg text-body-lg placeholder:text-outline focus:outline-none"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <div className="relative flex items-center">
            <span className="absolute left-3.5 font-body-lg text-body-lg text-on-surface-variant select-none">+91</span>
            <input
              type="tel"
              inputMode="numeric"
              className="w-full h-12 pl-12 pr-3.5 bg-surface-container-low text-on-surface rounded-lg font-body-lg text-body-lg placeholder:text-outline focus:outline-none"
              placeholder="98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, ''))}
              maxLength={10}
              required
            />
          </div>

          {addError && <p className="font-label-md text-label-md text-error">{addError}</p>}

          <Button type="submit" size="md" disabled={adding} icon={<Icon name="person_add" className="text-[18px]" />}>
            {adding ? 'AddingÃ¢â‚¬Â¦' : 'Invite Member'}
          </Button>
        </form>
      </Card>

      <Card>
        <h3 className="font-headline-md text-headline-md text-primary mb-2">
          Members ({members.length})
        </h3>
        {members.length === 0 && (
          <p className="font-body-md text-body-md text-on-surface-variant">No members invited yet.</p>
        )}
        {members.map((m, i) => (
          <div key={m.id}>
            <div className="py-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h4 className="font-body-lg text-body-lg font-bold text-primary truncate">{m.name}</h4>
                <p className="font-label-md text-label-md text-on-surface-variant truncate">
                  +{m.phone}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <StatusChip status={m.status} />
                {!m.has_received &&
                  (confirmingRemoveId === m.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => removeMember(m)}
                        disabled={removingId === m.id}
                        className="h-8 px-2.5 rounded-lg bg-error text-on-error font-label-md text-label-md font-bold"
                      >
                        {removingId === m.id ? 'Ã¢â‚¬Â¦' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingRemoveId(null)}
                        className="h-8 px-2.5 rounded-lg bg-surface-container-high text-on-surface-variant font-label-md text-label-md"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Remove ${m.name}`}
                      onClick={() => setConfirmingRemoveId(m.id)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-error active:bg-error-container/30 transition-colors"
                    >
                      <Icon name="person_remove" className="text-[18px]" />
                    </button>
                  ))}
              </div>
            </div>
            {i < members.length - 1 && <div className="h-px bg-surface-container mx-2" />}
          </div>
        ))}
      </Card>
    </div>
  )
}

function PaymentsTab({ kuri, members, payments, roundIndex, onChange }) {
  const [pending, setPending] = useState(null)
  const [selectedRound, setSelectedRound] = useState(roundIndex ?? 0)
  const paidMemberIds = new Set(
    payments.filter((p) => p.month === selectedRound).map((p) => p.member_id)
  )

  async function togglePaid(member) {
    if (!supabase) return
    setPending(member.id)
    if (paidMemberIds.has(member.id)) {
      await supabase
        .from('payments')
        .delete()
        .eq('kuri_id', kuri.id)
        .eq('member_id', member.id)
        .eq('month', selectedRound)
    } else {
      const { error } = await supabase.from('payments').insert({
        kuri_id: kuri.id,
        member_id: member.id,
        month: selectedRound,
        amount: kuri.monthly_installment,
      })
      // Fire-and-forget: nothing in the UI waits on the notification landing,
      // so there's no reason to block "Mark paid" on this round-trip.
      // (skipped for past rounds being back-filled)
      if (!error && selectedRound >= roundIndex) {
        supabase.from('notifications').insert({
          kuri_id: kuri.id,
          member_id: member.id,
          type: 'payment_recorded',
          message: `Your payment of ${formatCurrency(kuri.monthly_installment)} for ${roundLabel(kuri, selectedRound)} was recorded.`,
        })
      }
    }
    setPending(null)
    onChange()
  }

  if (roundIndex === null) {
    return (
      <Card className="text-center py-8">
        <Icon name="celebration" className="text-3xl text-outline mb-2" />
        <p className="font-body-md text-body-md text-on-surface-variant">
          No round is open yet Ã¢â‚¬â€ open one from the Overview tab to start collecting payments.
        </p>
      </Card>
    )
  }

  return (
    <Card>
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={() => setSelectedRound((m) => Math.max(0, m - 1))}
          disabled={selectedRound === 0}
          aria-label="Previous round"
          className="w-9 h-9 rounded-full flex items-center justify-center text-primary disabled:opacity-30 active:bg-surface-container-high transition-colors"
        >
          <Icon name="chevron_left" className="text-xl" />
        </button>
        <h3 className="font-headline-md text-headline-md text-primary">
          {roundLabel(kuri, selectedRound)} Payments
        </h3>
        <button
          type="button"
          onClick={() => setSelectedRound((m) => Math.min(roundIndex, m + 1))}
          disabled={selectedRound >= roundIndex}
          aria-label="Next round"
          className="w-9 h-9 rounded-full flex items-center justify-center text-primary disabled:opacity-30 active:bg-surface-container-high transition-colors"
        >
          <Icon name="chevron_right" className="text-xl" />
        </button>
      </div>
      {members.length === 0 && (
        <p className="font-body-md text-body-md text-on-surface-variant">No accepted members yet.</p>
      )}
      {members.map((m, i) => {
        const isPaid = paidMemberIds.has(m.id)
        return (
          <div key={m.id}>
            <div className="py-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h4 className="font-body-lg text-body-lg font-bold text-primary truncate">{m.name}</h4>
                <StatusChip status={isPaid ? 'paid' : 'unpaid'} />
              </div>
              <button
                onClick={() => togglePaid(m)}
                disabled={pending === m.id}
                className={`h-10 px-4 rounded-lg font-label-md text-label-md font-bold active:scale-95 transition-transform shrink-0 ${
                  isPaid
                    ? 'bg-surface-container-high text-on-surface'
                    : 'bg-primary-container text-on-primary'
                }`}
                type="button"
              >
                {isPaid ? 'Mark unpaid' : 'Mark paid'}
              </button>
            </div>
            {i < members.length - 1 && <div className="h-px bg-surface-container mx-2" />}
          </div>
        )
      })}
    </Card>
  )
}

function PickRecipientTab({ kuri, members, recipients, roundIndex, onChange }) {
  const eligible = useMemo(() => members.filter((m) => !m.has_received), [members])
  // Rounds up to the current one that don't have a recipient yet Ã¢â‚¬â€ lets the
  // organizer enter past winners when migrating an already-running Kuri.
  const openRounds = useMemo(() => {
    if (roundIndex === null) return []
    const done = new Set(recipients.map((r) => r.month))
    return Array.from({ length: roundIndex + 1 }, (_, i) => i).filter((i) => !done.has(i))
  }, [recipients, roundIndex])
  const [chosenRound, setChosenRound] = useState(null)
  const targetRound = openRounds.includes(chosenRound) ? chosenRound : (openRounds[0] ?? null)
  const isBackdated = targetRound !== null && targetRound < roundIndex
  const [selected, setSelected] = useState(null)
  const [selectionType, setSelectionType] = useState('manual')
  const [reel, setReel] = useState(null)
  const [spinning, setSpinning] = useState(false)
  const [confirming, setConfirming] = useState(false)

  async function confirm() {
    if (!supabase || !selected || targetRound === null) return
    setConfirming(true)
    const { error } = await supabase.from('recipients').insert({
      kuri_id: kuri.id,
      month: targetRound,
      member_id: selected.id,
      selection_type: selectionType,
    })
    if (error) window.alert(`Couldn't confirm recipient: ${error.message}`)
    if (!error) {
      // Fire-and-forget: nothing waits on notifications landing.
      // Skipped for past rounds being back-filled, so members aren't spammed with old news.
      if (!isBackdated) {
        const message = `${selected.name} was picked to receive this month's ${formatCurrency(kuri.total_amount)} payout for "${kuri.name}".`
        supabase.from('notifications').insert(
          members.map((m) => ({
            kuri_id: kuri.id,
            member_id: m.id,
            type: 'recipient',
            message,
          }))
        )
      }
      setSelected(null)

      // These two are independent of each other, so run them together instead
      // of one after the other.
      const remainingEligible = members.filter((m) => !m.has_received && m.id !== selected.id).length
      await Promise.all([
        supabase.from('members').update({ has_received: true }).eq('id', selected.id),
        remainingEligible === 0
          ? supabase.from('kuris').update({ status: 'completed' }).eq('id', kuri.id)
          : Promise.resolve(),
      ])
    }
    setConfirming(false)
    if (!error) onChange()
  }

  function spin() {
    if (eligible.length === 0 || spinning) return
    const winner = eligible[Math.floor(Math.random() * eligible.length)]
    const { items, translateY } = buildReelSpin({ members: eligible, winnerId: winner.id })
    setSelected(null)
    setReel({ items, translateY: 0 })
    setSpinning(false)
    // Reset to the top instantly, then kick off the animated transition on the next frame.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setSpinning(true)
        setReel({ items, translateY })
      })
    })
    setTimeout(() => {
      setSpinning(false)
      setSelected(winner)
      setSelectionType('auto')
    }, 4000)
  }

  function pickManually(member) {
    if (spinning) return
    setSelected(member)
    setSelectionType('manual')
  }

  if (members.length === 0) {
    return (
      <Card className="text-center py-8">
        <Icon name="groups" className="text-3xl text-outline mb-2" />
        <p className="font-body-md text-body-md text-on-surface-variant">
          No accepted members yet Ã¢â‚¬â€ invite people from the Members tab first.
        </p>
      </Card>
    )
  }

  if (roundIndex === null) {
    return (
      <Card className="text-center py-8">
        <Icon name="celebration" className="text-3xl text-outline mb-2" />
        <p className="font-body-md text-body-md text-on-surface-variant">
          Open a round from the Overview tab before picking a recipient.
        </p>
      </Card>
    )
  }

  if (eligible.length === 0) {
    return (
      <Card className="text-center py-8">
        <Icon name="celebration" className="text-3xl text-secondary mb-2" />
        <p className="font-body-md text-body-md text-on-surface-variant">
          Every member has already received their payout for this Kuri.
        </p>
      </Card>
    )
  }

  if (targetRound === null) {
    return (
      <Card className="text-center py-8">
        <Icon name="check_circle" className="text-3xl text-secondary mb-2" />
        <p className="font-body-md text-body-md text-on-surface-variant">
          A recipient has been recorded for every round so far.
        </p>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {openRounds.length > 1 && (
        <Card>
          <h3 className="font-headline-md text-headline-md text-primary mb-2">Which round?</h3>
          <div className="flex gap-2 flex-wrap">
            {openRounds.map((r) => (
              <button
                key={r}
                type="button"
                disabled={spinning}
                onClick={() => { setChosenRound(r); setSelected(null) }}
                className={`px-3 py-2 rounded-full font-label-md text-label-md font-semibold ${
                  r === targetRound
                    ? 'bg-primary-container text-on-primary'
                    : 'bg-surface-container-high text-on-surface-variant'
                }`}
              >
                {roundLabel(kuri, r)}
              </button>
            ))}
          </div>
        </Card>
      )}
      <Card className="flex flex-col items-center py-6">
        <RecipientReel
          items={reel?.items ?? eligible}
          translateY={reel?.translateY ?? 0}
          spinning={spinning}
        />
        <Button
          variant="secondary"
          size="md"
          className="mt-5 max-w-[220px]"
          disabled={spinning || confirming}
          onClick={spin}
          icon={<Icon name="casino" className="text-[18px]" />}
        >
          {spinning ? 'DrawingÃ¢â‚¬Â¦' : 'Pick for me'}
        </Button>
        {selected && selectionType === 'auto' && !spinning && (
          <p className="font-body-lg text-body-lg font-bold text-primary mt-3">
            Ã°Å¸Å½â€° {selected.name} was picked!
          </p>
        )}
      </Card>

      <Card>
        <h3 className="font-headline-md text-headline-md text-primary mb-3">
          Or pick manually ({eligible.length})
        </h3>
        <div className="flex flex-col gap-2">
          {eligible.map((m) => (
            <button
              key={m.id}
              onClick={() => pickManually(m)}
              disabled={spinning}
              type="button"
              className={`text-left p-3 rounded-lg flex items-center justify-between transition-colors ${
                selected?.id === m.id
                  ? 'bg-primary-fixed text-on-primary-fixed'
                  : 'bg-surface-container-low text-on-surface'
              }`}
            >
              <span className="font-body-lg text-body-lg font-semibold">{m.name}</span>
              {selected?.id === m.id && <Icon name="check_circle" className="text-lg" />}
            </button>
          ))}
        </div>
      </Card>

      <div className="flex flex-col gap-3">
        <Button disabled={!selected || confirming || spinning} onClick={confirm}>
          {confirming
            ? 'ConfirmingÃ¢â‚¬Â¦'
            : selected
            ? `Confirm ${selected.name} for ${roundLabel(kuri, targetRound)}`
            : 'Confirm recipient'}
        </Button>
        <p className="font-label-md text-label-md text-on-surface-variant text-center">
          Confirming is permanent Ã¢â‚¬â€ it locks this month's recipient for everyone.
        </p>
      </div>
    </div>
  )
}

function PastRecipientsTab({ kuri, recipients, members }) {
  const memberById = useMemo(() => new Map(members.map((m) => [m.id, m])), [members])

  if (recipients.length === 0) {
    return (
      <Card>
        <p className="font-body-md text-body-md text-on-surface-variant">No recipients confirmed yet.</p>
      </Card>
    )
  }

  return (
    <Card>
      <h3 className="font-headline-md text-headline-md text-primary mb-2">Past Recipients</h3>
      {recipients.map((r, i) => (
        <div key={r.id}>
          <div className="py-3 flex items-center justify-between">
            <span className="font-body-lg text-body-lg text-on-surface">
              {roundLabel(kuri, r.month)}
            </span>
            <span className="font-label-lg text-label-lg font-bold text-primary">
              {memberById.get(r.member_id)?.name ?? 'Unknown'}
            </span>
          </div>
          {i < recipients.length - 1 && <div className="h-px bg-surface-container mx-2" />}
        </div>
      ))}
    </Card>
  )
}
