import { NavLink } from 'react-router-dom'
import { House, Info, LayoutGrid, ShoppingCart } from 'lucide-react'
import { NAV_ITEMS } from '../../content'

const ICONS = { '/': House, '/produk': LayoutGrid, '/tentang': Info }

export default function BottomTabBar({ cartCount = 0 }) {
  const items = [...NAV_ITEMS, { to: '/keranjang', label: 'Keranjang', icon: ShoppingCart }]
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="Navigasi utama">
      {items.map(({ to, label, icon: CustomIcon }) => {
        const Icon = CustomIcon || ICONS[to]
        return (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `relative flex h-16 flex-col items-center justify-center gap-1 text-xs ${isActive ? 'font-semibold text-brand' : 'text-muted'}`}>
            <Icon className="size-5" aria-hidden="true" />
            {label}
            {to === '/keranjang' && cartCount > 0 && <span className="absolute top-1/2 ml-7 grid size-5 place-items-center rounded-full bg-brand text-[11px] font-bold text-white">{cartCount}</span>}
          </NavLink>
        )
      })}
    </nav>
  )
}
