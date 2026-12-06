// src/utils/csvParser.js

/**
 * Parse teks CSV menjadi array of objects.
 * Mendukung format:
 * - NIS, Nama
 * - Nama, NIS (deteksi otomatis berdasarkan isi)
 * - Dengan atau tanpa header
 */
export function parseStudentCsv(csvText) {
  const lines = csvText.split(/\r?\n/).filter((line) => line.trim() !== '')
  if (lines.length === 0) return []

  // Deteksi header (jika baris pertama mengandung kata 'nama' atau 'nis')
  const firstLine = lines[0].toLowerCase()
  const hasHeader = firstLine.includes('nama') || firstLine.includes('nis')

  const dataLines = hasHeader ? lines.slice(1) : lines
  const students = []

  for (const line of dataLines) {
    // Pisahkan berdasarkan koma (mendukung format standar CSV)
    const parts = line.split(',').map((p) => p.trim().replace(/^"|"$/g, ''))

    if (parts.length >= 2) {
      // Asumsi: NIS adalah yang berisi angka, Nama berisi huruf
      const isNisFirst = /^\d+/.test(parts[0])
      const nis = isNisFirst ? parts[0] : parts[1]
      const name = isNisFirst ? parts[1] : parts[0]

      if (nis && name) {
        students.push({ nis, name })
      }
    }
  }
  return students
}

// src/utils/csvParser.js

/**
 * Parse CSV generik berdasarkan header yang ditentukan.
 * @param {string} csvText Teks CSV
 * @param {Array<string>} expectedKeys Array kunci yang diharapkan, misal: ['nama', 'username', 'role']
 */
export function parseGenericCsv(csvText, expectedKeys) {
  const lines = csvText.split(/\r?\n/).filter((line) => line.trim() !== '')
  if (lines.length === 0) return []

  // Deteksi header otomatis di baris pertama
  const firstLine = lines[0].toLowerCase()
  const hasHeader = expectedKeys.some((key) => firstLine.includes(key.toLowerCase()))
  const dataLines = hasHeader ? lines.slice(1) : lines
  const result = []

  for (const line of dataLines) {
    const parts = line.split(',').map((p) => p.trim().replace(/^"|"$/g, ''))

    if (parts.length > 0) {
      const item = {}
      // Map posisi kolom ke key yang diharapkan
      expectedKeys.forEach((key, index) => {
        if (parts[index] !== undefined) {
          item[key] = parts[index]
        }
      })

      // Pastikan item tidak kosong
      if (Object.keys(item).length > 0) {
        result.push(item)
      }
    }
  }
  return result
}
