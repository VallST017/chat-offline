export const INITIAL_CONTACTS = [
  {
    id: 'c1',
    name: 'Dr. Budi Santoso',
    role: 'Dosen Mobile Computing',
    avatarColor: '#2563EB',
    lastSeen: 'Online',
  },
  {
    id: 'c2',
    name: 'Siti Rahmawati',
    role: 'Kelompok 4 • UI/UX',
    avatarColor: '#7C3AED',
    lastSeen: 'Aktif 5 menit lalu',
  },
  {
    id: 'c3',
    name: 'Rizky Pratama',
    role: 'Kelompok 4 • Backend Simulasi',
    avatarColor: '#059669',
    lastSeen: 'Online',
  },
  {
    id: 'c4',
    name: 'Nadia Putri',
    role: 'Asisten Lab Mobile',
    avatarColor: '#DB2777',
    lastSeen: 'Terakhir dilihat 13:15',
  },
];

const now = Date.now();
const mins = (m) => new Date(now - m * 60 * 1000).toISOString();

export const INITIAL_MESSAGES = [
  {
    id: 'm1',
    contactId: 'c1',
    sender: 'other',
    text: 'Halo! Bagaimana progres aplikasi chat offline-first untuk tugas minggu ini?',
    createdAt: mins(52),
    status: 'sent',
  },
  {
    id: 'm2',
    contactId: 'c1',
    sender: 'me',
    text: 'Siap Pak, saat ini desain antarmuka daftar chat dan ruang chat sedang kami susun.',
    createdAt: mins(48),
    status: 'sent',
  },
  {
    id: 'm3',
    contactId: 'c1',
    sender: 'other',
    text: 'Bagus. Pastikan pesan tetap bisa ditulis saat offline dan statusnya terlihat jelas ya.',
    createdAt: mins(40),
    status: 'sent',
  },
  {
    id: 'm4',
    contactId: 'c1',
    sender: 'me',
    text: 'Baik Pak, indikator pending dan sent sudah disiapkan di setiap bubble.',
    createdAt: mins(12),
    status: 'pending',
  },
  {
    id: 'm5',
    contactId: 'c2',
    sender: 'other',
    text: 'Palet warna biru terang (#1D4ED8) di latar #F5F8FF kelihatan bersih banget!',
    createdAt: mins(125),
    status: 'sent',
  },
  {
    id: 'm6',
    contactId: 'c2',
    sender: 'me',
    text: 'Setuju! Nanti di tahap tema kita pasang tombol matahari/bulan juga.',
    createdAt: mins(118),
    status: 'sent',
  },
  {
    id: 'm7',
    contactId: 'c3',
    sender: 'other',
    text: 'Jangan lupa antrean sinkronisasi nanti diuji pakai mode pesawat.',
    createdAt: mins(210),
    status: 'sent',
  },
  {
    id: 'm8',
    contactId: 'c4',
    sender: 'other',
    text: 'Jadwal presentasi tugas Mobile Computing hari Jumat pukul 09.00 WIB.',
    createdAt: mins(420),
    status: 'sent',
  },
];

export function formatTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
