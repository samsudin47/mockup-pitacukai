import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { left: 0, top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'DashboardUtama',
      component: () => import('../views/Maintenance/DashboardUtama.vue'),
      meta: {
        title: 'Dashboard Utama',
      },
    },
    {
      path: '/dashboard/per-mesin',
      name: 'DashboardPerMesin',
      component: () => import('../views/Maintenance/DashboardPerMesin.vue'),
      meta: {
        title: 'Dashboard setiap mesin',
      },
    },
    {
      path: '/dashboard/detail',
      name: 'DashboardDetail',
      component: () => import('../views/Maintenance/DashboardDetail.vue'),
      meta: {
        title: 'Dashboard detail',
      },
    },
    {
      path: '/produksi',
      name: 'DashboardProduksi',
      component: () => import('../views/Production/DashboardProduksi.vue'),
      meta: {
        title: 'Dashboard Produksi',
      },
    },
    {
      path: '/sbu-hss/persiapan-bahan',
      name: 'PersiapanBahan',
      component: () => import('../views/Production/Khazanah.vue'),
      meta: { title: 'Persiapan Bahan' },
    },
    {
      path: '/sbu-hss/persiapan-bahan/:machineId',
      name: 'PersiapanBahanDetail',
      component: () => import('../views/Production/PersiapanBahanDetail.vue'),
      meta: { title: 'Detail bahan' },
    },
    {
      path: '/sbu-hss/khazanah',
      redirect: '/sbu-hss/persiapan-bahan',
    },
    {
      path: '/sbu-hss/cetak-offset',
      name: 'CetakOffset',
      component: () => import('../views/Production/SbuProduksi.vue'),
      meta: { title: 'Cetak Offset' },
    },
    {
      path: '/sbu-hss/cetak-offset/:machineId',
      name: 'CetakOffsetDetail',
      component: () => import('../views/Production/SpesifikasiMesin.vue'),
      meta: { title: 'Detail mesin', processId: 'cetak-offset' },
    },
    {
      path: '/sbu-hss/produksi',
      redirect: '/sbu-hss/cetak-offset',
    },
    {
      path: '/sbu-hss/monitoring-mesin',
      name: 'MonitoringMesin',
      component: () => import('../views/Production/SbuProcessPage.vue'),
      meta: { title: 'Monitoring Mesin', processId: 'monitoring-mesin' },
    },
    {
      path: '/sbu-hss/monitoring-mesin/:machineId',
      name: 'MonitoringMesinDetail',
      component: () => import('../views/Production/SpesifikasiMesin.vue'),
      meta: { title: 'Detail mesin', processId: 'monitoring-mesin' },
    },
    {
      path: '/sbu-hss/hitung-bahan-baku',
      name: 'HitungBahanBaku',
      component: () => import('../views/Production/SortirKemas.vue'),
      meta: { title: 'Hitung Bahan Baku', processId: 'hitung-bahan-baku' },
    },
    {
      path: '/sbu-hss/hitung-bahan-baku/:machineId',
      name: 'HitungBahanBakuDetail',
      component: () => import('../views/Production/SpesifikasiMesin.vue'),
      meta: { title: 'Detail mesin', processId: 'hitung-bahan-baku' },
    },
    {
      path: '/sbu-hss/hitung-dan-potong',
      redirect: '/sbu-hss/hitung-bahan-baku',
    },
    {
      path: '/sbu-hss/hitung-hasil-cetak',
      name: 'HitungHasilCetak',
      component: () => import('../views/Production/SbuProcessPage.vue'),
      meta: { title: 'Hitung Hasil Cetak', processId: 'hitung-hasil-cetak' },
    },
    {
      path: '/sbu-hss/hitung-hasil-cetak/:machineId',
      name: 'HitungHasilCetakDetail',
      component: () => import('../views/Production/SpesifikasiMesin.vue'),
      meta: { title: 'Detail mesin', processId: 'hitung-hasil-cetak' },
    },
    {
      path: '/sbu-hss/sortir-kemas',
      redirect: '/sbu-hss/pengemasan',
    },
    {
      path: '/sbu-hss/verifikasi',
      name: 'Verifikasi',
      component: () => import('../views/Production/Verifikasi.vue'),
      meta: { title: 'Verifikasi' },
    },
    {
      path: '/sbu-hss/verifikasi/:machineId',
      name: 'VerifikasiDetail',
      component: () => import('../views/Production/SpesifikasiMesin.vue'),
      meta: { title: 'Detail mesin', processId: 'verifikasi' },
    },
    {
      path: '/sbu-hss/hitung-hcs',
      name: 'HitungHcs',
      component: () => import('../views/Production/SbuProcessPage.vue'),
      meta: { title: 'Hitung HCS', processId: 'hitung-hcs' },
    },
    {
      path: '/sbu-hss/hitung-hcs/:machineId',
      name: 'HitungHcsDetail',
      component: () => import('../views/Production/SpesifikasiMesin.vue'),
      meta: { title: 'Detail mesin', processId: 'hitung-hcs' },
    },
    {
      path: '/sbu-hss/pengemasan',
      name: 'Pengemasan',
      component: () => import('../views/Production/Kemas.vue'),
      meta: { title: 'Pengemasan' },
    },
    {
      path: '/sbu-hss/pengemasan/:machineId',
      name: 'PengemasanDetail',
      component: () => import('../views/Production/SpesifikasiMesin.vue'),
      meta: { title: 'Detail mesin', processId: 'kemas' },
    },
    {
      path: '/sbu-hss/kemas',
      redirect: '/sbu-hss/pengemasan',
    },
    {
      path: '/sbu-hss/pengiriman',
      name: 'Pengiriman',
      component: () => import('../views/Production/Pengiriman.vue'),
      meta: { title: 'Pengiriman' },
    },
    {
      path: '/sbu-hss/pengiriman/:machineId',
      name: 'PengirimanDetail',
      component: () => import('../views/Production/SpesifikasiMesin.vue'),
      meta: { title: 'Detail mesin', processId: 'kirim' },
    },
    {
      path: '/jadwal-produksi',
      name: 'JadwalProduksi',
      component: () => import('../views/Production/JadwalProduksi.vue'),
      meta: { title: 'Schedule Management' },
    },
    {
      path: '/list-mesin',
      name: 'ListMesin',
      component: () => import('../views/Maintenance/ListMesin.vue'),
      meta: {
        title: 'List Mesin',
      },
    },
    {
      path: '/list-mesin/:id',
      name: 'MachineDetail',
      component: () => import('../views/Maintenance/MachineDetail.vue'),
      meta: {
        title: 'Detail Mesin',
      },
    },
    {
      path: '/master-data',
      redirect: '/master-data/pegawai',
    },
    {
      path: '/master-data/pegawai',
      name: 'MasterPegawai',
      component: () => import('../views/Maintenance/master-data/MasterPegawai.vue'),
      meta: {
        title: 'Master Data Pegawai',
      },
    },
    {
      path: '/master-data/shift',
      name: 'MasterShift',
      component: () => import('../views/Maintenance/master-data/MasterShift.vue'),
      meta: {
        title: 'Shift',
      },
    },
    {
      path: '/master-data/jadwal-kerja',
      name: 'MasterJadwalKerja',
      component: () => import('../views/Maintenance/master-data/MasterJadwalKerja.vue'),
      meta: {
        title: 'Jadwal Kerja',
      },
    },
    {
      path: '/master-data/kapasitas-mesin',
      name: 'MasterKapasitasMesin',
      component: () => import('../views/Maintenance/master-data/MasterKapasitasMesin.vue'),
      meta: {
        title: 'Kapasitas Mesin',
      },
    },
    {
      path: '/master-data/nama-mesin',
      name: 'MasterNamaMesin',
      component: () => import('../views/Maintenance/master-data/MasterNamaMesin.vue'),
      meta: {
        title: 'Nama Mesin',
      },
    },
    {
      path: '/master-data/list-kerusakan',
      name: 'MasterListKerusakan',
      component: () => import('../views/Maintenance/master-data/MasterListKerusakan.vue'),
      meta: {
        title: 'List Kerusakan',
      },
    },
    {
      path: '/pengaturan',
      redirect: '/pengaturan/user-management',
    },
    {
      path: '/pengaturan/user-management',
      name: 'UserManagement',
      component: () => import('../views/Pengaturan/UserManagement.vue'),
      meta: {
        title: 'User Management',
      },
    },
    {
      path: '/pengaturan/otoritas-role',
      name: 'OtoritasRole',
      component: () => import('../views/Pengaturan/OtoritasRole.vue'),
      meta: {
        title: 'Otoritas Role',
      },
    },
    {
      path: '/pengaturan/kategori-role',
      name: 'KategoriRole',
      component: () => import('../views/Pengaturan/KategoriRole.vue'),
      meta: {
        title: 'Kategori Role',
      },
    },
    {
      path: '/signin',
      name: 'Signin',
      component: () => import('../views/Auth/Signin.vue'),
      meta: {
        title: 'Sign In',
      },
    },
    {
      path: '/error-404',
      name: '404 Error',
      component: () => import('../views/Errors/FourZeroFour.vue'),
      meta: {
        title: '404 Error',
      },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/error-404',
    },
  ],
})

export default router

router.beforeEach((to, from, next) => {
  document.title = `${to.meta.title ?? 'PitaCukai'} | PitaCukai`
  next()
})
