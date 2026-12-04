import { useNavigate } from 'react-router-dom'
import Icon from './Icon'

export default function TopBar({ title, subtitle, showBack = false, rightSlot }) {
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 w-full z-50 pt-safe bg-surface-container-lowest/85 backdrop-blur-xl border-b border-outline-variant/40">
      <div className="h-16 max-w-xl mx-auto px-margin flex items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm min-w-0">
          {showBack && (
            <button
              aria-label="Go back"
              onClick={() => navigate(-1)}
              className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center text-primary hover:bg-surface-container active:bg-surface-container-high transition-colors shrink-0"
              type="button"
            >
              <Icon name="arrow_back" className="text-2xl" />
            </button>
          )}
          <div className="flex flex-col min-w-0">
            <span className="font-headline-md text-headline-md text-primary leading-6 truncate">
              {title}
            </span>
            {subtitle && (
              <span className="font-label-md text-label-md text-on-surface-variant font-medium leading-4 truncate">
                {subtitle}
              </span>
            )}
          </div>
        </div>
        {rightSlot}
      </div>
    </header>
  )
}
