import Icon from './Icon'
import ProgressBar from './ProgressBar'
import { formatCurrency } from '../lib/format'

/**
 * Summary card for a Kuri, used by both organizer and member lists.
 * Presentational only — callers pass already-derived values.
 */
export default function KuriCard({
  name,
  roundText,
  completed = false,
  potLabel,
  pot,
  shareLabel,
  share,
  percent = 0,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full text-left rounded-xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm hover:shadow-md p-4 transition-all active:scale-[0.99]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-headline-md text-headline-md text-on-surface leading-snug truncate">{name}</h3>
          <p className="font-label-md text-label-md text-on-surface-variant mt-0.5">{roundText}</p>
        </div>
        <span
          className={`shrink-0 px-2.5 py-1 rounded-full font-label-md text-label-md font-semibold ${
            completed
              ? 'bg-surface-container-high text-on-surface-variant'
              : 'bg-secondary-fixed text-on-secondary-container'
          }`}
        >
          {completed ? 'Completed' : 'Active'}
        </span>
      </div>

      <div className="mt-4">
        <span className="font-label-md text-label-md text-on-surface-variant block">{potLabel}</span>
        <span className="font-numeric-hero-mobile text-numeric-hero-mobile text-primary">
          {formatCurrency(pot)}
        </span>
      </div>

      <ProgressBar percent={percent} className="mt-3" />

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-on-surface-variant">
          <Icon name="account_balance_wallet" className="text-[18px]" />
          <span className="font-label-md text-label-md">
            {shareLabel}{' '}
            <span className="font-bold text-on-surface">{formatCurrency(share)}</span>
          </span>
        </div>
        <Icon
          name="chevron_right"
          className="text-[22px] text-outline group-hover:translate-x-0.5 group-hover:text-primary-container transition-all"
        />
      </div>
    </button>
  )
}
