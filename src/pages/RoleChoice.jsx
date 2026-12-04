import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'

const HIGHLIGHTS = [
  { icon: 'payments', text: 'Track every payment' },
  { icon: 'casino', text: 'Fair, transparent payouts' },
  { icon: 'notifications_active', text: 'Instant updates' },
]

function RoleButton({ onClick, icon, title, description, primary = false }) {
  return (
    <button
      onClick={onClick}
      type="button"
      className={`group w-full text-left rounded-xl p-4 flex items-center gap-4 transition-all active:scale-[0.99] ${
        primary
          ? 'bg-primary-container text-on-primary shadow-brand hover:brightness-110'
          : 'bg-surface-container-lowest text-on-surface border border-outline-variant/60 shadow-sm hover:shadow-md'
      }`}
    >
      <span
        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
          primary ? 'bg-white/15 text-on-primary' : 'bg-primary-fixed text-primary-container'
        }`}
      >
        <Icon name={icon} className="text-2xl" filled />
      </span>
      <span className="min-w-0 flex-1">
        <span className="font-headline-md text-headline-md block leading-tight">{title}</span>
        <span
          className={`font-body-md text-body-md block mt-0.5 ${
            primary ? 'text-on-primary-container' : 'text-on-surface-variant'
          }`}
        >
          {description}
        </span>
      </span>
      <Icon
        name="arrow_forward"
        className="text-xl shrink-0 group-hover:translate-x-0.5 transition-transform"
      />
    </button>
  )
}

export default function RoleChoice() {
  const navigate = useNavigate()

  return (
    <main className="flex-1 flex flex-col w-full max-w-xl mx-auto pt-safe pb-safe px-margin bg-surface min-h-screen">
      <header className="flex flex-col items-center text-center mt-12 mb-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-container to-tertiary text-on-primary flex items-center justify-center shadow-brand mb-5">
          <Icon name="savings" className="text-[34px]" filled />
        </div>
        <h1 className="font-headline-xl-mobile text-headline-xl-mobile text-primary">Kuri Ledger</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xs mt-2">
          Run or join a savings circle with every payment and payout in one place.
        </p>
      </header>

      <section aria-label="Choose how you use Kuri Ledger" className="flex flex-col gap-3">
        <RoleButton
          primary
          onClick={() => navigate('/organizer/login')}
          icon="flag_circle"
          title="I organize a Kuri"
          description="Create a group, invite members, run rounds"
        />
        <RoleButton
          onClick={() => navigate('/member/login')}
          icon="group_add"
          title="I'm in a Kuri"
          description="Accept invites and follow your payments"
        />
      </section>

      <ul className="mt-8 grid grid-cols-3 gap-2">
        {HIGHLIGHTS.map(({ icon, text }) => (
          <li
            key={text}
            className="flex flex-col items-center text-center gap-1.5 rounded-xl bg-surface-container-lowest border border-outline-variant/40 px-2 py-3"
          >
            <Icon name={icon} className="text-[22px] text-primary-container" />
            <span className="font-label-md text-label-md text-on-surface-variant leading-tight">{text}</span>
          </li>
        ))}
      </ul>

      <footer className="mt-auto pt-8 pb-4 flex items-center justify-center gap-1.5 text-on-surface-variant">
        <Icon name="lock" className="text-base" />
        <span className="font-label-md text-label-md">No ads. No fees. Your data stays private.</span>
      </footer>
    </main>
  )
}
