/* NICHIYOUBI — konfigurasi login & penjualan.
   supabaseUrl     : Project URL dari Supabase (https://xxxxx.supabase.co).
   supabaseAnonKey : kunci PUBLISHABLE (sb_publishable_...) dari Settings → API Keys.
                     (Anon key lama juga bisa, tapi Supabase sedang menghentikannya.)
   Kunci publishable memang boleh publik: keamanan dijaga Row Level Security di database.
   JANGAN PERNAH menaruh kunci SECRET (sb_secret_...) atau service_role di sini.
   Jika dikosongkan, website tetap jalan: materi gratis terbuka, materi premium terkunci. */
window.NCY_CONFIG = {
  supabaseUrl: 'https://aavjhgouxzoggjprwfrl.supabase.co',
  supabaseAnonKey: 'sb_publishable_nHiFTQlIP75ydc5pp8raSA_QL0i2wMv',
  buyUrl: 'https://lynk.id/atfinasandrian/p9gzryq00p12',
  productName: 'NICHIYOUBI Premium',
  /* Nomor WhatsApp admin untuk pertanyaan/keluhan (format 62..., tanpa + dan spasi). Kosongkan untuk menyembunyikan. */
  adminWa: '6281237574899',
  freeLevels: ['lv1', 'lv2', 'lv5'],

  /* Premium IM Japan. Harga BELUM ditentukan dan pembelian BELUM dibuka.
     purchaseEnabled: ubah ke true HANYA setelah alur pembayaran + aktivasi diuji end-to-end.
     buyUrl         : tautan produk (mis. Lynk.id). priceLabel: teks harga, mis. 'Rp49.000 sekali bayar'.
     Akses tetap diverifikasi di database (entitlements + RLS), bukan oleh tombol ini. */
  imPremium: { purchaseEnabled: false, buyUrl: '', priceLabel: '' },

  /* Donasi seikhlasnya. Kosongkan links DAN qris untuk menyembunyikan semua tombol donasi.
     links: tombol ke halaman donasi (mis. Saweria, Trakteer, produk "donasi" di Lynk.id).
     qris : path gambar QRIS milikmu, mis. 'assets/img/qris.png' (unggah gambarnya ke folder itu). */
  donate: {
    message: 'Materi dasar NICHIYOUBI gratis untuk semua. Jika bermanfaat, kamu bisa mendukung pengembangan materi dengan donasi seikhlasnya.',
    links: [
      { label: 'Dukung lewat Lynk.id', url: 'https://lynk.id/atfinasandrian' }
    ],
    qris: ''
  }
};
