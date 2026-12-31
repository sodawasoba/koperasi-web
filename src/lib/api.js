// Notifikasi untuk semua simpan/ubah data; login dan logout dilewati
function notify(path, method, ok, text) {
  if (method === 'GET' || path === '/login' || path === '/logout') return
  if (ok && path === '/sales') return // penjualan punya popup sendiri
  window.dispatchEvent(new CustomEvent('toast', { detail: { ok, text } }))
}

// Jumlah pengambilan data yang sedang berjalan, dipakai oleh animasi loading
export let pending = 0
function track(step) {
  pending += step
  window.dispatchEvent(new Event('loading'))
}

export async function api(path, { body, method = body ? 'POST' : 'GET' } = {}) {
  const token = localStorage.getItem('token')
  const branch = localStorage.getItem('branchId') // hanya terisi untuk super admin
  const reading = method === 'GET'
  if (reading) track(1)
  let res
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(branch && { 'X-Branch-Id': branch }),
      },
      body: body && JSON.stringify(body),
    })
  } catch {
    if (reading) track(-1)
    notify(path, method, false, 'Tidak bisa terhubung ke server.')
    throw new Error('Tidak bisa terhubung ke server.')
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (reading) track(-1)
  if (!res.ok) {
    const message =
      res.status === 429
        ? 'Terlalu banyak percobaan. Tunggu 1 menit.'
        : res.status >= 500
          ? 'Server bermasalah. Coba lagi beberapa saat.'
          : data?.message || 'Permintaan gagal.'
    notify(path, method, false, message)
    throw Object.assign(new Error(message), { status: res.status })
  }
  notify(path, method, true, method === 'PUT' ? 'Perubahan berhasil disimpan.' : 'Data berhasil disimpan.')
  return data
}
