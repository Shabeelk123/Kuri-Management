import { useNavigate } from 'react-router-dom'
import Icon from '../../components/Icon'
import TopBar from '../../components/TopBar'
import Button from '../../components/Button'
import KuriCard from '../../components/KuriCard'
import { SkeletonList } from '../../components/Skeleton'
import OrganizerBottomNav from '../../components/OrganizerBottomNav'
import { useOrganizerKuris } from '../../hooks/useOrganizerKuris'
import { useAuth } from '../../lib/AuthContext'
import { currentRoundIndex } from '../../lib/dates'
import { formatCurrency } from '../../lib/format'

function roundText(kuri) {
  if (kuri.status === 'completed') return 'All rounds finished'
  const round = currentRoundIndex(kuri)
  return round === null ? 'No round open yet' : `Round ${round + 1} of ${kuri.num_months}`
}

function percentDone(kuri) {
  if (kuri.status === 'completed') return 100
  const round = currentRoundIndex(kuri)
  return round === null ? 0 : Math.round(((round + 1) / kuri.num_months) * 100)
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { kuris, loading } = useOrganizerKuris(user?.id)

  const active = kuris.filter((k) => k.status !== 'completed')
  const totalPot = active.reduce((sum, k) => sum + Number(k.total_amount), 0)

  return (
    <>
      <TopBar title="Kuri Ledger" subtitle="Organizer" />
      <main className="flex-1 flex flex-col relative w-full max-w-xl mx-auto pt-header-safe pb-28 px-margin bg-surface min-h-screen">
        <div className="flex flex-col w-full gap-4 pt-1">
          {/* Summary hero */}
          <section
            aria-label="Summary"
            className="rounded-2xl bg-gradient-to-br from-primary-container to-tertiary p-5 text-on-primary shadow-brand"
          >
            <span className="font-label-caps text-label-caps uppercase tracking-wider text-on-primary-container">
              Total pot across active Kuris
            </span>
            <div className="font-numeric-hero text-numeric-hero mt-1">{formatCurrency(totalPot)}</div>
            <div className="mt-3 flex items-center gap-2 text-on-primary-container">
              <Icon name="groups" className="text-[18px]" />
              <span className="font-label-md text-label-md">
                {active.length} active {active.length === 1 ? 'Kuri' : 'Kuris'}
                {kuris.length > active.length && ` · ${kuris.length - active.length} completed`}
              </span>
            </div>
          </section>

          <div className="flex items-center justify-between">
            <h1 className="font-headline-lg text-headline-lg text-primary">Your Kuris</h1>
            <button
              onClick={() => navigate('/organizer/new')}
              className="h-10 pl-3 pr-4 rounded-full bg-primary text-on-primary font-label-lg text-label-lg flex items-center gap-1 hover:brightness-125 active:scale-[0.97] transition-all"
              type="button"
            >
              <Icon name="add" className="text-[20px]" />
              New Kuri
            </button>
          </div>

          {loading && <SkeletonList />}

          {!loading && kuris.length === 0 && (
            <div className="rounded-xl bg-surface-container-lowest border border-dashed border-outline-variant p-8 text-center flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-primary-fixed text-primary-container flex items-center justify-center">
                <Icon name="savings" className="text-3xl" filled />
              </div>
              <h2 className="font-headline-md text-headline-md text-primary">Start your first Kuri</h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-xs">
                Set the pot and the number of members, then invite people. We'll track every payment and every payout.
              </p>
              <Button className="mt-1" onClick={() => navigate('/organizer/new')}>
                Create a Kuri
              </Button>
            </div>
          )}

          {kuris.map((kuri) => (
            <KuriCard
              key={kuri.id}
              name={kuri.name}
              roundText={roundText(kuri)}
              completed={kuri.status === 'completed'}
              potLabel={kuri.schedule_type === 'occasion' ? 'Pot per round' : 'Monthly pot'}
              pot={kuri.total_amount}
              shareLabel="Each member pays"
              share={kuri.monthly_installment}
              percent={percentDone(kuri)}
              onClick={() => navigate(`/organizer/kuri/${kuri.id}`)}
            />
          ))}
        </div>
      </main>
      <OrganizerBottomNav />
    </>
  )
}
