import { NavLink, Outlet } from 'react-router-dom'

export default function Layout() {
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">Inventory Admin</div>
        <nav className="nav">
          <NavLink to="/products">Products</NavLink>
        </nav>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}
