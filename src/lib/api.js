export async function api(path, { body, method = body ? 'POST' : 'GET' } = {}) {
  const token = localStorage.getItem('token')
  let res
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new Error('Tidak bisa terhubung ke server.')
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) {
    const message =
      res.status === 429
        ? 'Terlalu banyak percobaan. Tunggu 1 menit.'
        : res.status >= 500
          ? 'Server bermasalah. Pastikan php artisan serve berjalan.'
          : data?.message || 'Permintaan gagal.'
    throw Object.assign(new Error(message), { status: res.status })
  }
  return data
}
