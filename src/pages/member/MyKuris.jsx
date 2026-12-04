import { useNavigate } from 'react-router-dom'
import Icon from '../../components/Icon'
import TopBar from '../../components/TopBar'
import BottomNav from '../../components/BottomNav'
import KuriCard from '../../components/KuriCard'
import { SkeletonList } from '../../components/Skeleton'
import { useMemberRecords } from '../../hooks/useMemberRecords'
import { useAuth } from '../../lib/AuthContext'
import { currentRoundIndex } from '../../lib/dates'
import { formatCurrency } from '../../lib/format'

export default function MyKuris() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { records, loading } = useMemberRecords(user)
  const accepted = records.filter((r) => r.status === 'accepted' && r.kuris)
  const monthlyTotal = accepted
    .filter((r) => r.kuris.status !== 'completed')
    .reduce((sum, r) => sum + Number(r.kuris.monthly_installment), 0)

  return (
    <>
      <TopBar title="Kuri Ledger" subtitle="Member" />
      <main className="flex-1 flex flex-col relative w-full max-w-xl mx-auto pt-header-safe pb-28 px-margin bg-surface min-h-screen">
        <div className="flex flex-col w-full gap-4 pt-1">
          <section
            aria-label="Summary"
            className="rounded-2xl bg-gradient-to-br from-primary-container to-tertiary p-5 text-on-primary shadow-brand"
          >
            <span className="font-label-caps text-label-caps uppercase tracking-wider text-on-primary-container">
              Your share per round
            </span>
            <div className="font-numeric-hero text-numeric-hero mt-1">{formatCurrency(monthlyTotal)}</div>
            <div className="mt-3 flex items-center gap-2 text-on-primary-container">
              <Icon name="groups" className="text-[18px]" />
              <span className="font-label-md text-label-md">
                Across {accepted.length} {accepted.length === 1 ? 'Kuri' : 'Kuris'}
              </span>
            </div>
          </section>

          <h1 className="font-headline-lg text-headline-lg text-primary">Your Kuris</h1>

          {loading && <SkeletonList count={2} />}

          {!loading && accepted.length === 0 && (
            <div className="rounded-xl bg-surface-container-lowest border border-dashed border-outline-variant p-8 text-center flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-primary-fixed text-primary-container flex items-center justify-center">
                <Icon name="mark_email_unread" className="text-3xl" filled />
              </div>
              <h2 className="font-headline-md text-headline-md text-primary">No Kuris yet</h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-xs">
                When an organizer invites you, it will show up under Invites. Accept it to join.
              </p>
              <button
                type="button"
                onClick={() => navigate('/member/invitations')}
                className="h-11 px-5 rounded-full bg-primary-container text-on-primary font-label-lg text-label-lg shadow-brand"
              >
                View invites
              </button>
            </div>
          )}

          {accepted.map((record) => {
            const kuri = record.kuris
            const roundIndex = currentRoundIndex(kuri)
            const completed = kuri.status === 'completed'
            const percent = completed
              ? 100
              : roundIndex === null
              ? 0
              : Math.round(((roundIndex + 1) / kuri.num_months) * 100)

            return (
              <KuriCard
                key={record.id}
                name={kuri.name}
                roundText={
                  completed
                    ? 'All rounds finished'
                    : roundIndex === null
                    ? 'No round open yet'
                    : `Round ${roundIndex + 1} of ${kuri.num_months}`
                }
                completed={completed}
                potLabel={kuri.schedule_type === 'occasion' ? 'Pot per round' : 'Monthly pot'}
                pot={kuri.total_amount}
                shareLabel="Your share"
                share={kuri.monthly_installment}
                percent={percent}
                onClick={() => navigate(`/member/kuri/${record.id}`)}
              />
            )
          })}
        </div>
      </main>
      <BottomNav />
    </>
  )
}
