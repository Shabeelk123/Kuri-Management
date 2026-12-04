import { useState } from 'react'
import Icon from '../../components/Icon'
import TopBar from '../../components/TopBar'
import BottomNav from '../../components/BottomNav'
import Button from '../../components/Button'
import Card from '../../components/Card'
import { SkeletonList } from '../../components/Skeleton'
import { useMemberRecords } from '../../hooks/useMemberRecords'
import { useAuth } from '../../lib/AuthContext'
import { supabase } from '../../lib/supabase'
import { formatCurrency } from '../../lib/format'

export default function Invitations() {
  const { user } = useAuth()
  const { records, loading } = useMemberRecords(user)
  const [updating, setUpdating] = useState(null)
  const [error, setError] = useState(null)
  const pending = records.filter((r) => r.status === 'pending')

  async function respond(memberId, status) {
    if (!supabase) return
    setUpdating(memberId)
    setError(null)
    const { error: updateError } = await supabase
      .from('members')
      .update({ status, responded_at: new Date().toISOString() })
      .eq('id', memberId)
    if (updateError) {
      setUpdating(null)
      setError(`Couldn't save your response: ${updateError.message}`)
      return
    }
    window.location.reload()
  }

  return (
    <>
      <TopBar title="Kuri Ledger" subtitle="Invites" />
      <main className="flex-1 flex flex-col relative w-full max-w-xl mx-auto pt-header-safe pb-28 px-margin bg-surface min-h-screen">
        <div className="flex flex-col w-full gap-4 pt-1">
          <h1 className="font-headline-lg text-headline-lg text-primary">Invites</h1>

          {error && (
            <p role="alert" className="rounded-lg bg-error-container text-on-error-container px-3 py-2 font-label-md text-label-md">
              {error}
            </p>
          )}

          {loading && <SkeletonList count={2} />}

          {!loading && pending.length === 0 && (
            <div className="rounded-xl bg-surface-container-lowest border border-dashed border-outline-variant p-8 text-center flex flex-col items-center gap-2">
              <div className="w-14 h-14 rounded-full bg-primary-fixed text-primary-container flex items-center justify-center">
                <Icon name="mark_email_read" className="text-3xl" filled />
              </div>
              <h2 className="font-headline-md text-headline-md text-primary">You're all caught up</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">No pending invitations right now.</p>
            </div>
          )}

          {pending.map((record) => {
            const kuri = record.kuris
            if (!kuri) return null
            const busy = updating === record.id
            return (
              <Card key={record.id} className="p-5">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary-fixed text-primary-container flex items-center justify-center">
                    <Icon name="groups_3" className="text-[18px]" filled />
                  </span>
                  <span className="font-label-caps text-label-caps uppercase text-on-surface-variant tracking-wider">
                    Group invite
                  </span>
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface mt-3">{kuri.name}</h3>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-surface-container-low p-3">
                    <span className="font-label-md text-label-md text-on-surface-variant block">Your share</span>
                    <span className="font-numeric-sub text-numeric-sub text-primary">
                      {formatCurrency(kuri.monthly_installment)}
                    </span>
                  </div>
                  <div className="rounded-lg bg-surface-container-low p-3">
                    <span className="font-label-md text-label-md text-on-surface-variant block">Duration</span>
                    <span className="font-numeric-sub text-numeric-sub text-primary">
                      {kuri.num_months} {kuri.schedule_type === 'occasion' ? 'rounds' : 'months'}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button variant="secondary" size="md" disabled={busy} onClick={() => respond(record.id, 'declined')}>
                    Decline
                  </Button>
                  <Button size="md" disabled={busy} onClick={() => respond(record.id, 'accepted')}>
                    {busy ? 'Saving…' : 'Accept'}
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      </main>
      <BottomNav />
    </>
  )
}
