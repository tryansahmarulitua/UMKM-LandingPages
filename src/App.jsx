import { useEffect, useMemo, useState } from 'react'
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

const CART_KEY = 'umkm_cart'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function readCart() {
  try {
    const value = JSON.parse(localStorage.getItem(CART_KEY) || '[]')
    return Array.isArray(value) ? value.filter((item) => Number.isInteger(item?.idProduk) && Number.isInteger(item?.jumlah) && item.jumlah > 0) : []
  } catch {
    return []
  }
}

export default function App() {
  const { products, profile, loading, failed } = useLandingData()
  const [storedCart, setStoredCart] = useState(readCart)
  const phone = profile?.noTelepon
  const cart = useMemo(() => storedCart
    .map((item) => {
      const product = products.find(({ idProduk }) => idProduk === item.idProduk)
      return product ? { ...product, jumlah: Math.min(item.jumlah, 50) } : null
    })
    .filter(Boolean), [storedCart, products])
  useEffect(() => {
    if (!loading && !failed.products) localStorage.setItem(CART_KEY, JSON.stringify(cart.map(({ idProduk, jumlah }) => ({ idProduk, jumlah }))))
  }, [cart, loading, failed.products])

  const addToCart = (product) => setStoredCart((current) => {
    const existing = current.find((item) => item.idProduk === product.idProduk)
    if (existing) return current.map((item) => item.idProduk === product.idProduk ? { ...item, jumlah: Math.min(item.jumlah + 1, 50) } : item)
    if (current.length >= 20) return current
    return [...current, { idProduk: product.idProduk, jumlah: 1 }]
  })
  const changeQuantity = (idProduk, jumlah) => setStoredCart((current) => jumlah < 1 ? current.filter((item) => item.idProduk !== idProduk) : current.map((item) => item.idProduk === idProduk ? { ...item, jumlah: Math.min(jumlah, 50) } : item))
  const removeFromCart = (idProduk) => setStoredCart((current) => current.filter((item) => item.idProduk !== idProduk))

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Navbar profile={profile} cartCount={cart.reduce((sum, item) => sum + item.jumlah, 0)} />
      {failed.profile && <p className="wrapper mt-6 rounded-xl border border-brand/30 bg-brand-soft px-4 py-3 text-sm" role="alert">Kontak usaha belum bisa dimuat. Coba muat ulang halaman sebentar lagi.</p>}
      <Routes>
        <Route path="/" element={<HomePage profile={profile} products={products} loading={loading} failed={failed.products} phone={phone} onAdd={addToCart} cartSize={cart.length} />} />
        <Route path="/produk" element={<ProductsPage products={products} loading={loading} failed={failed.products} phone={phone} onAdd={addToCart} cartSize={cart.length} />} />
        <Route path="/produk/:id" element={<ProductDetailPage products={products} loading={loading} failed={failed.products} phone={phone} onAdd={addToCart} cartSize={cart.length} />} />
        <Route path="/keranjang" element={<CheckoutPage cart={cart} onChangeQuantity={changeQuantity} onRemove={removeFromCart} onClear={() => setStoredCart([])} />} />
        <Route path="/checkout" element={<Navigate to="/keranjang" replace />} />
        <Route path="/tentang" element={<AboutPage profile={profile} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer profile={profile} />
      <BottomTabBar cartCount={cart.reduce((sum, item) => sum + item.jumlah, 0)} />
      <ChatBubble phone={phone} />
    </BrowserRouter>
  )
}
