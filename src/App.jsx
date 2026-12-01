import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import BottomTabBar from './components/layout/BottomTabBar'
import ChatBubble from './components/chat/ChatBubble'
import HomePage from './pages/HomePage'
import ProductsPage from './pages/ProductsPage'
import ProductDetailPage from './pages/ProductDetailPage'
import AboutPage from './pages/AboutPage'
import CheckoutPage from './pages/CheckoutPage'
import { useLandingData } from './hooks/useLandingData'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

export default function App() {
  const { products, profile, loading, failed } = useLandingData()
  const [cart, setCart] = useState([])
  const phone = profile?.noTelepon
  const addToCart = (product) => setCart((current) => {
    const existing = current.find((item) => item.idProduk === product.idProduk)
    return existing
      ? current.map((item) => item.idProduk === product.idProduk ? { ...item, jumlah: item.jumlah + 1 } : item)
      : [...current, { idProduk: product.idProduk, namaProduk: product.namaProduk, harga: product.harga, jumlah: 1 }]
  })
  const changeQuantity = (idProduk, jumlah) => setCart((current) => jumlah < 1 ? current.filter((item) => item.idProduk !== idProduk) : current.map((item) => item.idProduk === idProduk ? { ...item, jumlah: Math.min(jumlah, 50) } : item))
  const removeFromCart = (idProduk) => setCart((current) => current.filter((item) => item.idProduk !== idProduk))

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Navbar profile={profile} cartCount={cart.reduce((sum, item) => sum + item.jumlah, 0)} />
      {failed.profile && <p className="wrapper mt-6 rounded-xl border border-brand/30 bg-brand-soft px-4 py-3 text-sm" role="alert">Kontak usaha belum bisa dimuat. Coba muat ulang halaman sebentar lagi.</p>}
      <Routes>
        <Route path="/" element={<HomePage profile={profile} products={products} loading={loading} failed={failed.products} phone={phone} onAdd={addToCart} />} />
        <Route path="/produk" element={<ProductsPage products={products} loading={loading} failed={failed.products} phone={phone} onAdd={addToCart} />} />
        <Route path="/produk/:id" element={<ProductDetailPage products={products} loading={loading} failed={failed.products} phone={phone} onAdd={addToCart} />} />
        <Route path="/checkout" element={<CheckoutPage cart={cart} onChangeQuantity={changeQuantity} onRemove={removeFromCart} onClear={() => setCart([])} />} />
        <Route path="/tentang" element={<AboutPage profile={profile} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer profile={profile} />
      <BottomTabBar />
      <ChatBubble phone={phone} />
    </BrowserRouter>
  )
}
