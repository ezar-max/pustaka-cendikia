import { Head } from '@inertiajs/react';
import type { ReactElement } from 'react';

const featuredBooks = [
    { title: 'Laut Bercerita', author: 'Leila S. Chudori', category: 'Fiksi', color: 'from-rose-100 via-orange-50 to-orange-200' },
    { title: 'Filosofi Teras', author: 'Henry Manampiring', category: 'Pengembangan Diri', color: 'from-emerald-100 via-white to-emerald-200' },
    { title: 'Bumi Manusia', author: 'Pramoedya Ananta Toer', category: 'Sastra', color: 'from-amber-100 via-yellow-50 to-amber-200' },
    { title: 'Atomic Habits', author: 'James Clear', category: 'Pengembangan Diri', color: 'from-slate-200 via-stone-50 to-slate-300' },
];

const missions = [
    'Memberikan layanan bahan pustaka kepada para pengguna.',
    'Melakukan penambahan koleksi perpustakaan.',
    'Menumbuhkan minat, kemampuan, dan kebiasaan membaca warga sekolah.',
    'Meningkatkan frekuensi kunjungan ke perpustakaan sekolah.',
    'Mengembangkan kemampuan warga sekolah untuk mencari, mengolah, serta memanfaatkan informasi.',
    'Mendidik siswa agar memelihara dan memanfaatkan bahan pustaka secara tepat guna.',
    'Menumbuhkembangkan proses pembelajaran mandiri.',
];

export default function Welcome(): ReactElement {
    return (
        <main className="mx-auto flex min-h-screen w-full max-w-[90rem] flex-col px-4 py-4 sm:px-8 sm:py-6 lg:px-12">
            <Head title="Beranda" />
            <header className="flex items-center justify-between gap-4 py-2">
                <a className="flex items-center gap-3 text-slate-950" href="/">
                    <img alt="" className="h-11 w-11 rounded-full border border-slate-200 bg-white object-contain" src="/images/pustaka-cendikia-logo.jpeg" />
                    <span>
                        <span className="block text-sm font-bold tracking-tight sm:text-base">Pustaka Cendikia</span>
                        <span className="mt-0.5 block text-xs text-slate-500">E-Library SMKN 1 Gunung Putri</span>
                    </span>
                </a>
                <nav aria-label="Navigasi utama" className="flex items-center gap-1 sm:gap-3">
                    <div className="hidden items-center gap-5 lg:flex">
                        <a className="text-sm font-medium text-slate-600 transition hover:text-sky-800" href="#sambutan">Kata pengantar</a>
                        <a className="text-sm font-medium text-slate-600 transition hover:text-sky-800" href="#profil">Profil</a>
                        <a className="text-sm font-medium text-slate-600 transition hover:text-sky-800" href="#visi-misi">Visi &amp; misi</a>
                    </div>
                    <a className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-slate-700 transition hover:bg-white sm:px-4" href="/login">
                        Masuk
                    </a>
                    <a className="inline-flex min-h-11 items-center rounded-xl bg-sky-800 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-900 sm:px-5" href="/register">
                        Daftar
                    </a>
                </nav>
            </header>

            <section className="relative isolate mt-5 grid min-h-[34rem] overflow-hidden rounded-[1.75rem] bg-[#173c36] px-6 py-10 text-white shadow-xl shadow-emerald-950/10 sm:px-10 sm:py-14 lg:mt-8 lg:min-h-[37rem] lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-16">
                <div aria-hidden="true" className="absolute -right-32 -top-40 -z-10 h-[34rem] w-[34rem] rounded-full border border-white/10 bg-emerald-300/10" />
                <div aria-hidden="true" className="absolute bottom-[-18rem] right-[18%] -z-10 h-[34rem] w-[34rem] rounded-full border border-white/10" />
                <div className="max-w-2xl">
                    <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-100">
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-300" />
                        E-Library SMK Negeri 1 Gunung Putri
                    </p>
                    <h1 className="mt-6 max-w-xl text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
                        Satu ruang baca, banyak jalan menuju <span className="text-emerald-200">masa depan.</span>
                    </h1>
                    <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                        Pusat sumber belajar digital bagi peserta didik, guru, dan seluruh warga sekolah. Jelajahi buku fisik dan ebook dengan mudah, efektif, dan fleksibel.
                    </p>
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                        <a className="inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-300 px-6 font-semibold text-emerald-950 transition hover:bg-emerald-200" href="/register">
                            Mulai membaca
                            <span aria-hidden="true" className="ml-2">→</span>
                        </a>
                        <a className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 px-6 font-semibold text-white transition hover:bg-white/10" href="/login">
                            Masuk ke akun
                        </a>
                    </div>
                    <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300">
                        <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="text-emerald-300">✓</span> Koleksi fisik dan digital</span>
                        <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="text-emerald-300">✓</span> Peminjaman lebih praktis</span>
                    </div>
                </div>

                <div aria-label="Pratinjau pilihan buku" className="relative mx-auto mt-10 flex h-64 w-full max-w-md items-center justify-center sm:h-80 lg:mt-0 lg:h-[26rem]" role="img">
                    <div aria-hidden="true" className="absolute h-56 w-56 rounded-full bg-emerald-200/10 blur-2xl sm:h-72 sm:w-72" />
                    <div aria-hidden="true" className="absolute left-[8%] top-[20%] h-44 w-32 -rotate-12 rounded-2xl border border-white/15 bg-gradient-to-br from-amber-100 to-orange-300 p-4 shadow-2xl sm:h-56 sm:w-40">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-950/70">Pilihan pembaca</span>
                        <span className="absolute bottom-5 left-4 right-4 text-lg font-bold leading-tight text-orange-950 sm:text-xl">Laut Bercerita</span>
                    </div>
                    <div aria-hidden="true" className="absolute right-[8%] top-[12%] h-48 w-36 rotate-12 rounded-2xl border border-white/15 bg-gradient-to-br from-emerald-100 to-teal-300 p-4 shadow-2xl sm:h-60 sm:w-44">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-950/70">Jelajahi ide</span>
                        <span className="absolute bottom-5 left-4 right-4 text-lg font-bold leading-tight text-emerald-950 sm:text-xl">Filosofi Teras</span>
                    </div>
                    <div aria-hidden="true" className="absolute bottom-[5%] left-[28%] h-40 w-32 rotate-2 rounded-2xl border border-white/20 bg-gradient-to-br from-stone-100 to-slate-300 p-4 shadow-2xl sm:h-52 sm:w-40">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-700">Baca kapan saja</span>
                        <span className="absolute bottom-5 left-4 right-4 text-lg font-bold leading-tight text-slate-900 sm:text-xl">Koleksi pilihan</span>
                    </div>
                </div>
            </section>

            <section id="koleksi" className="scroll-mt-8 py-12 sm:py-16">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-sm font-semibold text-sky-800">Mulai dari sini</p>
                        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Pilihan bacaan untukmu</h2>
                    </div>
                    <p className="max-w-md text-sm leading-6 text-slate-600">Cerita, gagasan, dan pengetahuan baru menunggu untuk ditemukan.</p>
                </div>
                <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                    {featuredBooks.map((book) => (
                        <article className="glass-card group min-w-0 p-3 transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-4" key={book.title}>
                            <div className={`relative flex aspect-[4/5] items-end overflow-hidden rounded-2xl bg-gradient-to-br p-4 sm:p-5 ${book.color}`}>
                                <span className="absolute right-4 top-4 h-10 w-10 rounded-full border border-white/60 bg-white/30" aria-hidden="true" />
                                <div className="relative">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-700/80">{book.category}</p>
                                    <h3 className="mt-2 text-lg font-bold leading-tight text-slate-900 sm:text-xl">{book.title}</h3>
                                    <p className="mt-2 text-xs text-slate-700">{book.author}</p>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
                <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-sky-100 bg-white/80 p-5 sm:flex-row sm:px-7">
                    <div>
                        <h3 className="font-semibold text-slate-950">Siap menemukan bacaan berikutnya?</h3>
                        <p className="mt-1 text-sm text-slate-600">Buat akun untuk menjelajahi seluruh koleksi Pustaka Cendikia.</p>
                    </div>
                    <a className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-sky-800 px-5 text-sm font-semibold text-white transition hover:bg-sky-900 sm:w-auto" href="/register">
                        Jelajahi koleksi
                    </a>
                </div>
            </section>

            <section className="scroll-mt-8 grid gap-8 border-t border-slate-200 py-12 sm:py-16 lg:grid-cols-[0.8fr_1.2fr] lg:items-center" id="sambutan">
                <div className="glass-card overflow-hidden p-3 sm:p-5">
                    <div className="flex aspect-square items-center justify-center rounded-2xl bg-[#f7f9f8] p-8 sm:p-10">
                        <img
                            alt="Logo Perpustakaan SMK Negeri 1 Gunung Putri"
                            className="h-full w-full object-contain"
                            loading="lazy"
                            src="/images/pustaka-cendikia-logo.jpeg"
                        />
                    </div>
                    <div className="px-2 pb-2 pt-5 sm:px-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-800">Sambutan kepala sekolah</p>
                        <p className="mt-2 text-lg font-semibold text-slate-950">Kurniawan, S.Pd., M.Pd.</p>
                        <p className="mt-1 text-sm text-slate-500">Kepala SMKN 1 Gunung Putri</p>
                    </div>
                </div>
                <div>
                    <p className="text-sm font-semibold text-sky-800">Kata pengantar</p>
                    <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Sambutan Kepala SMKN 1 Gunung Putri</h2>
                    <div className="mt-6 space-y-4 border-l-2 border-emerald-700/30 pl-5 text-sm leading-7 text-slate-600 sm:text-base">
                        <p>
                            Puji syukur ke hadirat Tuhan Yang Maha Esa atas rahmat dan karunia-Nya sehingga E-Library SMKN 1 Gunung Putri dapat hadir sebagai salah satu sarana pendukung peningkatan kualitas pendidikan dan budaya literasi di lingkungan sekolah. Kehadiran perpustakaan digital ini merupakan langkah nyata dalam beradaptasi dengan perkembangan teknologi informasi serta menghadirkan sumber belajar yang mudah diakses, efektif, dan fleksibel tanpa terbatas ruang dan waktu.
                        </p>
                        <p>
                            E-Library ini diharapkan menjadi pusat sumber belajar digital bagi peserta didik, guru, dan seluruh warga sekolah dalam memperoleh berbagai referensi, bahan bacaan, serta informasi yang bermanfaat. Lebih dari sekadar fasilitas teknologi, E-Library diharapkan mampu menumbuhkan minat baca, meningkatkan kemampuan literasi digital, memperluas wawasan, serta membangun kemandirian belajar dan budaya belajar sepanjang hayat.
                        </p>
                        <p>
                            Kami mengajak seluruh warga SMKN 1 Gunung Putri untuk memanfaatkan E-Library ini secara optimal dan bertanggung jawab sebagai bagian dari upaya mewujudkan pembelajaran yang inovatif, kreatif, dan berkualitas. Semoga kehadiran E-Library dapat menjadi jendela ilmu pengetahuan, sumber inspirasi, serta sarana untuk membentuk generasi yang kompeten, berkarakter, dan siap menghadapi tantangan masa depan.
                        </p>
                    </div>
                    <div className="mt-5 pl-5">
                        <p className="text-sm text-slate-500">Kepala SMKN 1 Gunung Putri,</p>
                        <p className="mt-1 font-semibold text-slate-950">Kurniawan, S.Pd., M.Pd.</p>
                    </div>
                </div>
            </section>

            <section className="scroll-mt-8 border-t border-slate-200 py-12 sm:py-16" id="profil">
                <div className="max-w-2xl">
                    <p className="text-sm font-semibold text-sky-800">Mengenal perpustakaan</p>
                    <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Profil Pustaka Cendikia</h2>
                    <p className="mt-3 text-base leading-7 text-slate-600">
                        Informasi dan identitas perpustakaan SMK Negeri 1 Gunung Putri.
                    </p>
                </div>
                <div className="mt-8 grid items-start gap-6 lg:grid-cols-[0.75fr_1.25fr]">
                    <figure className="glass-card mx-auto w-full max-w-sm overflow-hidden p-3 sm:p-4">
                        <img
                            alt="Poster Pustaka Cendikia dengan logo perpustakaan dan slogan Never Stop Learning"
                            className="h-auto w-full rounded-xl object-contain"
                            loading="lazy"
                            src="/images/pustaka-cendikia-poster.jpeg"
                        />
                        <figcaption className="px-2 pb-1 pt-4 text-center text-sm font-medium text-slate-600">
                            Pustaka Cendikia · Never Stop Learning
                        </figcaption>
                    </figure>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <article className="glass-card sm:col-span-2">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-800">Nomor Pokok Perpustakaan</p>
                            <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">320102H1000002</p>
                            <p className="mt-1 text-sm text-slate-500">Pustaka Cendikia · SMK Negeri 1 Gunung Putri</p>
                        </article>
                        <article className="glass-card sm:col-span-2">
                            <h3 className="font-semibold text-slate-950">Alamat</h3>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                Jl. Barokah No. 6, Desa Wanaherang, Kecamatan Gunungputri, Kabupaten Bogor, Jawa Barat
                            </p>
                        </article>
                        <article className="glass-card">
                            <h3 className="font-semibold text-slate-950">Kontak</h3>
                            <div className="mt-3 space-y-2 text-sm">
                                <a className="block text-sky-800 hover:underline" href="tel:0218673310">021-8673310</a>
                                <a className="block break-all text-sky-800 hover:underline" href="mailto:perpustakaansmkn1gnputri@gmail.com">perpustakaansmkn1gnputri@gmail.com</a>
                            </div>
                        </article>
                        <article className="glass-card">
                            <h3 className="font-semibold text-slate-950">Informasi kelembagaan</h3>
                            <dl className="mt-3 space-y-2 text-sm">
                                <div className="flex justify-between gap-3"><dt className="text-slate-500">Status</dt><dd className="text-right font-medium text-slate-800">Negeri</dd></div>
                                <div className="flex justify-between gap-3"><dt className="text-slate-500">Tahun berdiri</dt><dd className="text-right font-medium text-slate-800">2023</dd></div>
                            </dl>
                        </article>
                        <article className="glass-card sm:col-span-2">
                            <h3 className="font-semibold text-slate-950">Kepala perpustakaan</h3>
                            <p className="mt-2 text-sm text-slate-600">Trian Fitriyani, S.Pd., M.Pd.</p>
                            <h3 className="mt-4 font-semibold text-slate-950">SK pendirian perpustakaan</h3>
                            <p className="mt-2 break-words text-sm leading-6 text-slate-600">429/Sarpras.03.06/SMKN1GP.Cadisdik.Wil1/VII/2023</p>
                        </article>
                    </div>
                </div>
            </section>

            <section className="scroll-mt-8 border-t border-slate-200 py-12 sm:py-16" id="visi-misi">
                <div className="max-w-2xl">
                    <p className="text-sm font-semibold text-sky-800">Arah dan tujuan</p>
                    <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Visi &amp; misi perpustakaan</h2>
                </div>
                <div className="mt-8 grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
                    <article className="rounded-3xl bg-[#173c36] p-6 text-white shadow-lg shadow-emerald-950/10 sm:p-8">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-200">Visi</p>
                        <p className="mt-5 text-xl font-medium leading-8 sm:text-2xl">
                            Berperan sebagai pusat sumber informasi untuk mewujudkan dan menciptakan insan berprestasi, berbudaya, terampil, dan bertaqwa serta mampu menggali ilmu, pengetahuan, dan teknologi melalui budaya baca.
                        </p>
                    </article>
                    <article className="glass-card p-6 sm:p-8">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-800">Misi</p>
                        <ol className="mt-5 space-y-4">
                            {missions.map((mission, index) => (
                                <li className="flex items-start gap-3 text-sm leading-6 text-slate-700 sm:text-base" key={mission}>
                                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold text-emerald-800">
                                        {index + 1}
                                    </span>
                                    <span>{mission}</span>
                                </li>
                            ))}
                        </ol>
                    </article>
                </div>
            </section>

            <footer className="border-t border-slate-200 py-5 text-center text-sm text-slate-500">
                <p className="font-medium text-slate-700">Pustaka Cendikia · E-Library SMKN 1 Gunung Putri</p>
                <p className="mt-1">Jl. Barokah No. 6, Gunungputri, Kabupaten Bogor, Jawa Barat</p>
                <a className="mt-1 inline-block text-sky-800 hover:underline" href="mailto:perpustakaansmkn1gnputri@gmail.com">perpustakaansmkn1gnputri@gmail.com</a>
            </footer>
        </main>
    );
}
