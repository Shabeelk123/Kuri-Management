const POSITIVE = 'bg-secondary-fixed text-on-secondary-container'
const PENDING = 'bg-warning-container text-on-warning-container'
const NEGATIVE = 'bg-error-container text-on-error-container'

const STATUS = {
  pending: { label: 'Waiting', className: PENDING, dot: 'bg-warning' },
  accepted: { label: 'Joined', className: POSITIVE, dot: 'bg-secondary' },
  declined: { label: 'Declined', className: NEGATIVE, dot: 'bg-error' },
  paid: { label: 'Paid', className: POSITIVE, dot: 'bg-secondary' },
  unpaid: { label: 'Not yet paid', className: PENDING, dot: 'bg-warning' },
  overdue: { label: 'Overdue', className: NEGATIVE, dot: 'bg-error' },
}

export default function StatusChip({ status, className = '' }) {
  const { label, className: statusClassName, dot } = STATUS[status] ?? STATUS.pending
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label-md text-label-md font-semibold ${statusClassName} ${className}`}
    >
      <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  )
}
