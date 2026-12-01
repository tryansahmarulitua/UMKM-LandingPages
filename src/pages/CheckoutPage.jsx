import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { createOrder, getSettings } from '../services/api'
import TurnstileWidget from '../components/security/TurnstileWidget'
import { formatPrice } from '../utils/formatters'
import { waLink } from '../utils/whatsapp'

export default function CheckoutPage({ cart, onChangeQuantity, onRemove, onClear }) {
  const [form, setForm] = useState({ namaPelanggan: '', noWhatsApp: '', pengiriman: 'Ambil sendiri' })
  const [token, setToken] = useState(null)
  const [settings, setSettings] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    getSettings().then(setSettings).catch(() => {})
  }, [])

  const total = useMemo(() => cart.reduce((sum, item) => sum + Number(item.harga) * item.jumlah, 0), [cart])

  if (result) {
    const message = `Halo, saya sudah membuat pesanan ${result.nomorPesanan}. Saya akan mengirim bukti transfer untuk diproses.`
    const whatsapp = waLink(result.nomorWhatsApp, message)
    return (
      <main className="wrapper max-w-2xl py-10 md:py-16">
        <div className="rounded-2xl border border-line bg-white p-6 text-center sm:p-10">
          <p className="text-sm font-semibold text-brand">Pesanan berhasil dibuat</p>
          <h1 className="mt-2 text-3xl font-bold">{result.nomorPesanan}</h1>
          <p className="mt-3 text-muted">Transfer sesuai total berikut, lalu kirim bukti pembayaran lewat WhatsApp.</p>
          <div className="mt-6 rounded-xl bg-brand-soft p-4 text-left text-sm">
            <p>Bank: <strong>{result.namaBank || '-'}</strong></p>
            <p className="mt-1">Nomor rekening: <strong>{result.nomorRekening || '-'}</strong></p>
            <p className="mt-1">Atas nama: <strong>{result.atasNama || '-'}</strong></p>
            <p className="mt-3 border-t border-brand/20 pt-3 text-lg font-bold">Total: {formatPrice(result.total)}</p>
          </div>
          {whatsapp && <a className="btn btn-primary mt-6 w-full" href={whatsapp} target="_blank" rel="noopener noreferrer">Kirim ke WhatsApp</a>}
          <Link className="btn btn-outline mt-3 w-full" to="/produk">Kembali ke katalog</Link>
        </div>
      </main>
    )
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    if (!token) return setError('Selesaikan verifikasi keamanan terlebih dahulu.')
    setSubmitting(true)
    try {
      const order = await createOrder({
        ...form,
        items: cart.map(({ idProduk, jumlah }) => ({ idProduk, jumlah })),
        turnstile: token,
      })
      setResult(order)
      onClear()
    } catch (submissionError) {
      setError(submissionError.message)
      setToken(null)
    } finally {
      setSubmitting(false)
    }
  }

  if (!cart.length) {
    return (
      <main className="wrapper py-12 text-center md:py-16">
        <h1 className="text-3xl font-bold">Keranjang kosong</h1>
        <p className="mt-2 text-muted">Pilih produk dari katalog untuk mulai memesan.</p>
        <Link className="btn btn-primary mt-6" to="/produk">Lihat katalog</Link>
      </main>
    )
  }

  return (
    <main className="wrapper py-8 md:py-12">
      <h1 className="text-3xl font-bold tracking-tight">Keranjang & checkout</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <section className="rounded-2xl border border-line bg-white p-4 sm:p-6" aria-label="Isi keranjang">
          <div className="divide-y divide-line">
            {cart.map((item) => (
              <div key={item.idProduk} className="flex items-center gap-3 py-4 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1"><p className="font-semibold">{item.namaProduk}</p><p className="text-sm text-muted">{formatPrice(item.harga)}</p></div>
                <div className="flex items-center gap-2"><button className="grid size-8 place-items-center rounded-full border border-line" type="button" onClick={() => onChangeQuantity(item.idProduk, item.jumlah - 1)} aria-label={`Kurangi ${item.namaProduk}`}>−</button><span className="w-5 text-center">{item.jumlah}</span><button className="grid size-8 place-items-center rounded-full border border-line" type="button" onClick={() => onChangeQuantity(item.idProduk, item.jumlah + 1)} aria-label={`Tambah ${item.namaProduk}`}>+</button></div>
                <button className="text-sm text-muted hover:text-brand" type="button" onClick={() => onRemove(item.idProduk)}>Hapus</button>
              </div>
            ))}
          </div>
          <div className="mt-6 border-t border-line pt-4 text-right text-lg font-bold">Total: {formatPrice(total)}</div>
        </section>

        <form className="rounded-2xl border border-line bg-white p-4 sm:p-6" onSubmit={submit}>
          <h2 className="text-xl font-bold">Data pemesan</h2>
          <label className="mt-5 block text-sm font-semibold">Nama<input className="mt-2 h-11 w-full rounded-lg border border-line px-3 font-normal" value={form.namaPelanggan} onChange={(event) => setForm({ ...form, namaPelanggan: event.target.value })} required maxLength="100" /></label>
          <label className="mt-4 block text-sm font-semibold">Nomor WhatsApp<input className="mt-2 h-11 w-full rounded-lg border border-line px-3 font-normal" type="tel" value={form.noWhatsApp} onChange={(event) => setForm({ ...form, noWhatsApp: event.target.value })} placeholder="08xxxxxxxxxx" required /></label>
          <fieldset className="mt-4"><legend className="text-sm font-semibold">Pesanan</legend><div className="mt-2 grid gap-2 sm:grid-cols-2"><label className="rounded-lg border border-line p-3 text-sm"><input className="mr-2" type="radio" name="pengiriman" value="Ambil sendiri" checked={form.pengiriman === 'Ambil sendiri'} onChange={(event) => setForm({ ...form, pengiriman: event.target.value })} />Ambil sendiri</label><label className="rounded-lg border border-line p-3 text-sm"><input className="mr-2" type="radio" name="pengiriman" value="Dikirim" checked={form.pengiriman === 'Dikirim'} onChange={(event) => setForm({ ...form, pengiriman: event.target.value })} />Dikirim</label></div></fieldset>
          <div className="mt-5"><TurnstileWidget onToken={setToken} /></div>
          {error && <p className="mt-2 text-sm text-red-700" role="alert">{error}</p>}
          <button className="btn btn-primary mt-4 w-full" type="submit" disabled={submitting || !token}>{submitting ? 'Memproses...' : 'Buat pesanan'}</button>
          {settings?.whatsapp && <p className="mt-3 text-center text-xs text-muted">Butuh bantuan? Hubungi WhatsApp kami.</p>}
        </form>
      </div>
    </main>
  )
}
