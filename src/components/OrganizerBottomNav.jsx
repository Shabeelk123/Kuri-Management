import TabBar from './TabBar'

const ITEMS = [
  { to: '/organizer', label: 'My Kuris', icon: 'savings', end: true },
  { to: '/organizer/profile', label: 'Profile', icon: 'account_circle', end: false },
]

export default function OrganizerBottomNav() {
  return <TabBar items={ITEMS} label="Organizer navigation" />
}
