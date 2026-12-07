import { Outlet, ScrollRestoration } from 'react-router'
import Footer from '@/components/Footer/Footer'
import Header from '@/components/Header/Header'
import s from './Layout.module.scss'

// Page frame for every /:lang/* page. Pages own their width: content pages use
// <Container> (1240px), the home page has full-width blocks (banner, map).
export default function Layout() {
  return (
    <div className={s.layout}>
      <Header />
      <main className={s.main}>
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}
