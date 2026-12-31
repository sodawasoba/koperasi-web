export const UNITS = {
  Jumlah: ['pcs', 'buah', 'biji', 'butir', 'batang', 'lembar', 'helai', 'ekor', 'ikat', 'pasang', 'set', 'lusin', 'kodi', 'gross', 'rim'],
  Berat: ['mg', 'gram', 'ons', 'kg', 'kuintal', 'ton'],
  'Isi / volume': ['ml', 'liter', 'galon', 'jerigen', 'drum', 'm3'],
  'Panjang / luas': ['cm', 'meter', 'm2', 'roll', 'gulung'],
  Kemasan: ['bungkus', 'pak', 'sachet', 'renceng', 'kotak', 'dus', 'karton', 'box', 'botol', 'kaleng', 'gelas', 'cup', 'toples', 'tube', 'strip', 'tablet', 'kantong', 'karung', 'sak', 'bal', 'krat', 'peti', 'tabung', 'papan'],
}

// Isi satuan besar yang sudah pasti; selain ini diisi sendiri
export const CONVERSIONS = {
  'ton/kg': 1000,
  'kuintal/kg': 100,
  'kg/gram': 1000,
  'kg/ons': 10,
  'liter/ml': 1000,
  'lusin/pcs': 12,
  'kodi/pcs': 20,
  'gross/pcs': 144,
  'rim/lembar': 500,
}
