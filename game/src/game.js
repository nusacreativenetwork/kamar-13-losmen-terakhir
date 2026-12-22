'use strict';
/* KAMAR 13 — Losmen Terakhir (The Last Guesthouse)
   First-person 3D escape room in ONE room: a single old Indonesian losmen room.
   Drag to look around, tap objects to interact.
   Three locks (keypad, padlock+chain, rotary-dial safe), a clue hidden in plain
   sight, a 13-number clock, a mirror with reversed writing, an always-visible
   inventory, 10 chained puzzles, 3-level hints, timer, two endings.
   Living atmosphere: lightning + thunder, rain on glass, flickering lamp,
   dust motes, animated painting/drawer/chain/door, particles, story cards.
   Custom WebGL engine + procedural canvas textures; UI/panels in Canvas 2D;
   all sound generated with WebAudio. No assets, fully offline.
   Autosave: progress is saved to localStorage on every meaningful change;
   the title screen offers CONTINUE when a save exists. */

const W = 1280, H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
let view = { s: 1, ox: 0, oy: 0, rot: false, dpr: 1 };

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  // Phone portrait: rotate the landscape scene 90° so it fills the screen
  // instead of shrinking to a tiny letterbox. Rotate the phone and the
  // viewport turns landscape, rotation switches off, still full-screen.
  const rot = innerHeight > innerWidth && innerWidth <= 900;
  if (rot) {
    const s = Math.min(canvas.width / H, canvas.height / W);
    view = { s, ox: (canvas.width - H * s) / 2, oy: (canvas.height - W * s) / 2, rot: true, dpr };
  } else {
    const s = Math.min(canvas.width / W, canvas.height / H);
    view = { s, ox: (canvas.width - W * s) / 2, oy: (canvas.height - H * s) / 2, rot: false, dpr };
  }
}
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 60));
if (window.visualViewport) visualViewport.addEventListener('resize', resize);
resize();

/* ---------- language: English default, ?lang=id or the ID|EN toggle ---------- */
let LANG = new URLSearchParams(location.search).get('lang') === 'id' ? 'id' : 'en';
const TR_ID = {
 "Rusty Key": "Kunci Berkarat",
 "A small rusty key, hidden behind the crooked painting.": "Kunci kecil berkarat, tersembunyi di balik lukisan miring.",
 "Old Photo": "Foto Lama",
 "Sari & Bimo, 1963. The clock behind them reads 7:13. On the back: \"She was 21. I was late.\"": "Sari & Bimo, 1963. Jam di belakang mereka menunjukkan 7:13. Di baliknya: \"Dia 21 tahun. Aku terlambat.\"",
 "Matchbox": "Korek Api",
 "A damp matchbox. A few matches still look usable.": "Kotak korek yang lembap. Beberapa batang masih bisa dipakai.",
 "Burnt Note": "Catatan Terbakar",
 "\"Bonang remembers the rain song: five, three, four, one, two. — B.\"": "\"Bonang ingat lagu hujan: lima, tiga, empat, satu, dua. — B.\"",
 "Dial Handle": "Gagang Dial",
 "A brass handle. It fits a rotary safe dial.": "Gagang kuningan. Pas untuk dial brankas putar.",
 "Brass Key": "Kunci Kuningan",
 "A heavy brass key from the safe. It must fit the padlock.": "Kunci kuningan berat dari brankas. Pasti pas untuk gemboknya.",
 "Crowbar": "Linggis",
 "A crowbar from under the bed. Good for prying window bars.": "Linggis dari bawah tempat tidur. Enak buat mencongkel jeruji jendela.",
 "Keris Pusaka": "Keris Pusaka",
 "A wavy-bladed heirloom dagger. Worth a fortune — and +150 score.": "Keris pusaka berlekuk. Harganya selangit — dan +150 skor.",
 "Old Coin": "Koin Kuno",
 "A 1963 coin from the bonang. +100 score.": "Koin tahun 1963 dari bonang. +100 skor.",
 "The Last Guesthouse — a one-room escape. Three locks. One clue in plain sight.": "Kabur dari satu kamar losmen tua. Tiga gembok. Satu petunjuk di depan mata.",
 "3 LOCKS": "3 GEMBOK",
  "FIRST-PERSON 3D": "3D ORANG PERTAMA",
  "5 JOURNAL PAGES": "5 HALAMAN JURNAL",
  "ONE ROOM. THREE LOCKS. NO WAY BACK.": "SATU KAMAR. TIGA GEMBOK. TAK ADA JALAN PULANG.",
  "13 numbers on the clock. One way out before 13:00.": "13 angka di jam. Satu jalan keluar sebelum 13:00.",
  "JOURNAL": "JURNAL",
 "10 PUZZLES": "10 TEKA-TEKI",
 "KEYPAD + DIAL SAFE": "KEYPAD + BRANKAS DIAL",
 "2 ENDINGS": "2 AKHIRAN",
 "1 ROOM": "1 KAMAR",
 "▶  START ESCAPE": "▶  MULAI KABUR",
 "▶  CONTINUE": "▶  LANJUTKAN",
 "NEW GAME": "MULAI BARU",
 "AUTOSAVE": "SIMPAN OTOMATIS",
 "HORROR AUDIO": "AUDIO HOROR",
 "13 numbers. 3 locks. One way out before 13:00.": "13 angka. 3 gembok. Satu jalan keluar sebelum 13:00.",
 "CASE FILE": "BERKAS KASUS",
 "◀  DRAG to look around  ▶    ·    TAP objects to interact": "◀  GESER buat lihat sekeliling  ▶    ·    KETUK benda buat interaksi",
 "Clues you have found — the room remembers.": "Petunjuk yang sudah kamu temukan — kamar ini mengingat.",
 "??? — not found yet": "??? — belum ditemukan",
 "The crooked painting hides a rusty key.": "Lukisan miring menyembunyikan kunci berkarat.",
 "Photo: Sari & Bimo, 1963 — clock at 7:13, she was 21.": "Foto: Sari & Bimo, 1963 — jam 7:13, umurnya 21.",
 "Burnt note: bonang rain song 5-3-4-1-2.": "Catatan terbakar: lagu hujan bonang 5-3-4-1-2.",
 "Mirror, in lipstick, backwards: 1963.": "Cermin, pakai lipstik, terbalik: 1963.",
 "The 13-number clock, set to 7:13, guards the dial handle.": "Jam 13 angka, diatur 7:13, menjaga gagang dial.",
 "Safe code: 7 · 13 · 21 — hour, room, her age.": "Kode brankas: 7 · 13 · 21 — jam, kamar, umurnya.",
 "Brass key + keris pusaka inside the safe.": "Kunci kuningan + keris pusaka di dalam brankas.",
 "Rain song played — a 1963 coin from the bonang.": "Lagu hujan dimainkan — koin 1963 dari bonang.",
 "•  CASE FILE (top right, or C) collects every clue.": "•  BERKAS KASUS (kanan atas, atau C) mengumpulkan petunjuk.",
 "Saved ✓": "Tersimpan ✓",
 "Start over?": "Mulai dari awal?",
 "Your saved progress in Room 13 will be erased.": "Progres tersimpanmu di Kamar 13 akan dihapus.",
 "YES, ERASE": "YA, HAPUS",
 "CANCEL": "BATAL",
 "HOW TO PLAY": "CARA MAIN",
 "by Nusa Creative Network": "oleh Nusa Creative Network",
 "OBJECTIVE": "TUJUAN",
 "INVENTORY": "BARANG",
 "LOCKS": "GEMBOK",
 "HINT  (H)": "PETUNJUK (H)",
 "SOUND: ON": "SUARA: NYALA",
 "SOUND: OFF": "SUARA: MATI",
 "RESTART": "ULANG",
 "PADLOCK": "GEMBOK",
 "no handle": "tanpa gagang",
 "DOOR KEYPAD": "KEYPAD PINTU",
 "Four digits. The mirror remembers the year…": "Empat angka. Cermin mengingat tahunnya…",
 "ENTER ⏎": "MASUK ⏎",
 "ROTARY-DIAL SAFE": "BRANKAS DIAL PUTAR",
 "Hour · Room · Her age. Turn, SET, repeat ×3.": "Jam · Kamar · Umurnya. Putar, PASANG, ulangi ×3.",
 "◀ TURN": "◀ PUTAR",
 "TURN ▶": "PUTAR ▶",
 "SET ✓": "PASANG ✓",
 "OPEN": "BUKA",
 "Wrong combination. The dial resets.": "Kombinasi salah. Dial kembali ke awal.",
 "THE 13-NUMBER CLOCK": "JAM 13 ANGKA",
 "Set the hands to the time in the old photo.": "Atur jarum jam ke waktu di foto lama.",
 "HOUR −": "JAM −",
 "HOUR +": "JAM +",
 "WIND THE CLOCK": "PUTAR JAMNYA",
 "THE MIRROR": "CERMIN",
 "Written backwards, in lipstick: “1963”.": "Tertulis terbalik pakai lipstik: “1963”.",
 "Too dark to read. You need lamplight.": "Terlalu gelap buat dibaca. Butuh cahaya lampu.",
 "OLD PHOTO": "FOTO LAMA",
 "Sari & Bimo — the clock reads 7:13": "Sari & Bimo — jam menunjukkan 7:13",
 "Back: “She was 21. I was late. Room 13, 1963.”": "Belakang: “Dia 21 tahun. Aku terlambat. Kamar 13, 1963.”",
 "BURNT NOTE": "CATATAN TERBAKAR",
 "“Bonang remembers the rain song:": "“Bonang ingat lagu hujan:",
 "five, three, four,": "lima, tiga, empat,",
 "one, two.”": "satu, dua.”",
 "•  Drag to look around the 3D room; tap objects.": "•  Geser buat lihat sekeliling kamar 3D; ketuk benda.",
 "•  Click anything in the room to examine it.": "•  Ketuk apa pun di kamar buat memeriksanya.",
 "•  Found items go to your INVENTORY (bottom).": "•  Barang temuan masuk ke BARANG (bawah).",
 "•  Click an item, then a hotspot, to use it —": "•  Ketuk barang, lalu titiknya, buat memakai —",
 "    or just click the hotspot; the right item is used.": "    atau ketuk titiknya saja; barang tepat dipakai.",
 "•  Click an item twice to examine it closely.": "•  Ketuk barang dua kali buat melihat dekat.",
 "•  Three locks guard the door: keypad, padlock": "•  Tiga gembok menjaga pintu: keypad, gembok",
 "    & chain, and a rotary-dial safe.": "    & rantai, dan brankas dial putar.",
 "•  Stuck? Press HINT (H) — three levels, from": "•  Mentok? Tekan PETUNJUK (H) — tiga tingkat,",
 "    a nudge to the full answer. Hints cost score.": "    dari bisikan sampai jawaban. Mengurangi skor.",
 "•  Escape through the door for the best ending…": "•  Kabur lewat pintu buat akhiran terbaik…",
 "    or pry the window bars and slip into the rain.": "    atau congkel jeruji jendela dan lolos ke hujan.",
 "•  Keys: H hint · M mute · Esc close · digits on keypad.": "•  Tombol: H petunjuk · M suara · Esc tutup · angka keypad.",
 "YOU ESCAPED — FRONT DOOR": "KAMU KABUR — PINTU DEPAN",
 "YOU ESCAPED — THE WINDOW": "KAMU KABUR — JENDELA",
 "Time": "Waktu",
 "Hints used": "Petunjuk dipakai",
 "Treasures": "Harta",
 "SCORE": "SKOR",
 "PLAY AGAIN": "MAIN LAGI",
 "The keypad sighs green, the chain lies in the dust, and the teak door of Room 13 swings open. Dawn is breaking over the losmen courtyard. Behind you, the thirteen-number clock stops — one minute before 13:00.": "Keypad menyala hijau, rantai tergeletak di debu, dan pintu jati Kamar 13 terbuka. Fajar menyingsing di halaman losmen. Di belakangmu, jam tiga belas angka berhenti — semenit sebelum 13:00.",
 "The last bar bends with a scream of iron. You slip through the window into the rain, down the wet tiles, and away into the dark street. Room 13 keeps its secrets — and most of your score.": "Jeruji terakhir bengkok dengan jeritan besi. Kamu menyelinap lewat jendela ke hujan, turun lewat genteng basah, lalu hilang ke jalan gelap. Kamar 13 menyimpan rahasianya — dan sebagian besar skormu.",
 "Keypad lock": "Kunci keypad",
 "Padlock & chain": "Gembok & rantai",
 "Burnt note": "Catatan terbakar",
 "Kerosene lamp": "Lampu minyak",
 "Desk drawer": "Laci meja",
 "Rotary-dial safe": "Brankas dial putar",
 "13-number clock": "Jam 13 angka",
 "Mirror": "Cermin",
 "Hidden niche": "Ceruk tersembunyi",
 "Painting": "Lukisan",
 "Crooked painting": "Lukisan miring",
 "Calendar · 1963": "Kalender · 1963",
 "Kentongan drum": "Kentongan",
 "Locked door · 13": "Pintu terkunci · 13",
 "Barred window": "Jendela berjeruji",
 "Under the bed": "Bawah tempat tidur",
 "Bed": "Tempat tidur",
 "Teapot": "Teko",
 "Old radio": "Radio tua",
 "Chair": "Kursi",
 "Woven rug": "Karpet anyaman",
 "Rain hammers the roof of the old losmen. The door of Room 13 is locked — keypad, chain and padlock. The wall clock has thirteen numbers, and it is ticking toward 13:00. Find a way out.": "Hujan menghantam atap losmen tua. Pintu Kamar 13 terkunci — keypad, rantai, dan gembok. Jam dindingnya punya tiga belas angka, berdetak menuju 13:00. Cari jalan keluar.",
 "Search the room. Something here is hiding in plain sight.": "Geledah kamar ini. Ada sesuatu yang sembunyi di depan mata.",
 "Search the room. Something is hiding in plain sight.": "Geledah kamar ini. Ada yang sembunyi di depan mata.",
 "One thing in this room hangs at a wrong angle.": "Ada satu benda di kamar ini yang tergantung miring.",
 "The painting is crooked — and paintings hide things.": "Lukisannya miring — dan lukisan suka menyembunyikan sesuatu.",
 "Click the crooked painting to slide it aside.": "Ketuk lukisan miring itu buat menggesernya.",
 "Take what the painting was hiding.": "Ambil yang disembunyikan lukisan.",
 "Look in the dark niche behind the painting.": "Lihat ceruk gelap di balik lukisan.",
 "Something small and rusty glints there.": "Ada benda kecil berkarat berkilau di sana.",
 "Click the niche to take the Rusty Key.": "Ketuk ceruknya buat mengambil Kunci Berkarat.",
 "Find a lock the rusty key fits.": "Cari kunci yang pas untuk kunci berkarat itu.",
 "Small key, small lock. Look at the desk.": "Kunci kecil, gembok kecil. Lihat mejanya.",
 "The desk drawer has a keyhole.": "Laci meja punya lubang kunci.",
 "Click the desk drawer to unlock it with the Rusty Key.": "Ketuk laci meja buat membukanya pakai Kunci Berkarat.",
 "Light the room. Read what the dark is hiding.": "Terangi kamar. Baca yang disembunyikan gelap.",
 "The drawer gave you a way to make fire.": "Laci tadi memberimu cara membuat api.",
 "A kerosene lamp sits on the desk.": "Ada lampu minyak di atas meja.",
 "Click the lamp to light it with the matchbox.": "Ketuk lampunya buat menyalakan pakai korek api.",
 "Read the clues: the note, the photo, the mirror.": "Baca petunjuknya: catatan, foto, cermin.",
 "Lamplight makes paper and mirrors readable.": "Cahaya lampu bikin kertas dan cermin bisa dibaca.",
 "Take the burnt note; examine the photo in your inventory.": "Ambil catatan terbakar; periksa foto di barang bawaanmu.",
 "Note = bonang song. Photo = a clock at 7:13, “she was 21”. Mirror = a year.": "Catatan = lagu bonang. Foto = jam 7:13, “dia 21 tahun”. Cermin = sebuah tahun.",
 "The clock wants the time from the photo.": "Jam itu mau waktu dari foto.",
 "Thirteen numbers, and it is waiting for a moment.": "Tiga belas angka, dan dia menunggu satu momen.",
 "In the photo the clock reads 7:13.": "Di foto, jam menunjukkan 7:13.",
 "Click the clock, set 7:13, then WIND THE CLOCK.": "Ketuk jamnya, atur 7:13, lalu PUTAR JAMNYA.",
 "Take what the clock was guarding.": "Ambil yang dijaga jam itu.",
 "Something clicked open inside the clock case.": "Ada yang terbuka di dalam kotak jam.",
 "A brass handle, below the pendulum.": "Gagang kuningan, di bawah pendulum.",
 "Click the clock to take the Dial Handle.": "Ketuk jamnya buat mengambil Gagang Dial.",
 "Open the rotary-dial safe: hour · room · her age.": "Buka brankas dial: jam · kamar · umurnya.",
 "The safe dial needs its handle first.": "Dial brankas butuh gagangnya dulu.",
 "Hour from the photo, this room’s number, her age.": "Jam dari foto, nomor kamar ini, umurnya.",
 "Click the safe, then dial 7, SET, 13, SET, 21, SET, OPEN.": "Ketuk brankas, putar 7, PASANG, 13, PASANG, 21, PASANG, BUKA.",
 "Use the brass key on the door chain.": "Pakai kunci kuningan di rantai pintu.",
 "The safe held a heavy brass key.": "Brankas menyimpan kunci kuningan berat.",
 "It fits the padlock on the chain.": "Pas untuk gembok di rantai.",
 "Click the padlock & chain to unlock it.": "Ketuk gembok & rantai buat membukanya.",
 "The keypad wants four digits — a year.": "Keypad mau empat angka — sebuah tahun.",
 "Someone wrote a year where only a mirror could keep it.": "Seseorang menulis tahun di tempat yang cuma cermin bisa menyimpannya.",
 "Lamplight + mirror = reversed writing. The calendar agrees.": "Cahaya lampu + cermin = tulisan terbalik. Kalendernya setuju.",
 "Click the keypad and enter 1963.": "Ketuk keypad dan masukkan 1963.",
 "Both door locks are open. Leave Room 13.": "Dua kunci pintu terbuka. Keluar dari Kamar 13.",
 "Nothing holds the door now.": "Sudah tidak ada yang menahan pintu.",
 "Turn the handle.": "Putar gagangnya.",
 "Click the door to escape.": "Ketuk pintunya buat kabur.",
 "Five, three, four, one, two — the rain song. Inside the last pot, something clinks: a 1963 coin. (+100)": "Lima, tiga, empat, satu, dua — lagu hujan. Di dalam pot terakhir, ada yang berdenting: koin 1963. (+100)",
 "The bonang hums softly. The rain song is sung.": "Bonang berdengung pelan. Lagu hujan sudah dinyanyikan.",
 "The crooked painting slides aside with a scrape. Behind it: a dark niche — and a rusty key, hidden in plain sight all along.": "Lukisan miring bergeser dengan bunyi gesekan. Di baliknya: ceruk gelap — dan kunci berkarat, sembunyi di depan mata selama ini.",
 "A volcano over rice terraces, painted in 1963. It hangs straight now. Mostly.": "Gunung berapi di atas sawah terasering, dilukis tahun 1963. Sekarang tergantung lurus. Hampir.",
 "Taken: Rusty Key. Small, cold, and recently hidden. What does it open?": "Diambil: Kunci Berkarat. Kecil, dingin, baru disembunyikan. Buat membuka apa ya?",
 "The niche is empty now, except for dust shaped like a key.": "Ceruknya sekarang kosong, cuma ada debu berbentuk kunci.",
 "The drawer holds old receipts and a smell of cloves. Nothing more.": "Laci berisi kuitansi lama dan bau cengkeh. Tidak ada lagi.",
 "The rusty key turns. Inside the drawer: an old photo and a matchbox. The photo begs a closer look (click it twice in your inventory).": "Kunci berkarat berputar. Di dalam laci: foto lama dan korek api. Fotonya minta dilihat dekat (ketuk dua kali di barang bawaan).",
 "Locked. A small keyhole — a small key must exist somewhere in this room.": "Terkunci. Lubang kunci kecil — pasti ada kunci kecil di suatu tempat di kamar ini.",
 "The kerosene lamp burns steady and gold. Shadows retreat to the corners.": "Lampu minyak menyala stabil keemasan. Bayangan mundur ke sudut-sudut.",
 "A match flares; the lamp catches. Warm light floods Room 13 — and writing appears in the mirror, backwards.": "Korek menyala; lampu menangkap api. Cahaya hangat membanjiri Kamar 13 — dan tulisan muncul di cermin, terbalik.",
 "A kerosene lamp, full and ready. You need matches to light it.": "Lampu minyak, penuh dan siap. Kamu butuh korek buat menyalakannya.",
 "A scorched scrap of paper. Too dark to read.": "Secarik kertas hangus. Terlalu gelap buat dibaca.",
 "Taken: Burnt Note. “Bonang remembers the rain song…”": "Diambil: Catatan Terbakar. “Bonang ingat lagu hujan…”",
 "Taken: Dial Handle — brass, heavy, made for a rotary safe dial.": "Diambil: Gagang Dial — kuningan, berat, dibuat untuk dial brankas putar.",
 "The clock rests at 7:13, its compartment open and empty. It has done its work.": "Jam berhenti di 7:13, kompartemennya terbuka dan kosong. Tugasnya selesai.",
 "The safe stands open and empty. It kept its secrets well.": "Brankas terbuka dan kosong. Rahasianya terjaga baik.",
 "The brass handle clicks into the dial. Hour · room · her age.": "Gagang kuningan terpasang di dial. Jam · kamar · umurnya.",
 "A rotary-dial safe — but its dial handle is missing. Something in this room is keeping it.": "Brankas dial putar — tapi gagang dialnya hilang. Ada sesuatu di kamar ini yang menyimpannya.",
 "The brass key turns with a deep clunk. The chain slithers to the floor. One lock remains: the keypad.": "Kunci kuningan berputar dengan bunyi berat. Rantai meluncur ke lantai. Satu kunci tersisa: keypad.",
 "A heavy padlock and chain. The keyhole is brass-sized and stubborn.": "Gembok dan rantai berat. Lubang kuncinya seukuran kuningan dan keras kepala.",
 "The keypad glows green. This lock is beaten.": "Keypad menyala hijau. Kunci ini sudah kalah.",
 "In the lamplight, reversed writing floats on the glass: “1963”, and below it, “S + B”.": "Di cahaya lampu, tulisan terbalik melayang di kaca: “1963”, dan di bawahnya, “S + B”.",
 "Your reflection, pale in the dark. Something is written on the glass — you need light.": "Bayanganmu, pucat dalam gelap. Ada tulisan di kaca — kamu butuh cahaya.",
 "A 1963 calendar, frozen in December. The 13th is circled in red, again and again, until the paper tore.": "Kalender 1963, membeku di bulan Desember. Tanggal 13 dilingkari merah, berkali-kali, sampai kertasnya robek.",
 "You knock the kentongan three times. From somewhere down the corridor… something knocks back. Once.": "Kamu mengetuk kentongan tiga kali. Dari suatu tempat di koridor… ada yang mengetuk balik. Sekali.",
 "The kentongan drum booms softly. In the old days it warned the village. Tonight it warns only you.": "Kentongan berbunyi pelan. Dulu dia memperingatkan kampung. Malam ini dia cuma memperingatkan kamu.",
 "The crowbar bites; one iron bar bends with a groan. Once more should do it — but the door is the better escape.": "Linggis menggigit; satu jeruji besi bengkok mengerang. Sekali lagi cukup — tapi pintu adalah jalan kabur yang lebih baik.",
 "The bars give way. Rain and night air rush in. Click the window again to climb out — or finish the door for the best ending.": "Jerujinya menyerah. Hujan dan udara malam masuk. Ketuk jendela lagi buat memanjat keluar — atau selesaikan pintu buat akhiran terbaik.",
 "Rain, rooftops, a volcano in the dark — and four iron bars between you and freedom. You need a prying tool.": "Hujan, atap-atap, gunung berapi dalam gelap — dan empat jeruji besi antara kamu dan kebebasan. Kamu butuh alat congkel.",
 "Taken: Crowbar, from the dust under the bed. Window bars fear this thing.": "Diambil: Linggis, dari debu bawah tempat tidur. Jeruji jendela takut benda ini.",
 "Dust, a lost sandal, and darkness. Nothing else under the bed.": "Debu, sandal hilang, dan kegelapan. Tidak ada lagi di bawah tempat tidur.",
 "A teak bed with a batik blanket. Someone slept here in 1963 and never really left. The pillow hides only dust.": "Tempat tidur jati dengan selimut batik. Seseorang tidur di sini tahun 1963 dan tidak pernah benar-benar pergi. Bantalnya cuma menyembunyikan debu.",
 "The enamel teapot is still warm. Someone made tea here recently. Someone… or something.": "Teko enamelnya masih hangat. Seseorang baru saja membuat teh di sini. Seseorang… atau sesuatu.",
 "A cold enamel teapot and one cup.": "Teko enamel dingin dan satu cangkir.",
 "Static, then — faintly — a gamelan broadcast from 1963, playing five notes over and over. It fades.": "Suara statis, lalu — samar-samar — siaran gamelan dari 1963, memainkan lima nada berulang-ulang. Lalu hilang.",
 "A chair with a batik cloth draped over it, as if its owner stepped out for one minute, sixty years ago.": "Kursi dengan kain batik tersampir, seolah pemiliknya keluar sebentar, enam puluh tahun lalu.",
 "A woven rug, red as a warning. Nothing under it but floorboards and old rain stains.": "Karpet anyaman, merah seperti peringatan. Di bawahnya cuma papan lantai dan bekas hujan lama.",
 "Wrong code. The keypad blinks red. A year, written backwards…": "Kode salah. Keypad berkedip merah. Sebuah tahun, tertulis terbalik…",
 "7 · 13 · 21 — hour, room, her age. The safe door swings open on a brass key and a wavy keris. Click the safe to take them.": "7 · 13 · 21 — jam, kamar, umurnya. Pintu brankas terbuka, isinya kunci kuningan dan keris berlekuk. Ketuk brankas buat mengambilnya.",
 "The safe refuses. Hour · room · her age — check the photo again.": "Brankas menolak. Jam · kamar · umurnya — cek fotonya lagi.",
 "7:13. The clock chimes thirteen soft notes — and a compartment clicks open below the pendulum. Something brass glints inside.": "7:13. Jam berdentang tiga belas nada lembut — dan kompartemen terbuka di bawah pendulum. Ada benda kuningan berkilau di dalam.",
 "ID/EN": "ID/EN",
 "CONTINUE": "LANJUT",
 "SARI & BIMO, 1963": "SARI & BIMO, 1963",
 "They posed under this very clock. She is laughing; he is already looking at the door. On the back, his handwriting: “She was 21. I was late.”": "Mereka berpose di bawah jam ini juga. Dia tertawa; dia yang lain sudah menatap pintu. Di baliknya, tulisan tangannya: “Dia 21 tahun. Aku terlambat.”",
 "THE RAIN SONG": "LAGU HUJAN",
 "Bimo hid his clues in music: five, three, four, one, two — the order the rain knocks on a losmen roof. The bonang still remembers.": "Bimo menyembunyikan petunjuknya di musik: lima, tiga, empat, satu, dua — urutan hujan mengetuk atap losmen. Bonang masih mengingatnya.",
 "7:13": "7:13",
 "Thirteen chimes, one for every number. The clock kept the dial handle for sixty years, waiting for the exact minute it remembers.": "Tiga belas dentang, satu untuk tiap angka. Jam itu menyimpan gagang dial selama enam puluh tahun, menunggu menit persis yang dia ingat.",
 "THE KERIS PUSAKA": "KERIS PUSAKA",
 "A wavy heirloom blade, older than the losmen itself. Sari's family treasure — Bimo locked it away the night she vanished. (+150)": "Keris pusaka berlekuk, lebih tua dari losmennya sendiri. Harta keluarga Sari — Bimo menguncinya malam dia menghilang. (+150)",
 "Master of Room 13": "Penguasa Kamar 13",
 "Escape Artist": "Seniman Kabur",
 "Lucky Guest": "Tamu Beruntung",
 "Rain Runner": "Pelari Hujan",
 "Base": "Dasar",
 "Time bonus": "Bonus waktu",
 "Hint penalty": "Penalti petunjuk",
 "Door ending": "Akhiran pintu",
 "Drag to look around · tap objects to interact": "Geser buat lihat sekeliling · ketuk benda buat interaksi",
 "3D ROOM": "KAMAR 3D",
 "Window ending": "Akhiran jendela"
};
function tr(s) {
  if (LANG !== 'id' || typeof s !== 'string') return s;
  if (TR_ID[s]) return TR_ID[s];
  let m;
  if ((m = s.match(/^Hint (\d\/3) — (.+)$/))) return 'Petunjuk ' + m[1] + ' — ' + tr(m[2]);
  if ((m = s.match(/^Set: (.+)$/))) return 'Pasang: ' + m[1];
  if ((m = s.match(/^TIME {2}(.+)$/))) return 'WAKTU  ' + m[1];
  if ((m = s.match(/^hints used: (\d+)$/))) return 'petunjuk dipakai: ' + m[1];
  if ((m = s.match(/^using: (.+) — click a hotspot$/))) return 'memakai: ' + tr(m[1]) + ' — ketuk titiknya';
  if ((m = s.match(/^Bonang pot (\d) rings out, bronze and rain-warm\. The note remembers a song…$/)))
    return 'Pot bonang ' + m[1] + ' berbunyi, perunggu hangat kena hujan. Catatan itu mengingat sebuah lagu…';
  if ((m = s.match(/^From the safe you take: (.+)\.$/)))
    return 'Dari brankas kamu mengambil: ' + m[1].split(' and ').map(x => tr(x)).join(' dan ') + '.';
  if ((m = s.match(/^Locked fast by (.+)\. The number 13 watches from its brass plate\.$/)))
    return 'Terkunci rapat oleh ' + m[1].split(' and ').map(x => tr(x) === x ? ({'the padlock & chain':'gembok & rantai','the keypad':'keypad'}[x] || x) : tr(x)).join(' dan ') + '. Angka 13 mengawasi dari plat kuningannya.';
  if (s.startsWith('1-9-6-3. The keypad sighs green. '))
    return '1-9-6-3. Keypad menyala hijau. ' + (s.includes('door is free') ? 'Pintunya bebas — buka!' : 'Sekarang cuma gembok & rantai yang menahan pintu.');
  if ((m = s.match(/^The clock ticks, unimpressed\. (.+) is not the moment it remembers\.$/)))
    return 'Jam berdetak, tidak terkesan. ' + m[1] + ' bukan momen yang dia ingat.';
  if ((m = s.match(/^(.+) selected\. Click a hotspot to use it, or click it again to examine\.$/)))
    return tr(m[1]) + ' dipilih. Ketuk titiknya buat memakai, atau ketuk lagi buat memeriksa.';
  for (const k in ITEMS) {
    const nm = ITEMS[k].name;
    if (s.startsWith(nm + ' — ')) return tr(nm) + ' — ' + tr(s.slice(nm.length + 3));
  }
  if ((m = s.match(/^Locks opened (\d\/3) · Time (.+)$/)))
    return 'Gembok terbuka ' + m[1] + ' · Waktu ' + m[2];
  if (s.includes('Old Coin')) return s.replace('Old Coin', 'Koin Kuno');
  return s;
}

/* ---------- deterministic rng (stable scene texture / rain) ---------- */
let _seed = 1313;
function rnd() { _seed = (_seed * 1103515245 + 12345) & 0x7fffffff; return _seed / 0x7fffffff; }
function resetSeed(n) { _seed = n; }

/* ---------- game state ---------- */
const ITEMS = {
  rustyKey:  { name: 'Rusty Key',    desc: 'A small rusty key, hidden behind the crooked painting.' },
  photo:     { name: 'Old Photo',    desc: 'Sari & Bimo, 1963. The clock behind them reads 7:13. On the back: "She was 21. I was late."' },
  matchbox:  { name: 'Matchbox',     desc: 'A damp matchbox. A few matches still look usable.' },
  note:      { name: 'Burnt Note',   desc: '"Bonang remembers the rain song: five, three, four, one, two. — B."' },
  handle:    { name: 'Dial Handle',  desc: 'A brass handle. It fits a rotary safe dial.' },
  brassKey:  { name: 'Brass Key',    desc: 'A heavy brass key from the safe. It must fit the padlock.' },
  crowbar:   { name: 'Crowbar',      desc: 'A crowbar from under the bed. Good for prying window bars.' },
  keris:     { name: 'Keris Pusaka', desc: 'A wavy-bladed heirloom dagger. Worth a fortune — and +150 score.' },
  coin:      { name: 'Old Coin',     desc: 'A 1963 coin from the bonang. +100 score.' },
};

function freshState() {
  return {
    mode: 'title',            // title | play | ending
    overlay: null,            // keypad | safe | clock | mirror | photo | note | help
    t: 0, startAt: 0, elapsed: 0, hintsUsed: 0, hintLevel: 0,
    inventory: [], selected: null,
    flags: {
      paintingMoved: false, rustyKeyTaken: false, drawerOpen: false,
      lampLit: false, noteTaken: false, photoSeen: false,
      clockSolved: false, handleTaken: false, safeOpen: false,
      chainOff: false, keypadDone: false, mirrorSeen: false,
      barsPried: 0, crowbarTaken: false, gamelanDone: false, trunkOpen: false,
    },
    clockH: 12, clockM: 47,
    keypadEntry: '', keypadShake: 0,
    dial: 0, dialSlots: [], dialMsg: '',
    gamelanSeq: [],
    narration: 'Rain hammers the roof of the old losmen. The door of Room 13 is locked — keypad, chain and padlock. The wall clock has thirteen numbers, and it is ticking toward 13:00. Find a way out.',
    objective: 'Search the room. Something here is hiding in plain sight.',
    ending: null, score: 0, journal: [],
    hover: null, shotGlow: [], freeze: false, tutorial: 0,
    anim: { paint: 0, drawer: 0, chainFall: 1, doorOpen: 0, bars: 0, dialDisp: 0, clockSpin: 0, kentongan: 0 },
    particles: [], flyers: [], ripples: [], shake: 0,
    flash: 0, nextBolt: 5 + Math.random() * 6, story: null, pendingStory: null, lastClick: { x: 640, y: 300 },
  };
}
let S = freshState();

/* ---------- save game: autosave to localStorage, CONTINUE on title ----------
   Shot/autotest modes never read or write the save, so entry screenshots
   and the autotest stay clean. All storage access is try/catch-guarded for
   sandboxed contexts where localStorage may throw. */
const SAVE_KEY = 'kamar13-save-v1';
const SAVE_DISABLED = /[?&](shot|autotest)=/.test(location.search);
let saveCache = null;          // parsed save data, or null when no save
let saveFlashUntil = 0;        // performance.now() deadline for "Saved ✓"
let confirmAction = null;      // 'newgame' | 'restart' while confirm dialog is up
let lastAutoSaveAt = 0;

function saveHasProgress() {
  return S.inventory.length > 0 || S.hintsUsed > 0 || (S.journal && S.journal.length > 0) ||
    Object.values(S.flags).some(v => v === true || (typeof v === 'number' && v > 0));
}
function saveGame(flash) {
  if (SAVE_DISABLED || S.mode !== 'play') return;
  if (!saveHasProgress()) return;   // a fresh run writes nothing until it matters
  const data = {
    v: 1, savedAt: Date.now(),
    flags: S.flags, inventory: S.inventory.slice(),
    elapsed: S.elapsed, hintsUsed: S.hintsUsed, hintLevel: S.hintLevel,
    clockH: S.clockH, clockM: S.clockM,
    dial: S.dial, dialSlots: S.dialSlots.slice(), gamelanSeq: S.gamelanSeq.slice(),
    knocks: S.knocks || 0, journal: (S.journal || []).slice(),
    narration: S.narration, objective: S.objective,
    lang: LANG, muted: AudioSys.muted,
    cam: { yaw: CAM.yaw, pitch: CAM.pitch },
  };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) { return; }
  saveCache = data;
  if (flash !== false) saveFlashUntil = performance.now() + 1600;
}
function loadSave() {
  if (SAVE_DISABLED) { saveCache = null; return null; }
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    const data = raw ? JSON.parse(raw) : null;
    saveCache = (data && data.v === 1 && data.flags && Array.isArray(data.inventory)) ? data : null;
  } catch (e) { saveCache = null; }
  return saveCache;
}
function clearSave() {
  saveCache = null;
  if (SAVE_DISABLED) return;
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
}
function patchSaveSettings() {
  // language/sound toggled on the title screen still belong in the save
  if (SAVE_DISABLED || !saveCache || S.mode === 'play') return;
  saveCache.lang = LANG; saveCache.muted = AudioSys.muted;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveCache)); } catch (e) {}
}
function restoreSave(data) {
  const keepMuted = typeof data.muted === 'boolean' ? data.muted : AudioSys.muted;
  S = freshState(); S.mode = 'play';
  Object.assign(S.flags, data.flags);
  S.inventory = data.inventory.filter(i => ITEMS[i]);
  S.elapsed = data.elapsed || 0;
  S.hintsUsed = data.hintsUsed || 0;
  S.clockH = data.clockH || 12; S.clockM = data.clockM || 0;
  S.dial = data.dial || 0; S.dialSlots = Array.isArray(data.dialSlots) ? data.dialSlots.slice() : [];
  S.gamelanSeq = Array.isArray(data.gamelanSeq) ? data.gamelanSeq.slice() : [];
  S.knocks = data.knocks || 0;
  S.journal = Array.isArray(data.journal) ? data.journal.slice() : [];
  S.narration = data.narration || S.narration;
  if (data.cam) { CAM.yaw = data.cam.yaw; CAM.pitch = data.cam.pitch; }
  // snap animations to the restored state instead of replaying them
  S.anim.paint = S.flags.paintingMoved ? 1 : 0;
  S.anim.drawer = S.flags.drawerOpen ? 1 : 0;
  S.anim.bars = S.flags.barsPried > 0 ? 1 : 0;
  S.anim.chainFall = 1; S.anim.doorOpen = 0; S.anim.dialDisp = S.dial;
  AudioSys.muted = keepMuted;
  if (!new URLSearchParams(location.search).get('lang') && (data.lang === 'id' || data.lang === 'en')) {
    LANG = data.lang; document.documentElement.lang = LANG;
  }
  refreshObjective();
  S.hintLevel = data.hintLevel || 0;
  say(S.narration);
}
function saveLocksOpened(data) {
  const f = data.flags;
  return [f.keypadDone, f.chainOff, f.safeOpen].filter(Boolean).length;
}

function has(item) { return S.inventory.includes(item); }
function give(item) {
  if (has(item)) return;
  S.inventory.push(item);
  if (S.mode === 'play' && !S.freeze) {
    const i = S.inventory.length - 1;
    S.flyers.push({ item, x0: S.lastClick.x, y0: S.lastClick.y,
      x1: 18 + i * 84 + 38, y1: 658, t: 0 });
  }
}
function burst(x, y, color, n) {
  if (S.freeze) return;
  for (let i = 0; i < (n || 22); i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 150;
    S.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: 0.7 + Math.random() * 0.5, t: 0, color, r: 1.6 + Math.random() * 2.6 });
  }
}
function showStory(title, body) { S.story = { title, body }; }
function say(text) { S.narration = text; statusEl.textContent = tr(text); }
function setObjective(text) { S.objective = text; }

/* ---------- audio: all generated, no assets ---------- */
const AudioSys = {
  ctx: null, muted: false, rainGain: null,
  horrorGain: null, horrorLevel: 0, knockCount: 0,
  nextEventAt: 0, nextBeatAt: 0,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      // rain: looping filtered noise
      const len = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; d[i] = last * 3.2; }
      const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const filt = this.ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 900;
      this.rainGain = this.ctx.createGain(); this.rainGain.gain.value = this.muted ? 0 : 0.07;
      src.connect(filt).connect(this.rainGain).connect(this.ctx.destination);
      src.start();
      this.buildHorrorBed(buf);
    } catch (e) { /* audio is optional */ }
  },
  /* Horror ambience bed, all generated: detuned low drone with slow
     breathing LFO + distant wind swells through a wandering bandpass.
     Sits under the rain and SFX; tick() fades it by game mode and
     sprinkles distant creaks, whisper-noise and far gamelan tolls. */
  buildHorrorBed(noiseBuf) {
    const ctx = this.ctx;
    this.horrorGain = ctx.createGain();
    this.horrorGain.gain.value = 0;
    this.horrorGain.connect(ctx.destination);
    const droneGain = ctx.createGain(); droneGain.gain.value = 0.5;
    const droneFilt = ctx.createBiquadFilter();
    droneFilt.type = 'lowpass'; droneFilt.frequency.value = 220;
    droneGain.connect(droneFilt).connect(this.horrorGain);
    [[55, 'sine', 0.16], [55.7, 'sine', 0.13], [82.4, 'triangle', 0.045], [110.3, 'sine', 0.05]]
      .forEach(([f, type, v]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.value = f; g.gain.value = v;
        o.connect(g).connect(droneGain); o.start();
      });
    const breathe = ctx.createOscillator(), breatheDepth = ctx.createGain();
    breathe.frequency.value = 0.07; breatheDepth.gain.value = 0.22;
    breathe.connect(breatheDepth).connect(droneGain.gain); breathe.start();
    // wind: same noise, bandpass wandering slowly, gain swelling
    const wind = ctx.createBufferSource(); wind.buffer = noiseBuf; wind.loop = true;
    wind.playbackRate.value = 0.5;
    const windFilt = ctx.createBiquadFilter();
    windFilt.type = 'bandpass'; windFilt.frequency.value = 420; windFilt.Q.value = 2.2;
    const windGain = ctx.createGain(); windGain.gain.value = 0.05;
    wind.connect(windFilt).connect(windGain).connect(this.horrorGain);
    wind.start();
    const wander = ctx.createOscillator(), wanderDepth = ctx.createGain();
    wander.frequency.value = 0.045; wanderDepth.gain.value = 190;
    wander.connect(wanderDepth).connect(windFilt.frequency); wander.start();
    const swell = ctx.createOscillator(), swellDepth = ctx.createGain();
    swell.frequency.value = 0.06; swellDepth.gain.value = 0.035;
    swell.connect(swellDepth).connect(windGain.gain); swell.start();
    this.nextEventAt = ctx.currentTime + 7 + Math.random() * 8;
  },
  /* Called every frame: fade the bed by mode (title quiet, play full,
     ending calm), fire sparse distant events, and a soft heartbeat
     once two locks are open and the door is close. */
  tick(mode, locksOpen) {
    if (!this.ctx || !this.horrorGain) return;
    const target = this.muted ? 0 : mode === 'play' ? 0.16 : mode === 'ending' ? 0.035 : 0.055;
    if (target !== this.horrorTarget) {
      this.horrorTarget = target;
      if (!this.muted) this.horrorLevel = target;
      const t = this.ctx.currentTime;
      this.horrorGain.gain.cancelScheduledValues(t);
      this.horrorGain.gain.setTargetAtTime(target, t, 1.4);
    }
    if (this.muted || mode !== 'play') return;
    const now = this.ctx.currentTime;
    if (now >= this.nextEventAt) {
      this.nextEventAt = now + 9 + Math.random() * 14;
      const roll = Math.random();
      if (roll < 0.42) this.distantCreak();
      else if (roll < 0.72) this.whisper();
      else this.farToll();
    }
    if (locksOpen >= 2 && now >= this.nextBeatAt) {
      this.nextBeatAt = now + (locksOpen >= 3 ? 0.85 : 1.15);
      this.tone(58, 0.16, 'sine', 0.10, 44);
      setTimeout(() => this.tone(52, 0.13, 'sine', 0.07, 42), 190);
    }
  },
  distantCreak() { this.tone(310 + Math.random() * 160, 1.1, 'sawtooth', 0.008, 150); },
  whisper() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime, dur = 1.6;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 6;
    f.frequency.setValueAtTime(900, t);
    f.frequency.linearRampToValueAtTime(1500, t + dur * 0.5);
    f.frequency.linearRampToValueAtTime(700, t + dur);
    const g = this.ctx.createGain(); g.gain.value = 0.016;
    src.connect(f).connect(g).connect(this.ctx.destination); src.start(t);
  },
  farToll() { const base = [196, 220, 262][Math.floor(Math.random() * 3)];
    [1, 2.76, 5.4].forEach((m, k) => this.tone(base * m, 3.2 - k, 'sine', 0.020 / (k + 1))); },
  duck() {
    if (!this.ctx || !this.horrorGain || this.muted) return;
    const t = this.ctx.currentTime;
    this.horrorGain.gain.cancelScheduledValues(t);
    this.horrorGain.gain.setTargetAtTime(this.horrorLevel * 0.35, t, 0.08);
    this.horrorGain.gain.setTargetAtTime(this.horrorLevel, t + 0.7, 0.9);
  },
  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  },
  noiseBurst(dur, freq, vol) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(this.ctx.destination); src.start(t);
  },
  click() { this.noiseBurst(0.05, 2400, 0.10); },
  beep(ok) { this.tone(ok ? 1180 : 220, ok ? 0.12 : 0.22, 'square', 0.045); },
  /* Kentongan: hollow bamboo slit-drum strike — pitched resonant
     partials with a fast pitch drop, a woody noise click, and a low
     body thump. Every strike varies a little; distant=true is the
     corridor answering back, softer and lower. */
  knock(distant) {
    this.knockCount++;
    if (!this.ctx || this.muted) return;
    const base = (distant ? 470 : 660) * (0.94 + Math.random() * 0.12);
    const vol = distant ? 0.10 : 0.26;
    [[1, 1, 0.42], [2.42, 0.45, 0.22], [3.91, 0.22, 0.12], [5.63, 0.10, 0.07]]
      .forEach(([m, v, dur]) => this.tone(base * m, dur, 'sine', vol * v, base * m * 0.92));
    this.tone(base * 0.5, 0.20, 'triangle', vol * 0.55, base * 0.34);
    this.noiseBurst(0.035, 1900, vol * 0.5);
    this.noiseBurst(0.07, 640, vol * 0.35);
  },
  gamelan(i) { const base = [523, 587, 659, 784, 880][i] || 523;                               // bonang pot
    [1, 2.76, 5.4, 8.9].forEach((m, k) => this.tone(base * m, 2.0 - k * 0.4, 'sine', 0.15 / (k + 1)));
    this.noiseBurst(0.05, 3200, 0.05); },
  chime() { [660, 880, 1320].forEach((f, i) => setTimeout(() => this.tone(f, 1.2, 'sine', 0.10), i * 160)); },
  creak() { this.tone(140, 0.7, 'sawtooth', 0.030, 62); this.tone(96, 0.7, 'triangle', 0.05, 58); },
  clunk() { this.tone(150, 0.22, 'sine', 0.34, 62); this.noiseBurst(0.10, 900, 0.20); },
  ratchet() { this.noiseBurst(0.03, 2900, 0.09); },
  sting() { this.duck(); [392, 523, 659, 784].forEach((f, i) => setTimeout(() => this.tone(f, 1.6, 'triangle', 0.11), i * 170));
    setTimeout(() => this.tone(131, 2.2, 'sine', 0.16), 120); },
  unlock() { this.duck(); this.noiseBurst(0.08, 1600, 0.18); setTimeout(() => this.tone(880, 0.25, 'sine', 0.10), 90); },
  thunder() { this.duck(); this.noiseBurst(2.4, 90, 0.30); setTimeout(() => this.noiseBurst(1.4, 140, 0.16), 260); },
  pickup() { this.tone(740, 0.10, 'triangle', 0.10, 990); },
  toggleMute() {
    this.muted = !this.muted;
    if (this.rainGain) this.rainGain.gain.value = this.muted ? 0 : 0.07;
    if (this.horrorGain && this.ctx) {
      const t = this.ctx.currentTime;
      this.horrorTarget = this.muted ? 0 : this.horrorLevel;
      this.horrorGain.gain.cancelScheduledValues(t);
      this.horrorGain.gain.setTargetAtTime(this.horrorTarget, t, 0.25);
    }
    return this.muted;
  },
};

/* ---------- drawing helpers ---------- */
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function grad(x, y, w, h, stops, vertical) {
  const g = vertical === false ? ctx.createLinearGradient(x, y, x + w, y) : ctx.createLinearGradient(x, y, x, y + h);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}
function text(str, x, y, size, color, align, font, weight) {
  str = tr(str);
  ctx.fillStyle = color;
  ctx.font = (weight || '') + ' ' + size + 'px ' + (font || 'Georgia, "Times New Roman", serif');
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function wrapText(str, x, y, maxW, lineH, size, color, font) {
  str = tr(str);
  ctx.font = size + 'px ' + (font || 'Georgia, "Times New Roman", serif');
  ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  const words = str.split(' '); let line = '', yy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = w; yy += lineH; }
    else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy + lineH;
}
function shadowEllipse(x, y, rx, ry, alpha) {
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,' + alpha + ')';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

/* ================= 3D ROOM (custom WebGL, procedural textures) =================
   First-person view inside Room 13: drag to look around, tap objects.
   The 2D canvas stays on top for narration, inventory, panels and title;
   the WebGL scene renders to an offscreen canvas blitted into the scene area. */
const CAM = { x: 0, y: 1.58, z: 2.55, yaw: 0.10, pitch: -0.03, fov: 58 * Math.PI / 180 };
let pickList = [];
const LABELS = {
  keypad: 'Keypad lock', padlock: 'Padlock & chain', note: 'Burnt note', lamp: 'Kerosene lamp',
  drawer: 'Desk drawer', safe: 'Rotary-dial safe', clock: '13-number clock', mirror: 'Mirror',
  niche: 'Hidden niche', painting: 'Crooked painting', calendar: 'Calendar · 1963',
  kentongan: 'Kentongan drum', door: 'Locked door · 13', window: 'Barred window',
  underbed: 'Under the bed', bed: 'Bed', teapot: 'Teapot', radio: 'Old radio', chair: 'Chair', rug: 'Woven rug',
};
function pick(id, cx, cy, cz, w, h, d) {
  pickList.push({ id, label: id.startsWith('pot') ? 'Bonang pot ' + id.slice(3) : (LABELS[id] || id),
    min: [cx - w / 2, cy - h / 2, cz - d / 2], max: [cx + w / 2, cy + h / 2, cz + d / 2], c: [cx, cy, cz] });
}

const GL3 = (() => {
  const cv = document.createElement('canvas'); cv.width = 1152; cv.height = 468;
  const gl = cv.getContext('webgl', { antialias: true, alpha: false }) ||
             cv.getContext('experimental-webgl');
  if (!gl) return null;
  const VS = `attribute vec3 p; attribute vec3 n; attribute vec2 uv;
    uniform mat4 mvp; varying vec3 wp; varying vec3 wn; varying vec2 vuv;
    void main(){ wp=p; wn=n; vuv=uv; gl_Position=mvp*vec4(p,1.0); }`;
  const FS = `precision mediump float;
    uniform sampler2D tex; uniform vec4 tint; uniform vec3 lampPos; uniform float lampI;
    uniform float flash; uniform float amb; uniform vec2 uvOff; uniform float emissive;
    varying vec3 wp; varying vec3 wn; varying vec2 vuv;
    void main(){
      vec4 base = texture2D(tex, vuv + uvOff) * tint;
      if (base.a < 0.04) discard;
      vec3 N = normalize(wn);
      vec3 L = lampPos - wp; float dist = length(L); L /= dist;
      float diff = max(dot(N, L), 0.0);
      float att = lampI / (1.0 + dist * dist * 0.55);
      vec3 warm = vec3(1.0, 0.72, 0.42) * diff * att;
      vec3 W = normalize(vec3(-0.45, 0.35, 0.82));
      vec3 cool = vec3(0.45, 0.58, 0.85) * max(dot(N, W), 0.0) * (0.34 + flash * 1.5);
      vec3 col = base.rgb * (vec3(amb) * vec3(0.82, 0.88, 1.05) + warm + cool);
      col += base.rgb * emissive;
      col += vec3(0.55, 0.65, 0.95) * flash * 0.22;
      float fog = smoothstep(4.2, 8.5, length(wp - vec3(0.0, 1.58, 2.55)));
      col = mix(col, vec3(0.05, 0.04, 0.05), fog * 0.55);
      gl_FragColor = vec4(col, base.a);
    }`;
  function shader(type, src) { const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); return sh; }
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog); gl.useProgram(prog);
  const A = { p: gl.getAttribLocation(prog, 'p'), n: gl.getAttribLocation(prog, 'n'), uv: gl.getAttribLocation(prog, 'uv') };
  const U = {};
  ['mvp', 'tex', 'tint', 'lampPos', 'lampI', 'flash', 'amb', 'uvOff', 'emissive']
    .forEach(k => U[k] = gl.getUniformLocation(prog, k));
  const vbo = gl.createBuffer();

  function makeTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    const pot = (w & (w - 1)) === 0 && (h & (h - 1)) === 0;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, pot ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, pot ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, pot ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (pot) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  const R = (a, b) => a + Math.random() * (b - a);
  function grain(g, w, h, n, col, aMax) {
    for (let i = 0; i < n; i++) { g.fillStyle = col.replace('A', (Math.random() * aMax).toFixed(3));
      g.fillRect(Math.random() * w, Math.random() * h, R(1, 3), R(1, 3)); }
  }
  const TEX = {};
  TEX.wall = makeTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#7d5836'); gr.addColorStop(0.6, '#8a6238'); gr.addColorStop(1, '#5d3f27');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,220,170,0.10)'; g.lineWidth = 2;
    for (let x = -64; x < w + 64; x += 64) for (let y = 0; y < h; y += 64) {
      g.beginPath(); g.moveTo(x, y + 32); g.lineTo(x + 32, y); g.lineTo(x + 64, y + 32); g.lineTo(x + 32, y + 64); g.closePath(); g.stroke();
      g.fillStyle = 'rgba(255,220,170,0.07)'; g.beginPath(); g.arc(x + 32, y + 32, 4, 0, 7); g.fill();
    }
    for (let i = 0; i < 30; i++) { const x = Math.random() * w, y = Math.random() * h, r = R(20, 90);
      const rg = g.createRadialGradient(x, y, 2, x, y, r);
      rg.addColorStop(0, 'rgba(40,24,10,' + R(0.05, 0.18) + ')'); rg.addColorStop(1, 'rgba(40,24,10,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(30,18,8,0.4)'; g.lineWidth = 1.6;
    g.beginPath(); let cx = 150, cy = 0; g.moveTo(cx, cy);
    while (cy < 240) { cy += R(18, 40); cx += R(-16, 16); g.lineTo(cx, cy); } g.stroke();
    grain(g, w, h, 2600, 'rgba(30,18,8,A)', 0.16); grain(g, w, h, 1500, 'rgba(255,230,190,A)', 0.10);
    g.fillStyle = '#4a3018'; g.fillRect(0, h - 86, w, 86);           // wainscot
    g.fillStyle = '#5d3f20'; g.fillRect(0, h - 92, w, 7);
    g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 3;
    for (let x = 24; x < w; x += 118) g.strokeRect(x, h - 72, 92, 56);
  });
  TEX.floor = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#54371d'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { const y = i * h / 6;
      g.fillStyle = ['#5d3f22', '#4e3319', '#654628', '#573a1e', '#4a3016', '#5d3f22'][i];
      g.fillRect(0, y, w, h / 6 - 3);
      g.strokeStyle = 'rgba(46,28,10,0.5)'; g.lineWidth = 1.4;
      for (let j = 0; j < 22; j++) { const gy = y + R(4, h / 6 - 8);
        g.beginPath(); g.moveTo(0, gy); g.bezierCurveTo(w * 0.3, gy + R(-3, 3), w * 0.7, gy + R(-3, 3), w, gy); g.stroke(); }
      g.fillStyle = 'rgba(20,10,4,0.8)'; g.fillRect(R(0, w), y, 3, h / 6 - 3);
    }
    grain(g, w, h, 2000, 'rgba(20,10,4,A)', 0.2);
  });
  TEX.wood = makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#6b4520'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { g.strokeStyle = 'rgba(46,28,10,' + R(0.15, 0.45) + ')'; g.lineWidth = R(1, 3);
      const x = Math.random() * w; g.beginPath(); g.moveTo(x, 0);
      g.bezierCurveTo(x + R(-6, 6), h * 0.33, x + R(-6, 6), h * 0.66, x + R(-4, 4), h); g.stroke(); }
    grain(g, w, h, 900, 'rgba(255,215,150,A)', 0.08);
  });
  TEX.door = makeTex(384, 768, (g, w, h) => {
    for (let i = 0; i < 5; i++) { const x = i * w / 5;
      const gr = g.createLinearGradient(x, 0, x + w / 5, 0);
      gr.addColorStop(0, '#5a3a1a'); gr.addColorStop(0.5, '#7d5427'); gr.addColorStop(1, '#54371a');
      g.fillStyle = gr; g.fillRect(x, 0, w / 5, h);
      g.strokeStyle = 'rgba(46,28,10,0.45)';
      for (let j = 0; j < 9; j++) { const gx = x + R(4, w / 5 - 4); g.lineWidth = R(1, 2.4);
        g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx + R(-5, 5), h); g.stroke(); }
      g.fillStyle = 'rgba(26,15,5,0.75)'; g.fillRect(x, 0, 3, h);
    }
    [[46, 240], [330, 200], [574, 150]].forEach(([y, ph]) => {
      g.strokeStyle = 'rgba(26,15,5,0.8)'; g.lineWidth = 7; g.strokeRect(38, y, w - 76, ph);
      g.strokeStyle = 'rgba(255,205,140,0.28)'; g.lineWidth = 3; g.strokeRect(48, y + 10, w - 96, ph - 20);
    });
    grain(g, w, h, 1600, 'rgba(20,10,4,A)', 0.18);
  });
  function batik(base, accent) { return makeTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.strokeStyle = accent; g.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const cx = 32 + i * 64, cy = 32 + j * 64;
      g.beginPath(); g.moveTo(cx, cy - 24); g.lineTo(cx + 24, cy); g.lineTo(cx, cy + 24); g.lineTo(cx - 24, cy); g.closePath(); g.stroke();
      g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.stroke();
      g.fillStyle = accent; g.beginPath(); g.arc(cx, cy, 3.4, 0, 7); g.fill();
    }
    grain(g, w, h, 700, 'rgba(0,0,0,A)', 0.12);
  }); }
  TEX.batik = batik('#274b63', 'rgba(232,197,120,0.85)');
  TEX.curtain = batik('#7a2a30', 'rgba(240,205,140,0.6)');
  TEX.rug = makeTex(384, 256, (g, w, h) => {
    g.fillStyle = '#6e1f24'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c9a24d'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28);
    g.strokeStyle = 'rgba(240,210,150,0.8)'; g.lineWidth = 2.6;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
      const cx = 52 + i * 70, cy = 48 + j * 80;
      g.beginPath(); g.moveTo(cx, cy - 26); g.lineTo(cx + 26, cy); g.lineTo(cx, cy + 26); g.lineTo(cx - 26, cy); g.closePath(); g.stroke();
      g.fillStyle = '#c9a24d'; g.beginPath(); g.arc(cx, cy, 4, 0, 7); g.fill();
    }
    grain(g, w, h, 1800, 'rgba(0,0,0,A)', 0.16);
  });
  TEX.painting = makeTex(512, 384, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#e8a558'); gr.addColorStop(0.45, '#d97b4a'); gr.addColorStop(0.75, '#7a9a52'); gr.addColorStop(1, '#4a7038');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f6d488'; g.beginPath(); g.arc(w * 0.76, h * 0.22, 42, 0, 7); g.fill();
    g.fillStyle = 'rgba(246,212,136,0.35)'; g.beginPath(); g.arc(w * 0.76, h * 0.22, 66, 0, 7); g.fill();
    g.fillStyle = '#5a4a63';
    g.beginPath(); g.moveTo(w * 0.06, h * 0.62); g.lineTo(w * 0.40, h * 0.14); g.lineTo(w * 0.47, h * 0.14); g.lineTo(w * 0.76, h * 0.62); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.8)';
    g.beginPath(); g.moveTo(w * 0.355, h * 0.24); g.lineTo(w * 0.40, h * 0.14); g.lineTo(w * 0.47, h * 0.14); g.lineTo(w * 0.515, h * 0.24); g.lineTo(w * 0.47, h * 0.29); g.lineTo(w * 0.425, h * 0.22); g.lineTo(w * 0.40, h * 0.29); g.closePath(); g.fill();
    ['#6f9a48', '#5d8a3e', '#4c7834', '#3d662b'].forEach((c, i) => {
      g.fillStyle = c; g.beginPath();
      g.moveTo(0, h * (0.66 + i * 0.09));
      g.quadraticCurveTo(w / 2, h * (0.58 + i * 0.09), w, h * (0.68 + i * 0.09));
      g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(220,240,190,0.35)'; g.lineWidth = 2; g.stroke();
    });
    g.strokeStyle = '#2c4420'; g.lineWidth = 7; g.lineCap = 'round';
    [[0.10, 0.86], [0.90, 0.82]].forEach(([px, py]) => {
      const x = w * px, y = h * py;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 60, x + 24, y - 92); g.stroke();
      for (let i = 0; i < 7; i++) { const a = -0.3 - i * 0.4;
        g.beginPath(); g.moveTo(x + 24, y - 92);
        g.quadraticCurveTo(x + 24 + Math.cos(a) * 44, y - 92 + Math.sin(a) * 34 - 14, x + 24 + Math.cos(a) * 68, y - 92 + Math.sin(a) * 48 + 10); g.stroke(); }
    });
    grain(g, w, h, 900, 'rgba(60,36,16,A)', 0.12);
  });
  TEX.clock = makeTex(384, 384, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, r = 176;
    g.fillStyle = '#54371a'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.strokeStyle = '#c9a24d'; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, r - 8, 0, 7); g.stroke();
    const gr = g.createRadialGradient(cx - 50, cy - 60, 20, cx, cy, r);
    gr.addColorStop(0, '#f6ecd2'); gr.addColorStop(1, '#d9c69c');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r - 16, 0, 7); g.fill();
    g.strokeStyle = 'rgba(90,64,32,0.55)'; g.lineWidth = 2.4;
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * (r - 34), cy + Math.sin(a) * (r - 34));
      g.lineTo(cx + Math.cos(a) * (r - 22), cy + Math.sin(a) * (r - 22)); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let n = 1; n <= 13; n++) {
      const a = (n % 13) / 13 * Math.PI * 2 - Math.PI / 2;
      const nx = cx + Math.cos(a) * (r - 58), ny = cy + Math.sin(a) * (r - 58);
      if (n === 13) { g.fillStyle = '#8e2323'; g.beginPath(); g.arc(nx, ny, 34, 0, 7); g.fill(); }
      g.fillStyle = n === 13 ? '#ffe9b8' : '#43300f';
      g.font = 'bold ' + (n === 13 ? 46 : 40) + 'px Georgia, serif';
      g.fillText(String(n), nx, ny + 2);
    }
    g.fillStyle = 'rgba(90,64,32,0.8)'; g.font = 'bold 21px Georgia, serif';
    g.fillText('LOSMEN · 1963', cx, cy + 72);
  });
  TEX.mirror = makeTex(256, 448, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#a8c2ce'); gr.addColorStop(0.5, '#74909e'); gr.addColorStop(1, '#46626f');
    g.fillStyle = gr;
    g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 90); g.fill();
    g.fillStyle = 'rgba(20,40,80,0.4)'; g.fillRect(34, 60, 74, 130);
    g.fillStyle = 'rgba(240,246,255,0.55)'; g.beginPath(); g.arc(84, 96, 17, 0, 7); g.fill();
    const rg = g.createRadialGradient(186, 330, 4, 186, 330, 110);
    rg.addColorStop(0, 'rgba(255,214,140,0.75)'); rg.addColorStop(1, 'rgba(255,190,100,0)');
    g.fillStyle = rg; g.fillRect(70, 210, 186, 238);
    g.fillStyle = 'rgba(255,255,255,0.14)';
    g.beginPath(); g.moveTo(40, h); g.lineTo(150, 0); g.lineTo(196, 0); g.lineTo(86, h); g.closePath(); g.fill();
    g.save(); g.translate(w / 2, 212); g.scale(-1, 1); g.rotate(0.03);
    g.fillStyle = 'rgba(247,232,196,0.95)'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 74px "Segoe Script", "Brush Script MT", cursive';
    g.fillText('1963', 0, 0);
    g.font = '40px "Segoe Script", "Brush Script MT", cursive';
    g.fillText('S + B', 0, 74);
    g.restore();
    g.strokeStyle = '#8a6428'; g.lineWidth = 13;
    g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 88); g.stroke();
    g.strokeStyle = '#d8b25e'; g.lineWidth = 4;
    g.beginPath(); g.roundRect(17, 17, w - 34, h - 34, 80); g.stroke();
  });
  TEX.calendar = makeTex(224, 320, (g, w, h) => {
    g.fillStyle = '#e9dfc6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#8e2323'; g.fillRect(0, 0, w, 92);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#ffe9b8'; g.font = 'bold 52px Georgia, serif'; g.fillText('1963', w / 2, 34);
    g.fillStyle = '#ffd9a0'; g.font = 'bold 27px Georgia, serif'; g.fillText('DESEMBER', w / 2, 72);
    let d = 1; g.font = '23px Georgia, serif';
    for (let r2 = 0; r2 < 5 && d <= 31; r2++) for (let c = 0; c < 7 && d <= 31; c++, d++) {
      const dx = 26 + c * 28.6, dy = 128 + r2 * 38;
      g.fillStyle = d === 13 ? '#8e2323' : '#5a4632';
      if (d === 13) g.font = 'bold 25px Georgia, serif';
      g.fillText(String(d), dx, dy);
      if (d === 13) { g.strokeStyle = '#c22e2e'; g.lineWidth = 4.4;
        g.beginPath(); g.ellipse(dx, dy, 21, 18, -0.15, 0, 7); g.stroke(); g.font = '23px Georgia, serif'; }
    }
    grain(g, w, h, 500, 'rgba(90,64,32,A)', 0.14);
  });
  TEX.window = makeTex(448, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#0a1638'); gr.addColorStop(0.6, '#14264f'); gr.addColorStop(1, '#1d3358');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const mg = g.createRadialGradient(w * 0.74, h * 0.2, 6, w * 0.74, h * 0.2, 140);
    mg.addColorStop(0, 'rgba(240,246,255,0.95)'); mg.addColorStop(0.25, 'rgba(200,220,255,0.35)'); mg.addColorStop(1, 'rgba(200,220,255,0)');
    g.fillStyle = mg; g.fillRect(0, 0, w, h * 0.55);
    g.fillStyle = '#eef3ff'; g.beginPath(); g.arc(w * 0.74, h * 0.2, 44, 0, 7); g.fill();
    g.fillStyle = 'rgba(180,195,225,0.6)';
    [[-13, -8, 11], [15, 13, 9], [4, -24, 7]].forEach(([dx, dy, r]) => {
      g.beginPath(); g.arc(w * 0.74 + dx, h * 0.2 + dy, r, 0, 7); g.fill(); });
    g.fillStyle = '#0b1830';
    g.beginPath(); g.moveTo(0, h * 0.7); g.lineTo(w * 0.3, h * 0.4); g.lineTo(w * 0.42, h * 0.4); g.lineTo(w * 0.72, h * 0.7); g.closePath(); g.fill();
    g.fillStyle = '#081226';
    g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.82); g.lineTo(w * 0.24, h * 0.74); g.lineTo(w * 0.48, h * 0.82);
    g.lineTo(w * 0.68, h * 0.76); g.lineTo(w * 0.88, h * 0.83); g.lineTo(w, h * 0.78); g.lineTo(w, h); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,196,96,0.95)';
    for (let i = 0; i < 12; i++) g.fillRect(R(16, w - 30), R(h * 0.84, h * 0.95), 8, 10);
    g.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 60; i++) g.fillRect(Math.random() * w, Math.random() * h * 0.5, 2, 2);
  });
  TEX.rain = makeTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(205,228,255,0.75)'; g.lineWidth = 2.2; g.lineCap = 'round';
    for (let i = 0; i < 90; i++) { const x = Math.random() * w, y = Math.random() * h, l = R(16, 40);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + l); g.stroke(); }
    g.fillStyle = 'rgba(225,240,255,0.8)';
    for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * h, R(1.6, 3), 0, 7); g.fill(); }
  });
  TEX.safe = makeTex(320, 320, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#33423c'); gr.addColorStop(0.5, '#22302b'); gr.addColorStop(1, '#16211d');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 6; g.strokeRect(26, 58, w - 52, h - 84);
    g.strokeStyle = 'rgba(216,178,94,0.35)'; g.lineWidth = 2.4; g.strokeRect(34, 66, w - 68, h - 100);
    g.fillStyle = '#d8b25e'; g.textAlign = 'center'; g.font = 'bold 34px Georgia, serif';
    g.fillText('BRANKAS', w / 2, 40);
    [[18, 18], [w - 18, 18], [18, h - 18], [w - 18, h - 18]].forEach(([x, y]) => {
      g.fillStyle = '#0c130f'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill();
      g.fillStyle = '#5a6a62'; g.beginPath(); g.arc(x - 2, y - 2, 3, 0, 7); g.fill(); });
    grain(g, w, h, 900, 'rgba(0,0,0,A)', 0.2); grain(g, w, h, 400, 'rgba(200,220,210,A)', 0.08);
  });
  TEX.paper = makeTex(128, 128, (g, w, h) => {
    g.fillStyle = '#e6d3a8'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(60,36,16,0.9)'; g.beginPath(); g.arc(w - 4, 4, 30, 0, 7); g.fill();
    g.strokeStyle = 'rgba(70,48,24,0.85)'; g.lineWidth = 3;
    [38, 62, 86].forEach(y => { g.beginPath(); g.moveTo(18, y); g.lineTo(w - 34, y); g.stroke(); });
  });
  TEX.radio = makeTex(192, 160, (g, w, h) => {
    g.fillStyle = '#7a4e26'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(46,28,10,0.5)';
    for (let i = 0; i < 16; i++) { const y = Math.random() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + R(-4, 4)); g.stroke(); }
    g.fillStyle = '#2c1a0b'; g.beginPath(); g.arc(56, 84, 42, 0, 7); g.fill();
    g.strokeStyle = 'rgba(232,197,120,0.75)'; g.lineWidth = 3;
    [14, 26, 38].forEach(r => { g.beginPath(); g.arc(56, 84, r, 0, 7); g.stroke(); });
    g.fillStyle = '#e9dfc6'; g.fillRect(118, 34, 56, 36);
    g.fillStyle = '#c22e2e'; g.fillRect(144, 37, 5, 30);
    g.fillStyle = '#c9a24d';
    g.beginPath(); g.arc(132, 112, 13, 0, 7); g.fill();
    g.beginPath(); g.arc(164, 112, 13, 0, 7); g.fill();
  });
  TEX.bonangNums = makeTex(384, 64, (g, w, h) => {
    g.fillStyle = '#6e1f24'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#c9a24d'; g.fillRect(0, 0, w, 6);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#ffe9b8'; g.font = 'bold 34px Georgia, serif';
    for (let i = 0; i < 5; i++) g.fillText(String(i + 1), 42 + i * 75, 38);
  });
  TEX.flame = makeTex(128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const rg = g.createRadialGradient(64, 70, 2, 64, 70, 60);
    rg.addColorStop(0, 'rgba(255,246,210,1)'); rg.addColorStop(0.35, 'rgba(255,190,90,0.8)');
    rg.addColorStop(1, 'rgba(255,140,40,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(64, 70, 60, 0, 7); g.fill();
    g.fillStyle = '#fff3cf';
    g.beginPath(); g.ellipse(64, 62, 11, 30, 0, 0, 7); g.fill();
  });
  TEX.plate = makeTex(192, 96, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#c9a24d'); gr.addColorStop(1, '#8a6428');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#543c14'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#2e1f08'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 62px Georgia, serif'; g.fillText('13', w / 2, h / 2 + 3);
  });
  TEX.white = makeTex(4, 4, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 4, 4); });

  const MATS = {
    wall: { tex: TEX.wall }, floor: { tex: TEX.floor }, wood: { tex: TEX.wood },
    woodDark: { tex: TEX.wood, tint: [0.55, 0.42, 0.34, 1] },
    door: { tex: TEX.door }, batik: { tex: TEX.batik }, curtain: { tex: TEX.curtain },
    rug: { tex: TEX.rug }, painting: { tex: TEX.painting }, clock: { tex: TEX.clock, transparent: true },
    mirror: { tex: TEX.mirror, transparent: true }, calendar: { tex: TEX.calendar },
    window: { tex: TEX.window, emissive: 0.85 },
    rain: { tex: TEX.rain, transparent: true, emissive: 0.35, rain: true },
    safe: { tex: TEX.safe }, paper: { tex: TEX.paper }, radio: { tex: TEX.radio },
    bonangNums: { tex: TEX.bonangNums }, plate: { tex: TEX.plate },
    flame: { tex: TEX.flame, transparent: true, emissive: 1.2, additive: true },
    cream: { tex: TEX.white, tint: [0.91, 0.86, 0.74, 1] },
    pillow: { tex: TEX.white, tint: [0.94, 0.90, 0.82, 1] },
    brass: { tex: TEX.white, tint: [0.85, 0.66, 0.32, 1] },
    gold: { tex: TEX.white, tint: [0.95, 0.78, 0.40, 1], emissive: 0.12 },
    iron: { tex: TEX.white, tint: [0.16, 0.17, 0.20, 1] },
    steel: { tex: TEX.white, tint: [0.55, 0.58, 0.64, 1] },
    bronze: { tex: TEX.white, tint: [0.60, 0.42, 0.19, 1], emissive: 0.05 },
    bronzeLit: { tex: TEX.white, tint: [1.0, 0.86, 0.52, 1], emissive: 0.45 },
    red: { tex: TEX.white, tint: [0.55, 0.14, 0.16, 1] },
    teal: { tex: TEX.white, tint: [0.20, 0.42, 0.38, 1] },
    dark: { tex: TEX.white, tint: [0.08, 0.06, 0.05, 1] },
    niche: { tex: TEX.white, tint: [0.05, 0.035, 0.02, 1] },
    rust: { tex: TEX.white, tint: [0.62, 0.38, 0.20, 1] },
    green: { tex: TEX.white, tint: [0.24, 0.42, 0.22, 1] },
    glowDoor: { tex: TEX.white, tint: [1.0, 0.88, 0.62, 1], emissive: 1.4 },
    glass: { tex: TEX.white, tint: [0.45, 0.58, 0.66, 1], emissive: 0.18 },
    keypadBody: { tex: TEX.white, tint: [0.20, 0.21, 0.25, 1] },
    ledRed: { tex: TEX.white, tint: [0.9, 0.2, 0.2, 1], emissive: 1.1 },
    ledGreen: { tex: TEX.white, tint: [0.25, 0.9, 0.4, 1], emissive: 1.1 },
    keyWhite: { tex: TEX.white, tint: [0.92, 0.92, 0.90, 1] },
    suitcase: { tex: TEX.wood, tint: [0.9, 0.72, 0.55, 1] },
    mat: { tex: TEX.white, tint: [0.16, 0.45, 0.36, 1] },
    canRed: { tex: TEX.white, tint: [0.55, 0.22, 0.16, 1] },
  };

  /* ---- geometry builder (rebuilt per frame; scene is small) ---- */
  let buckets = {};
  function bucket(mat) { return buckets[mat] || (buckets[mat] = []); }
  function tri(mat, a, b, c, n, uvs) {
    const arr = bucket(mat);
    [a, b, c].forEach((v, i) => arr.push(v[0], v[1], v[2], n[0], n[1], n[2], uvs[i][0], uvs[i][1]));
  }
  function quad(mat, a, b, c, d, n, uv) { // a b c d around
    const u = uv || [[0, 0], [1, 0], [1, 1], [0, 1]];
    tri(mat, a, b, c, n, [u[0], u[1], u[2]]);
    tri(mat, a, c, d, n, [u[0], u[2], u[3]]);
  }
  function xform(v, rot, pivot) {
    let [x, y, z] = v;
    if (pivot) { x -= pivot[0]; y -= pivot[1]; z -= pivot[2]; }
    if (rot) {
      if (rot[2]) { const c = Math.cos(rot[2]), s = Math.sin(rot[2]); [x, y] = [x * c - y * s, x * s + y * c]; }
      if (rot[0]) { const c = Math.cos(rot[0]), s = Math.sin(rot[0]); [y, z] = [y * c - z * s, y * s + z * c]; }
      if (rot[1]) { const c = Math.cos(rot[1]), s = Math.sin(rot[1]); [x, z] = [x * c + z * s, -x * s + z * c]; }
    }
    if (pivot) { x += pivot[0]; y += pivot[1]; z += pivot[2]; }
    return [x, y, z];
  }
  function box(cx, cy, cz, w, h, d, mat, rot, pivot, uvRep) {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2, z0 = cz - d / 2, z1 = cz + d / 2;
    const ru = uvRep ? uvRep[0] : 1, rv = uvRep ? uvRep[1] : 1;
    const faces = [
      { n: [0, 0, 1], q: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]] },
      { n: [0, 0, -1], q: [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]] },
      { n: [1, 0, 0], q: [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]] },
      { n: [-1, 0, 0], q: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]] },
      { n: [0, 1, 0], q: [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]] },
      { n: [0, -1, 0], q: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]] },
    ];
    for (const f of faces) {
      const q = f.q.map(v => xform(v, rot, pivot));
      const n = xform(f.n, rot, null);
      quad(mat, q[0], q[1], q[2], q[3], n, [[0, 0], [ru, 0], [ru, rv], [0, rv]]);
    }
  }
  function plane(cx, cy, cz, w, h, mat, rot, uvRep) {
    const ru = uvRep ? uvRep[0] : 1, rv = uvRep ? uvRep[1] : 1;
    const pts = [[cx - w / 2, cy - h / 2, cz], [cx + w / 2, cy - h / 2, cz],
                 [cx + w / 2, cy + h / 2, cz], [cx - w / 2, cy + h / 2, cz]]
      .map(v => xform(v, rot, [cx, cy, cz]));
    const n = xform([0, 0, 1], rot, null);
    quad(mat, pts[0], pts[1], pts[2], pts[3], n, [[0, 0], [ru, 0], [ru, rv], [0, rv]]);
  }
  function sphere(cx, cy, cz, r, mat, sy) {
    const seg = 14, rings = 9;
    for (let j = 0; j < rings; j++) {
      const t0 = j / rings * Math.PI, t1 = (j + 1) / rings * Math.PI;
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
        const P = (t, a) => [cx + r * Math.sin(t) * Math.cos(a), cy + r * Math.cos(t) * (sy || 1), cz + r * Math.sin(t) * Math.sin(a)];
        const N = (t, a) => [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)];
        const p00 = P(t0, a0), p10 = P(t0, a1), p11 = P(t1, a1), p01 = P(t1, a0);
        tri(mat, p00, p10, p11, N(t0, a0), [[0, 0], [1, 0], [1, 1]]);
        tri(mat, p00, p11, p01, N(t0, a0), [[0, 0], [1, 1], [0, 1]]);
      }
    }
  }
  function cyl(cx, cy, cz, r, len, mat, axis) {
    const seg = 18;
    for (let i = 0; i < seg; i++) {
      const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
      let p00, p10, p11, p01, n;
      if (axis === 'z') {
        p00 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0), cz - len / 2];
        p10 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1), cz - len / 2];
        p11 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1), cz + len / 2];
        p01 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0), cz + len / 2];
        n = [Math.cos(a0), Math.sin(a0), 0];
        tri(mat, p00, p10, p11, n, [[0, 0], [1, 0], [1, 1]]);
        tri(mat, p00, p11, p01, n, [[0, 0], [1, 1], [0, 1]]);
        tri(mat, [cx, cy, cz + len / 2], p01, p11, [0, 0, 1], [[0.5, 0.5], [0, 0], [1, 0]]);
      } else {
        p00 = [cx + r * Math.cos(a0), cy - len / 2, cz + r * Math.sin(a0)];
        p10 = [cx + r * Math.cos(a1), cy - len / 2, cz + r * Math.sin(a1)];
        p11 = [cx + r * Math.cos(a1), cy + len / 2, cz + r * Math.sin(a1)];
        p01 = [cx + r * Math.cos(a0), cy + len / 2, cz + r * Math.sin(a0)];
        n = [Math.cos(a0), 0, Math.sin(a0)];
        tri(mat, p00, p11, p10, n, [[0, 0], [1, 1], [1, 0]]);
        tri(mat, p00, p01, p11, n, [[0, 0], [0, 1], [1, 1]]);
        tri(mat, [cx, cy + len / 2, cz], p11, p01, [0, 1, 0], [[0.5, 0.5], [1, 0], [0, 0]]);
      }
    }
  }

  function buildScene() {
    buckets = {}; pickList = [];
    const f = S.flags, t = S.t, A2 = S.anim;
    const ease = A2.paint * A2.paint * (3 - 2 * A2.paint);
    /* shell */
    plane(0, 1.52, -2.3, 6.2, 3.05, 'wall', null, [2.2, 1]);                    // back wall
    plane(-3.1, 1.52, 0.1, 4.9, 3.05, 'wall', [0, Math.PI / 2, 0], [1.8, 1]);  // left wall
    plane(3.1, 1.52, 0.1, 4.9, 3.05, 'wall', [0, -Math.PI / 2, 0], [1.8, 1]);  // right wall
    plane(0, 0, 0.1, 6.2, 4.9, 'floor', [-Math.PI / 2, 0, 0], [2.4, 2]);       // floor
    plane(0, 3.05, 0.1, 6.2, 4.9, 'woodDark', [Math.PI / 2, 0, 0], [2, 1.6]);  // ceiling
    [-1.9, -0.6, 0.7, 2.0].forEach(z => box(0, 2.97, z, 6.2, 0.14, 0.16, 'woodDark')); // beams
    plane(0.1, 0.012, -0.55, 2.5, 1.5, 'rug', [-Math.PI / 2, 0, 0]);
    pick('rug', 0.1, 0.03, -0.55, 2.5, 0.06, 1.5);
    /* hanging dead bulb, swaying */
    const sway = Math.sin(t * 0.7) * 0.05;
    box(0.1 + sway / 2, 2.72, -0.6, 0.016, 0.5, 0.016, 'dark', [0, 0, sway]);
    sphere(0.1 + sway, 2.44, -0.6, 0.055, f.lampLit ? 'cream' : 'steel');
    /* ---- window (left, back wall) ---- */
    const wx = -2.25, wy = 1.88;
    box(wx, wy, -2.27, 1.34, 1.62, 0.07, 'woodDark');
    plane(wx, wy, -2.22, 1.2, 1.48, 'window');
    plane(wx, wy, -2.205, 1.2, 1.48, 'rain', null, [1.6, 2]);
    box(wx, wy, -2.19, 0.045, 1.48, 0.04, 'woodDark');
    box(wx, wy, -2.19, 1.2, 0.045, 0.04, 'woodDark');
    [-0.42, -0.14, 0.14, 0.42].forEach((dx, i) => {           // iron bars
      let rot = null, pivot = null;
      if (f.barsPried >= 1 && i === 1) { rot = [0, 0, 0.14 * A2.bars]; pivot = [wx + dx, wy + 0.74, -2.15]; }
      if (f.barsPried >= 2 && i === 2) { rot = [0, 0, -0.18 * A2.bars]; pivot = [wx + dx, wy - 0.74, -2.15]; }
      box(wx + dx, wy, -2.15, 0.035, 1.48, 0.035, 'iron', rot, pivot);
    });
    box(wx, wy + 0.55, -2.15, 1.2, 0.035, 0.035, 'iron');
    box(wx, wy - 0.55, -2.15, 1.2, 0.035, 0.035, 'iron');
    const csway = Math.sin(t * 0.9) * 0.02;
    box(wx - 0.72, wy + 0.02, -2.16, 0.24, 1.66, 0.05, 'curtain', [0, 0, csway], [wx - 0.72, wy + 0.85, -2.16]);
    box(wx + 0.72, wy + 0.02, -2.16, 0.24, 1.66, 0.05, 'curtain', [0, 0, -csway], [wx + 0.72, wy + 0.85, -2.16]);
    box(wx, wy + 0.9, -2.14, 1.75, 0.045, 0.045, 'woodDark');
    box(wx, wy - 0.86, -2.14, 1.5, 0.06, 0.16, 'wood');
    cyl(wx + 0.48, wy - 0.74, -2.12, 0.07, 0.13, 'canRed', 'y');
    for (let i = -2; i <= 2; i++) box(wx + 0.48 + i * 0.035, wy - 0.58, -2.12, 0.016, 0.24, 0.016, 'green', [0, 0, i * 0.32], [wx + 0.48, wy - 0.68, -2.12]);
    pick('window', wx, wy, -2.15, 1.35, 1.6, 0.22);
    /* ---- bed (left foreground) ---- */
    box(-2.92, 0.95, -1.15, 0.12, 1.5, 1.25, 'wood');
    [-0.4, 0, 0.4].forEach(dz => box(-2.85, 1.28, -1.15 + dz, 0.05, 0.5, 0.3, 'woodDark'));
    sphere(-2.92, 1.78, -1.15, 0.09, 'wood');
    box(-1.95, 0.42, -1.15, 1.9, 0.34, 1.18, 'woodDark');
    box(-1.95, 0.66, -1.15, 1.86, 0.2, 1.12, 'cream');
    box(-1.62, 0.79, -1.15, 1.18, 0.09, 1.14, 'batik');
    box(-2.58, 0.82, -1.15, 0.52, 0.14, 0.72, 'pillow');
    if (!f.crowbarTaken) {
      box(-1.7, 0.09, -0.52, 0.62, 0.035, 0.035, 'steel', [0, 0.25, 0]);
      box(-1.42, 0.12, -0.45, 0.16, 0.035, 0.035, 'red', [0, 0.25, -0.5]);
    }
    pick('bed', -1.95, 0.75, -1.15, 1.9, 0.7, 1.2);
    pick('underbed', -1.7, 0.14, -0.5, 1.1, 0.28, 0.3);
    /* ---- painting + niche ---- */
    const px = -1.14 + 0.4 * ease, py = 2.0;
    if (f.paintingMoved) {
      plane(-1.44, py, -2.28, 0.34, 0.52, 'niche');
      box(-1.44, py, -2.29, 0.4, 0.58, 0.03, 'woodDark');
      if (!f.rustyKeyTaken) {
        const tw = 0.5 + 0.5 * Math.sin(t * 3.4);
        cyl(-1.5, py + 0.05, -2.2, 0.045, 0.02, 'rust', 'z');
        box(-1.4, py - 0.06, -2.2, 0.035, 0.2, 0.02, 'rust', [0, 0, 0.5]);
        sphere(-1.54, py + 0.16, -2.18, 0.016 + tw * 0.008, 'gold');
      }
      pick('niche', -1.44, py, -2.18, 0.42, 0.6, 0.24);
    }
    box(px, py, -2.21, 1.12, 0.84, 0.055, 'brass', [0, 0, -0.062 * (1 - ease)], [px, py, -2.21]);
    plane(px, py, -2.175, 1.0, 0.72, 'painting', [0, 0, -0.062 * (1 - ease)]);
    pick('painting', px, py, -2.16, 1.14, 0.86, 0.26);
    /* shelf with jars under painting */
    box(-1.14, 1.38, -2.18, 0.95, 0.045, 0.18, 'wood');
    [[-1.44, 'green'], [-1.24, 'bronze'], [-1.04, 'teal']].forEach(([jx, m]) => {
      cyl(jx, 1.5, -2.18, 0.065, 0.19, m, 'y');
      cyl(jx, 1.615, -2.18, 0.045, 0.04, 'woodDark', 'y');
    });
    cyl(-0.8, 1.47, -2.18, 0.055, 0.13, 'cream', 'y');
    /* ---- clock ---- */
    const cx2 = 0.02, cy2 = 2.18;
    cyl(cx2, cy2, -2.24, 0.45, 0.09, 'wood', 'z');
    plane(cx2, cy2, -2.185, 0.88, 0.88, 'clock');
    const spin = A2.clockSpin * Math.PI * 4;
    const hAng = (((S.clockH % 13) + S.clockM / 60) / 13) * Math.PI * 2 + spin * 0.25;
    const mAng = (S.clockM / 60) * Math.PI * 2 + spin;
    box(cx2 + Math.sin(hAng) * 0.1, cy2 + Math.cos(hAng) * 0.1, -2.17, 0.035, 0.22, 0.015, 'dark', [0, 0, -hAng], [cx2, cy2, -2.17]);
    box(cx2 + Math.sin(mAng) * 0.15, cy2 + Math.cos(mAng) * 0.15, -2.165, 0.024, 0.32, 0.015, 'dark', [0, 0, -mAng], [cx2, cy2, -2.165]);
    if (!f.clockSolved) {
      const sAng = (t % 60) / 60 * Math.PI * 2;
      box(cx2 + Math.sin(sAng) * 0.16, cy2 + Math.cos(sAng) * 0.16, -2.16, 0.01, 0.34, 0.01, 'red', [0, 0, -sAng], [cx2, cy2, -2.16]);
    }
    sphere(cx2, cy2, -2.16, 0.035, 'brass');
    box(cx2, 1.42, -2.24, 0.4, 0.62, 0.08, 'wood');
    plane(cx2, 1.42, -2.195, 0.3, 0.5, 'glass');
    const swing = f.clockSolved ? 0 : Math.sin(t * 2.2) * 0.3;
    box(cx2 + Math.sin(swing) * 0.17, 1.5, -2.18, 0.018, 0.36, 0.018, 'brass', [0, 0, swing], [cx2, 1.68, -2.18]);
    cyl(cx2 + Math.sin(swing) * 0.34, 1.32, -2.18, 0.075, 0.025, 'gold', 'z');
    if (f.clockSolved && !f.handleTaken) {
      plane(cx2, 1.16, -2.19, 0.26, 0.18, 'niche');
      cyl(cx2, 1.16, -2.15, 0.055, 0.025, 'gold', 'z');
      box(cx2, 1.25, -2.15, 0.025, 0.09, 0.025, 'gold');
    }
    pick('clock', cx2, 1.85, -2.16, 0.95, 1.55, 0.3);
    /* ---- mirror + calendar + kentongan ---- */
    plane(0.92, 1.95, -2.24, 0.66, 1.18, 'mirror');
    sphere(0.92, 2.6, -2.22, 0.07, 'brass');
    pick('mirror', 0.92, 1.95, -2.18, 0.7, 1.22, 0.24);
    box(1.5, 2.06, -2.26, 0.46, 0.68, 0.03, 'woodDark');
    plane(1.5, 2.06, -2.24, 0.42, 0.64, 'calendar');
    pick('calendar', 1.5, 2.06, -2.18, 0.48, 0.7, 0.24);
    [[1.5, 1.48], [1.5, 1.16]].forEach(([fx, fy]) => {
      box(fx, fy, -2.26, 0.3, 0.24, 0.03, 'brass');
      plane(fx, fy, -2.24, 0.24, 0.18, 'painting');
    });
    const kSwing = Math.sin(S.t * 17) * 0.045 * (A2.kentongan || 0);
    box(1.92, 2.35, -2.2, 0.018, 0.62, 0.018, 'dark');
    cyl(1.92 + kSwing, 1.72, -2.2, 0.085, 0.66, 'wood', 'y');
    box(1.92 + kSwing, 1.72, -2.11, 0.035, 0.44, 0.02, 'dark');
    pick('kentongan', 1.92, 1.72, -2.16, 0.3, 0.85, 0.26);
    /* ---- door (right, back wall) ---- */
    const dx = 2.52, hinge = 2.0, openA = -A2.doorOpen * 1.85;
    box(dx, 1.28, -2.29, 1.16, 2.62, 0.06, 'woodDark');
    if (A2.doorOpen > 0.02) plane(dx, 1.24, -2.31, 1.04, 2.48, 'glowDoor');
    const doorRot = A2.doorOpen > 0.001 ? [0, openA, 0] : null;
    const doorPivot = [hinge, 0, -2.2];
    box(dx, 1.24, -2.2, 1.04, 2.48, 0.09, 'door', doorRot, doorPivot);
    box(dx, 2.66, -2.16, 0.42, 0.2, 0.04, 'brass');
    plane(dx, 2.66, -2.135, 0.4, 0.18, 'plate');
    [0.45, 1.35, 2.15].forEach(hy => box(hinge + 0.1, hy, -2.14, 0.22, 0.09, 0.03, 'iron', doorRot, doorPivot));
    cyl(dx + 0.36, 1.18, -2.12, 0.045, 0.05, 'iron', 'z');
    /* keypad on door */
    const kx = dx + 0.36, ky = 0.92;
    box(kx, ky, -2.12, 0.2, 0.42, 0.055, 'keypadBody', doorRot, doorPivot);
    sphere(kx, ky + 0.15, -2.085, 0.022, f.keypadDone ? 'ledGreen' : 'ledRed');
    for (let r2 = 0; r2 < 4; r2++) for (let c = 0; c < 3; c++)
      box(kx - 0.055 + c * 0.055, ky + 0.07 - r2 * 0.075, -2.088, 0.042, 0.055, 0.012, 'keyWhite', doorRot, doorPivot);
    pick('keypad', kx, ky, -2.08, 0.3, 0.52, 0.3);
    /* chain + padlock */
    if (!f.chainOff || A2.chainFall < 1) {
      const fall = f.chainOff ? A2.chainFall * A2.chainFall : 0;
      const fy = -fall * 0.95, frot = fall * 0.9;
      for (let i = 0; i <= 12; i++) {
        const tt = i / 12;
        const qx = (1 - tt) * (hinge + 0.06) + tt * (dx + 0.28);
        const qy = 1.32 - Math.sin(tt * Math.PI) * 0.16 + fy;
        box(qx, qy, -2.09, 0.09, 0.055, 0.035, 'steel', [0, 0, (i % 2 ? 0.7 : -0.7) + frot]);
      }
      const lx = dx - 0.12, ly = 1.08 + fy;
      cyl(lx, ly + 0.13, -2.1, 0.075, 0.03, 'steel', 'z');
      box(lx, ly, -2.1, 0.21, 0.2, 0.07, 'brass', [0, 0, frot], [lx, ly, -2.1]);
      cyl(lx, ly + 0.02, -2.06, 0.028, 0.02, 'dark', 'z');
      box(lx, ly - 0.045, -2.06, 0.02, 0.06, 0.02, 'dark');
      if (!f.chainOff) pick('padlock', lx, ly + 0.05, -2.06, 0.42, 0.45, 0.3);
    } else {
      box(dx - 0.1, 0.05, -1.95, 0.55, 0.04, 0.08, 'steel', [0, 0.4, 0]);
      box(dx + 0.22, 0.07, -1.88, 0.16, 0.13, 0.06, 'brass', [0, 0.4, 0.3]);
    }
    pick('door', dx - 0.18, 1.24, -2.14, 0.72, 2.48, 0.3);
    /* prayer mat + sandals by door */
    cyl(1.74, 0.52, -1.78, 0.085, 1.04, 'mat', 'y');
    box(1.7, 0.03, -1.72, 0.24, 0.035, 0.1, 'wood');
    box(1.98, 0.03, -1.66, 0.24, 0.035, 0.1, 'wood');
    /* ---- desk ---- */
    const deskZ = -1.52;
    box(0.1, 0.94, deskZ, 1.85, 0.07, 0.68, 'wood');
    [[-0.72], [0.92]].forEach(([lx]) => box(lx, 0.46, deskZ, 0.09, 0.9, 0.58, 'woodDark'));
    const drZ = deskZ + 0.3 + A2.drawer * 0.22;
    box(-0.28, 0.74, drZ, 0.82, 0.3, 0.06, 'wood');
    box(-0.28, 0.74, drZ + 0.035, 0.68, 0.2, 0.02, 'woodDark');
    sphere(-0.28, 0.78, drZ + 0.06, 0.032, 'brass');
    if (!f.drawerOpen) cyl(-0.28, 0.66, drZ + 0.05, 0.02, 0.02, 'dark', 'z');
    if (A2.drawer > 0.4) { plane(-0.42, 0.9, deskZ + 0.42, 0.3, 0.2, 'paper', [-Math.PI / 2, 0, 0]); }
    pick('drawer', -0.28, 0.74, drZ + 0.05, 0.88, 0.36, 0.34);
    /* lamp */
    const lampX = -0.52, lampY = 0.975;
    cyl(lampX, lampY + 0.03, deskZ - 0.08, 0.09, 0.06, 'brass', 'y');
    cyl(lampX, lampY + 0.1, deskZ - 0.08, 0.035, 0.1, 'brass', 'y');
    if (f.lampLit) {
      const fl = 1 + Math.sin(t * 13) * 0.05 + Math.sin(t * 29) * 0.03;
      plane(lampX, lampY + 0.26, deskZ - 0.08, 0.42 * fl, 0.58 * fl, 'flame', [0, -CAM.yaw, 0]);
    } else box(lampX, lampY + 0.17, deskZ - 0.08, 0.02, 0.07, 0.02, 'dark');
    pick('lamp', lampX, lampY + 0.16, deskZ - 0.08, 0.3, 0.44, 0.3);
    /* burnt note + letters */
    if (!f.noteTaken) {
      plane(-0.08, 0.982, deskZ + 0.12, 0.3, 0.2, 'paper', [-Math.PI / 2, 0, 0.15]);
      pick('note', -0.08, 1.0, deskZ + 0.12, 0.36, 0.16, 0.3);
    }
    box(0.28, 0.99, deskZ - 0.16, 0.34, 0.035, 0.22, 'cream', [0, 0.12, 0]);
    box(0.28, 1.012, deskZ - 0.16, 0.03, 0.012, 0.23, 'red', [0, 0.12, 0]);
    /* teapot + cup */
    sphere(0.52, 1.06, deskZ + 0.05, 0.115, 'teal', 0.82);
    cyl(0.52, 1.16, deskZ + 0.05, 0.05, 0.035, 'teal', 'y');
    box(0.4, 1.1, deskZ + 0.05, 0.14, 0.035, 0.035, 'teal', [0, 0, 0.6]);
    cyl(0.7, 1.015, deskZ + 0.14, 0.045, 0.07, 'cream', 'y');
    pick('teapot', 0.55, 1.07, deskZ + 0.06, 0.36, 0.26, 0.3);
    /* books + radio */
    [['red', 'SEJARAH'], ['teal', ''], ['bronze', '']].forEach(([m], i) =>
      box(0.78, 1.0 + i * 0.055, deskZ - 0.18, 0.34 - i * 0.03, 0.05, 0.24, m, [0, i * 0.08, 0]));
    box(0.98, 1.1, deskZ + 0.08, 0.34, 0.27, 0.18, 'radio');
    box(1.08, 1.42, deskZ + 0.02, 0.014, 0.42, 0.014, 'steel', [0, 0, -0.5], [0.98, 1.24, deskZ + 0.02]);
    pick('radio', 0.98, 1.12, deskZ + 0.08, 0.42, 0.4, 0.32);
    /* chair */
    box(-0.62, 0.52, -0.78, 0.46, 0.05, 0.44, 'wood');
    [[-0.82, -0.96], [-0.42, -0.96], [-0.82, -0.6], [-0.42, -0.6]].forEach(([lx, lz]) =>
      box(lx, 0.26, lz, 0.05, 0.52, 0.05, 'woodDark'));
    [0.72, 0.92, 1.12].forEach(hy => box(-0.62, hy, -0.99, 0.46, 0.09, 0.04, 'wood'));
    box(-0.72, 0.82, -0.96, 0.24, 0.52, 0.03, 'curtain');
    pick('chair', -0.62, 0.75, -0.8, 0.52, 1.1, 0.5);
    /* suitcase */
    box(-1.05, 0.2, -0.18, 0.54, 0.38, 0.18, 'suitcase', [0, 0.18, 0]);
    box(-1.05, 0.2, -0.075, 0.54, 0.05, 0.02, 'woodDark', [0, 0.18, 0]);
    box(-1.2, 0.26, -0.07, 0.15, 0.09, 0.015, 'cream', [0, 0.18, 0]);
    box(-0.88, 0.13, -0.08, 0.13, 0.08, 0.015, 'teal', [0, 0.18, 0]);
    /* ---- safe ---- */
    const sx = 1.32, sz = -1.28;
    if (f.safeOpen) {
      box(sx, 0.36, sz, 0.72, 0.72, 0.62, 'safe');
      plane(sx, 0.38, sz + 0.315, 0.56, 0.56, 'niche');
      if (!has('brassKey')) { cyl(sx - 0.13, 0.42, sz + 0.34, 0.05, 0.025, 'gold', 'z');
        box(sx - 0.05, 0.36, sz + 0.34, 0.03, 0.16, 0.025, 'gold', [0, 0, 0.6]); }
      if (!has('keris')) { box(sx + 0.16, 0.44, sz + 0.34, 0.035, 0.34, 0.02, 'steel', [0, 0, 0.35]);
        box(sx + 0.22, 0.26, sz + 0.34, 0.05, 0.12, 0.035, 'woodDark', [0, 0, 0.35]); }
      box(sx - 0.52, 0.36, sz + 0.18, 0.62, 0.68, 0.07, 'safe', [0, 1.15, 0], [sx - 0.36, 0.36, sz + 0.31]);
    } else {
      box(sx, 0.36, sz, 0.72, 0.72, 0.62, 'safe');
      const dialA = A2.dialDisp / 40 * Math.PI * 2;
      cyl(sx, 0.38, sz + 0.33, 0.165, 0.06, 'iron', 'z');
      cyl(sx, 0.38, sz + 0.37, 0.125, 0.03, 'dark', 'z');
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2 - dialA;
        box(sx + Math.sin(a) * 0.143, 0.38 + Math.cos(a) * 0.143, sz + 0.365, 0.018, 0.04, 0.015,
          i % 3 === 0 ? 'gold' : 'keyWhite', [0, 0, -a]);
      }
      box(sx, 0.615, sz + 0.36, 0.045, 0.06, 0.03, 'red');
      if (f.handleAttached) {
        cyl(sx, 0.38, sz + 0.4, 0.07, 0.035, 'gold', 'z');
        box(sx, 0.47, sz + 0.4, 0.035, 0.12, 0.035, 'gold', [0, 0, -dialA], [sx, 0.38, sz + 0.4]);
      } else cyl(sx, 0.38, sz + 0.39, 0.045, 0.03, 'dark', 'z');
    }
    pick('safe', sx, 0.4, sz + 0.15, 0.85, 0.85, 0.75);
    cyl(1.86, 0.17, -0.82, 0.11, 0.34, 'canRed', 'y');
    cyl(1.86, 0.37, -0.82, 0.045, 0.06, 'brass', 'y');
    /* ---- bonang ---- */
    const bx = 2.18, bz = -0.42;
    box(bx, 0.42, bz, 1.05, 0.09, 0.42, 'red');
    plane(bx, 0.42, bz + 0.215, 1.0, 0.085, 'bonangNums');
    [[-0.46], [0.46]].forEach(([ox]) => box(bx + ox, 0.19, bz, 0.07, 0.38, 0.36, 'woodDark'));
    for (let i = 0; i < 5; i++) {
      const px2 = bx - 0.4 + i * 0.2;
      const lit = S.gamelanSeq.length && S.gamelanSeq[S.gamelanSeq.length - 1] === i + 1 && t - (S.gamelanAt || 0) < 0.45;
      sphere(px2, 0.52, bz, 0.095, lit ? 'bronzeLit' : 'bronze', 0.72);
      cyl(px2, 0.585, bz, 0.035, 0.03, lit ? 'gold' : 'bronze', 'y');
      pick('pot' + (i + 1), px2, 0.54, bz, 0.19, 0.24, 0.34);
    }
    box(bx - 0.3, 0.5, bz + 0.28, 0.3, 0.025, 0.025, 'wood', [0, 0.5, 0]);
    sphere(bx - 0.16, 0.51, bz + 0.36, 0.04, 'red');
  }

  function viewProj() {
    const aspect = 1280 / 520, f = 1 / Math.tan(CAM.fov / 2);
    const near = 0.05, far = 30;
    const proj = [f / aspect, 0, 0, 0, 0, f, 0, 0,
      0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0];
    const fwd = camForward(), right = camRight(), up = cross(right, fwd);
    const view = [
      right[0], up[0], -fwd[0], 0,
      right[1], up[1], -fwd[1], 0,
      right[2], up[2], -fwd[2], 0,
      -dot(right, camPos()), -dot(up, camPos()), dot(fwd, camPos()), 1];
    return mul(proj, view);
  }
  function mul(a, b) {
    const o = new Array(16).fill(0);
    for (let c = 0; c < 4; c++) for (let r2 = 0; r2 < 4; r2++)
      for (let k = 0; k < 4; k++) o[c * 4 + r2] += a[k * 4 + r2] * b[c * 4 + k];
    return o;
  }
  function render() {
    buildScene();
    gl.viewport(0, 0, cv.width, cv.height);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.clearColor(0.04, 0.03, 0.03, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(U.mvp, false, viewProj());
    gl.uniform3f(U.lampPos, -0.52, 1.28, -1.6);
    const flick = S.flags.lampLit ? 3.6 + Math.sin(S.t * 11) * 0.3 + Math.sin(S.t * 23.7) * 0.2 : 0.0;
    gl.uniform1f(U.lampI, flick);
    gl.uniform1f(U.flash, S.flash);
    gl.uniform1f(U.amb, S.flags.lampLit ? 0.52 : 0.42);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.enableVertexAttribArray(A.p); gl.enableVertexAttribArray(A.n); gl.enableVertexAttribArray(A.uv);
    const order = Object.keys(buckets).sort((a, b) =>
      ((MATS[a].transparent ? 1 : 0) - (MATS[b].transparent ? 1 : 0)));
    for (const name of order) {
      const m = MATS[name], data = new Float32Array(buckets[name]);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      gl.vertexAttribPointer(A.p, 3, gl.FLOAT, false, 32, 0);
      gl.vertexAttribPointer(A.n, 3, gl.FLOAT, false, 32, 12);
      gl.vertexAttribPointer(A.uv, 2, gl.FLOAT, false, 32, 24);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.tex);
      gl.uniform1i(U.tex, 0);
      const tint = m.tint || [1, 1, 1, 1];
      gl.uniform4f(U.tint, tint[0], tint[1], tint[2], tint[3]);
      gl.uniform1f(U.emissive, m.emissive || 0);
      gl.uniform2f(U.uvOff, 0, m.rain ? -(S.t * 0.55 % 1) : 0);
      if (m.transparent) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, m.additive ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); }
      else { gl.disable(gl.BLEND); gl.depthMask(true); }
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 8);
    }
    gl.depthMask(true); gl.disable(gl.BLEND);
    return cv;
  }
  return { render, canvas: cv };
})();

function camPos() { return [CAM.x, CAM.y, CAM.z]; }
function camForward() {
  return [Math.sin(CAM.yaw) * Math.cos(CAM.pitch), Math.sin(CAM.pitch), -Math.cos(CAM.yaw) * Math.cos(CAM.pitch)];
}
function camRight() {
  const f = camForward();
  const r = [f[2] * 0 - 1 * f[2], 0, 0]; // placeholder replaced below
  const right = cross(f, [0, 1, 0]);
  const len = Math.hypot(right[0], right[1], right[2]) || 1;
  return [right[0] / len, right[1] / len, right[2] / len];
}
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

function pick3D(lx, ly) {
  if (ly > 520) return null;
  const aspect = 1280 / 520, tan = Math.tan(CAM.fov / 2);
  const nx = (lx / 1280) * 2 - 1, ny = 1 - (ly / 520) * 2;
  const f = camForward(), r = camRight(), u = cross(r, f);
  let d = [f[0] + r[0] * nx * tan * aspect + u[0] * ny * tan,
           f[1] + r[1] * nx * tan * aspect + u[1] * ny * tan,
           f[2] + r[2] * nx * tan * aspect + u[2] * ny * tan];
  const dl = Math.hypot(d[0], d[1], d[2]); d = d.map(v => v / dl);
  const o = camPos();
  let best = null, bestT = 1e9;
  for (const p of pickList) {
    let tmin = 0, tmax = 1e9, ok = true;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(d[i]) < 1e-8) { if (o[i] < p.min[i] || o[i] > p.max[i]) { ok = false; break; } }
      else {
        let t1 = (p.min[i] - o[i]) / d[i], t2 = (p.max[i] - o[i]) / d[i];
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
        if (tmin > tmax) { ok = false; break; }
      }
    }
    if (ok && tmin < bestT) { bestT = tmin; best = p; }
  }
  if (!best) return null;
  const c = project3D(best.c);
  return { id: best.id, label: best.label, x: c ? c.x : lx, y: c ? c.y : ly };
}
function project3D(p) {
  const aspect = 1280 / 520, tan = Math.tan(CAM.fov / 2);
  const f = camForward(), r = camRight(), u = cross(r, f), o = camPos();
  const v = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
  const z = dot(v, f); if (z < 0.1) return null;
  const nx = dot(v, r) / (z * tan * aspect), ny = dot(v, u) / (z * tan);
  return { x: (nx + 1) / 2 * 1280, y: (1 - ny) / 2 * 520 };
}

function drawRoom() {
  if (GL3) {
    const cv = GL3.render();
    ctx.drawImage(cv, 0, 0, W, 520);
  } else {
    ctx.fillStyle = '#241608'; ctx.fillRect(0, 0, W, 520);
    text('WebGL unavailable', 640, 260, 28, '#ffe9b8', 'center', undefined, 'bold');
  }
  // dust motes drifting in the light (2D overlay, parallax with look direction)
  resetSeed(99); ctx.save();
  for (let i = 0; i < 46; i++) {
    const x = ((rnd() * W - CAM.yaw * 260 + Math.sin(S.t * 0.3 + i) * 16) % W + W) % W;
    const y = (rnd() * 500 + S.t * (3 + rnd() * 5)) % 520;
    ctx.fillStyle = 'rgba(255,235,200,' + (0.05 + rnd() * 0.11) + ')';
    ctx.beginPath(); ctx.arc(x, y, 1.5, 0, 7); ctx.fill();
  }
  ctx.restore();
  if (S.flash > 0.01) {
    ctx.fillStyle = 'rgba(190,215,255,' + (S.flash * 0.16) + ')';
    ctx.fillRect(0, 0, W, 520);
  }
  // vignette + grain
  const v = ctx.createRadialGradient(640, 260, 340, 640, 260, 880);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.30)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, 520);
  resetSeed(500 + Math.floor(S.t * 8) % 40); ctx.save();
  ctx.fillStyle = 'rgba(255,240,215,0.045)';
  for (let i = 0; i < 110; i++) ctx.fillRect(rnd() * W, rnd() * 520, 1.4, 1.4);
  ctx.restore();
}


function drawKeyIcon(x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.5);
  ctx.strokeStyle = color; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-13, 0, 8, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(20, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(13, 8); ctx.moveTo(20, 0); ctx.lineTo(20, 10); ctx.stroke();
  ctx.restore();
}


function drawKerisIcon(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.5);
  ctx.fillStyle = '#c9ced8';
  ctx.beginPath(); ctx.moveTo(0, -26);
  ctx.quadraticCurveTo(7, -14, 1, -4); ctx.quadraticCurveTo(7, 4, 0, 12);
  ctx.quadraticCurveTo(-5, 4, -1, -4); ctx.quadraticCurveTo(-6, -14, 0, -26); ctx.fill();
  ctx.fillStyle = '#8a6428'; ctx.fillRect(-7, 12, 14, 4);
  ctx.fillStyle = '#4a2c14'; rr(-3.4, 16, 6.8, 13, 3); ctx.fill();
  ctx.restore();
}


/* ================= UI ================= */
function drawItemIcon(item, cx, cy, s) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  if (item === 'rustyKey') drawKeyIcon(0, 0, 1.15, '#c07a40');
  else if (item === 'brassKey') drawKeyIcon(0, 0, 1.25, '#e8c578');
  else if (item === 'photo') {
    ctx.fillStyle = '#e9dfc6'; rr(-17, -20, 34, 40, 2); ctx.fill();
    ctx.fillStyle = '#8a6a48'; ctx.fillRect(-13, -16, 26, 24);
    ctx.fillStyle = '#3a2a1a';
    ctx.beginPath(); ctx.arc(-5, -2, 5, 0, 7); ctx.arc(6, -2, 5, 0, 7); ctx.fill();
    ctx.fillRect(-11, 3, 12, 5); ctx.fillRect(0, 3, 12, 5);
    ctx.fillStyle = '#f2e6c8'; ctx.beginPath(); ctx.arc(8, -11, 4.6, 0, 7); ctx.fill();
  } else if (item === 'matchbox') {
    ctx.fillStyle = '#a52a2a'; rr(-19, -12, 38, 24, 3); ctx.fill();
    ctx.fillStyle = '#e9dfc6'; rr(-19, -12, 38, 9, 3); ctx.fill();
    text('API', 0, -7.5, 8, '#7a1f1f', 'center', undefined, 'bold');
    ctx.strokeStyle = '#d8b25e'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(12, -2); ctx.stroke();
    ctx.fillStyle = '#e05151'; ctx.beginPath(); ctx.arc(13, -2.6, 3, 0, 7); ctx.fill();
  } else if (item === 'note') {
    ctx.fillStyle = '#e6d3a8'; rr(-15, -19, 30, 38, 2); ctx.fill();
    ctx.fillStyle = 'rgba(60,36,16,0.9)'; ctx.beginPath(); ctx.arc(14, -17, 8, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(70,48,24,0.85)'; ctx.lineWidth = 1.8;
    [-8, -1, 6, 13].forEach(yy => { ctx.beginPath(); ctx.moveTo(-10, yy); ctx.lineTo(9, yy); ctx.stroke(); });
  } else if (item === 'handle') {
    ctx.strokeStyle = '#d8b25e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 2, 13, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(0, -19); ctx.stroke();
    ctx.fillStyle = '#a87f34'; ctx.beginPath(); ctx.arc(0, 2, 4.6, 0, 7); ctx.fill();
  } else if (item === 'crowbar') {
    ctx.strokeStyle = '#aab4be'; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, 14); ctx.lineTo(10, -10); ctx.quadraticCurveTo(18, -17, 20, -8); ctx.stroke();
    ctx.strokeStyle = '#c22e2e'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-16, 14); ctx.lineTo(-7, 6); ctx.stroke();
  } else if (item === 'keris') drawKerisIcon(0, 0, 1.05);
  else if (item === 'coin') {
    ctx.fillStyle = grad(-16, -16, 0, 32, [[0, '#f0d488'], [1, '#a87f34']]);
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a5a20'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 12.6, 0, 7); ctx.stroke();
    text('1963', 0, 1, 10, '#6e4e14', 'center', undefined, 'bold');
  }
  ctx.restore();
}

function fmtTime(sec) {
  sec = Math.max(0, Math.floor(sec));
  return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
}

function drawNarration() {
  ctx.fillStyle = grad(0, 520, 0, 84, [[0, '#241608'], [1, '#170d04']]); ctx.fillRect(0, 520, W, 84);
  ctx.fillStyle = '#c9a24d'; ctx.fillRect(0, 520, W, 2.4);
  ctx.fillStyle = '#c9a24d'; ctx.fillRect(16, 534, 4, 56);
  wrapText(S.narration, 32, 533, 812, 21, 16.5, '#f0e2c4');
  // objective box
  ctx.fillStyle = 'rgba(201,162,77,0.10)'; rr(864, 530, 400, 64, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,77,0.45)'; ctx.lineWidth = 1.4; rr(864, 530, 400, 64, 8); ctx.stroke();
  text('OBJECTIVE', 880, 545, 11.5, '#c9a24d', 'left', undefined, 'bold');
  wrapText(S.objective, 880, 555, 372, 17, 14.5, '#ffe9b8');
}

function drawInventory() {
  ctx.fillStyle = grad(0, 604, 0, 116, [[0, '#33200f'], [1, '#1d1208']]); ctx.fillRect(0, 604, W, 116);
  ctx.fillStyle = '#c9a24d'; ctx.fillRect(0, 604, W, 2.4);
  text('INVENTORY', 20, 615, 11, 'rgba(216,178,94,0.85)', 'left', undefined, 'bold');
  if (S.selected) text('using: ' + ITEMS[S.selected].name + ' — click a hotspot', 120, 615, 12.5, '#ffe9b8', 'left');
  S.buttons = S.buttons || [];
  for (let i = 0; i < 9; i++) {
    const x = 18 + i * 84, y = 626, w = 76, h = 80;
    const item = S.inventory[i];
    ctx.fillStyle = item ? 'rgba(255,226,170,0.10)' : 'rgba(0,0,0,0.28)';
    rr(x, y, w, h, 9); ctx.fill();
    ctx.strokeStyle = S.selected === item && item ? '#ffd76a' : 'rgba(201,162,77,0.40)';
    ctx.lineWidth = S.selected === item && item ? 3 : 1.6; rr(x, y, w, h, 9); ctx.stroke();
    if (item) {
      drawItemIcon(item, x + w / 2, y + 32, 1.05);
      const nm = tr(ITEMS[item].name);
      text(nm, x + w / 2, y + 66, nm.length > 13 ? 9.5 : 11, '#f0e2c4', 'center', undefined, 'bold');
      S.buttons.push({ x, y, w, h, id: 'item:' + item });
    }
  }
  // right controls
  const bx = 792;
  drawButton(bx, 626, 148, 38, 'hint', 'HINT  (H)', '#5d3f1a');
  drawButton(bx + 160, 626, 148, 38, 'sound', AudioSys.muted ? 'SOUND: OFF' : 'SOUND: ON', '#3a2c1c');
  drawButton(bx + 320, 626, 148, 38, 'restart', 'RESTART', '#4a2020');
  // timer + locks status
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(bx, 672, 308, 34, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,77,0.4)'; ctx.lineWidth = 1.4; rr(bx, 672, 308, 34, 8); ctx.stroke();
  text('TIME  ' + fmtTime(S.elapsed), bx + 16, 690, 17, '#ffe9b8', 'left', undefined, 'bold');
  text('hints used: ' + S.hintsUsed, bx + 150, 690, 13.5, 'rgba(240,226,196,0.8)', 'left');
  const locks = [S.flags.keypadDone, S.flags.chainOff, S.flags.safeOpen];
  text('LOCKS ' + locks.filter(Boolean).length + '/3', bx + 320, 675, 11.5, 'rgba(216,178,94,0.95)', 'left', undefined, 'bold');
  text('JOURNAL ' + (S.journal ? S.journal.length : 0) + '/5', bx + 320, 710, 11.5, 'rgba(159,232,255,0.95)', 'left', undefined, 'bold');
  locks.forEach((open, i) => {
    const lx = bx + 322 + i * 50, ly = 692;
    ctx.strokeStyle = open ? '#51e07a' : '#e05151'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(lx + 11, ly + 2, 7, Math.PI, open ? Math.PI * 1.6 : 0); ctx.stroke();
    ctx.fillStyle = open ? '#2e6b3e' : '#7a2a2a'; rr(lx, ly + 2, 22, 17, 3.4); ctx.fill();
    ctx.fillStyle = '#ffe9b8'; ctx.beginPath(); ctx.arc(lx + 11, ly + 10, 2.8, 0, 7); ctx.fill();
  });
}

function drawButton(x, y, w, h, id, label, bg, fontSize) {
  const hov = S.hoverBtn === id;
  ctx.fillStyle = hov ? '#8a6428' : (bg || '#5d3f1a');
  rr(x, y, w, h, 9); ctx.fill();
  ctx.strokeStyle = hov ? '#ffd76a' : 'rgba(216,178,94,0.65)'; ctx.lineWidth = hov ? 2.6 : 1.6;
  rr(x, y, w, h, 9); ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, fontSize || 15.5, '#ffe9b8', 'center', undefined, 'bold');
  S.buttons.push({ x, y, w, h, id });
}

function drawTitle() {
  const g = ctx.createLinearGradient(0, 0, 0, 430);
  g.addColorStop(0, 'rgba(10,5,2,0.74)'); g.addColorStop(0.62, 'rgba(10,5,2,0.44)'); g.addColorStop(1, 'rgba(10,5,2,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 430);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
  try { ctx.letterSpacing = '6px'; } catch (e) {}
  const tg = ctx.createLinearGradient(0, 60, 0, 170);
  tg.addColorStop(0, '#ffeeb8'); tg.addColorStop(0.55, '#e8b84d'); tg.addColorStop(1, '#b07f26');
  ctx.shadowColor = 'rgba(180,20,20,0.55)'; ctx.shadowBlur = 34;
  text('KAMAR ', 462, 122, 132, tg, 'center', undefined, 'bold');
  const rg = ctx.createLinearGradient(0, 40, 0, 140);
  rg.addColorStop(0, '#ffb3a0'); rg.addColorStop(0.5, '#e83a2a'); rg.addColorStop(1, '#8f1208');
  text('13', 836, 122, 152, rg, 'center', undefined, 'bold');
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 10;
  try { ctx.letterSpacing = '10px'; } catch (e) {}
  text('LOSMEN TERAKHIR', 640, 196, 33, '#f0e2c4', 'center', undefined, 'bold');
  try { ctx.letterSpacing = '0px'; } catch (e) {}
  ctx.shadowBlur = 8;
  text('ONE ROOM. THREE LOCKS. NO WAY BACK.', 640, 230, 22, '#ffd76a', 'center', undefined, 'bold');
  text('13 numbers on the clock. One way out before 13:00.', 640, 254, 16.5, '#ffe9b8', 'center');
  ctx.restore();
  // feature chips
  const chips = ['FIRST-PERSON 3D', '3 LOCKS', '10 PUZZLES', 'KEYPAD + DIAL SAFE', '2 ENDINGS', '5 JOURNAL PAGES'];
  let totalW = 0; const widths = chips.map(c => { ctx.font = 'bold 16px Georgia, serif'; const w = ctx.measureText(tr(c)).width + 34; totalW += w + 12; return w; });
  let cx = 640 - (totalW - 12) / 2;
  chips.forEach((c, i) => {
    ctx.fillStyle = 'rgba(20,12,4,0.78)'; rr(cx, 270, widths[i], 34, 17); ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,106,0.9)'; ctx.lineWidth = 1.8; rr(cx, 270, widths[i], 34, 17); ctx.stroke();
    text(c, cx + widths[i] / 2, 288, 16, '#ffe9b8', 'center', undefined, 'bold');
    cx += widths[i] + 12;
  });
  if (saveCache) {
    drawButton(470, 300, 340, 56, 'continue', '▶  CONTINUE', '#7a4a16', 22);
    text('Locks opened ' + saveLocksOpened(saveCache) + '/3 · Time ' + fmtTime(saveCache.elapsed || 0),
      640, 372, 15, '#ffe9b8', 'center', undefined, 'bold');
    drawButton(400, 388, 220, 42, 'newgame', 'NEW GAME', '#4a2020', 16);
    drawButton(660, 388, 220, 42, 'help', 'HOW TO PLAY', '#3a2c1c', 16);
  } else {
    drawButton(490, 320, 300, 58, 'start', '▶  START ESCAPE', '#8a1a10', 22);
    drawButton(545, 390, 190, 40, 'help', 'HOW TO PLAY', '#3a2c1c', 15);
  }
  text('Drag to look around · tap objects · autosave · horror audio · EN/ID', 640, 450, 15.5, '#ffe9b8', 'center', undefined, 'bold');
  text('by Nusa Creative Network', 640, 474, 13.5, 'rgba(255,233,184,0.85)', 'center');
}

function panel(x, y, w, h, title) {
  ctx.fillStyle = 'rgba(5,3,1,0.58)'; ctx.fillRect(0, 0, W, 520);
  shadowEllipse(x + w / 2, y + h + 10, w / 2, 14, 0.5);
  ctx.fillStyle = grad(x, y, 0, h, [[0, '#3d2812'], [1, '#241608']]); rr(x, y, w, h, 16); ctx.fill();
  ctx.save(); rr(x, y, w, h, 16); ctx.clip();
  ctx.strokeStyle = 'rgba(120,82,40,0.25)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 26; i++) { const yy = y + 14 + i * (h - 28) / 25;
    ctx.beginPath(); ctx.moveTo(x + 8, yy); ctx.bezierCurveTo(x + w * 0.3, yy + 3, x + w * 0.7, yy - 3, x + w - 8, yy); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 2.6; rr(x, y, w, h, 16); ctx.stroke();
  ctx.strokeStyle = 'rgba(216,178,94,0.45)'; ctx.lineWidth = 1.4; rr(x + 7, y + 7, w - 14, h - 14, 12); ctx.stroke();
  [[x + 16, y + 16], [x + w - 16, y + 16], [x + 16, y + h - 16], [x + w - 16, y + h - 16]].forEach(([cx3, cy3]) => {
    ctx.fillStyle = '#c9a24d'; ctx.beginPath(); ctx.arc(cx3, cy3, 4, 0, 7); ctx.fill(); });
  text(title, x + w / 2, y + 32, 25, '#ffe9b8', 'center', undefined, 'bold');
  drawButton(x + w - 52, y + 12, 40, 40, 'close', '✕', '#4a2020', 17);
}

function drawKeypadOverlay() {
  const shake = S.keypadShake > 0 ? Math.sin(S.t * 60) * 5 * S.keypadShake : 0;
  panel(440 + shake, 84, 400, 424, 'DOOR KEYPAD');
  text('Four digits. The mirror remembers the year…', 640 + shake, 140, 15.5, 'rgba(240,226,196,0.85)', 'center');
  // display
  ctx.fillStyle = '#10151c'; rr(520 + shake, 158, 240, 54, 9); ctx.fill();
  ctx.strokeStyle = '#565b6a'; ctx.lineWidth = 2; rr(520 + shake, 158, 240, 54, 9); ctx.stroke();
  const disp = (S.keypadEntry + '••••').slice(0, 4).split('').join(' ');
  text(disp, 640 + shake, 186, 34, S.flags.keypadDone ? '#51e07a' : '#ffd76a', 'center', '"Courier New", monospace', 'bold');
  ctx.fillStyle = S.flags.keypadDone ? '#51e07a' : '#e05151';
  ctx.beginPath(); ctx.arc(736 + shake, 172, 6, 0, 7); ctx.fill();
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'DEL'];
  keys.forEach((k, i) => {
    const kx = 528 + shake + (i % 3) * 78, ky = 228 + Math.floor(i / 3) * 56;
    drawButton(kx, ky, 68, 48, 'key:' + k, k, k === 'C' ? '#4a2020' : '#2c2f38', 21);
  });
  drawButton(528 + shake, 456, 224, 40, 'key:ENTER', 'ENTER ⏎', '#2e6b3e', 17);
}

function drawSafeOverlay() {
  panel(292, 70, 452, 442, 'ROTARY-DIAL SAFE');
  text('Hour · Room · Her age. Turn, SET, repeat ×3.', 518, 126, 15.5, 'rgba(240,226,196,0.85)', 'center');
  const cx = 518, cy = 272, r = 104;
  ctx.fillStyle = grad(cx - r, cy - r, 0, r * 2, [[0, '#4a5058'], [1, '#22262e']]);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#12141a'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(216,178,94,0.5)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(cx, cy, r - 9, 0, 7); ctx.stroke();
  for (let i = 0; i < 40; i++) {
    const a = ((i - S.dial) / 40) * Math.PI * 2 - Math.PI / 2, big = i % 5 === 0;
    ctx.strokeStyle = big ? '#e8c578' : 'rgba(230,235,245,0.6)'; ctx.lineWidth = big ? 3 : 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - (big ? 26 : 19)), cy + Math.sin(a) * (r - (big ? 26 : 19)));
    ctx.lineTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12)); ctx.stroke();
    if (big) text(String(i), cx + Math.cos(a) * (r - 42), cy + Math.sin(a) * (r - 42), 16, '#e8c578', 'center', undefined, 'bold');
  }
  // pointer
  ctx.fillStyle = '#e05151';
  ctx.beginPath(); ctx.moveTo(cx - 10, cy - r - 16); ctx.lineTo(cx + 10, cy - r - 16); ctx.lineTo(cx, cy - r - 2); ctx.closePath(); ctx.fill();
  // hub handle
  ctx.strokeStyle = '#d8b25e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy, 26, 0, 7); ctx.stroke();
  [0, 1, 2].forEach(i => { const a = i * 2.1 + S.dial * 0.157;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40); ctx.stroke(); });
  ctx.fillStyle = '#a87f34'; ctx.beginPath(); ctx.arc(cx, cy, 11, 0, 7); ctx.fill();
  text(String(S.dial), cx, cy + 1, 21, '#2e1f08', 'center', undefined, 'bold');
  // slots
  for (let i = 0; i < 3; i++) {
    const sx = 432 + i * 62;
    ctx.fillStyle = S.dialSlots[i] !== undefined ? 'rgba(81,224,122,0.16)' : 'rgba(0,0,0,0.35)';
    rr(sx, 396, 52, 44, 8); ctx.fill();
    ctx.strokeStyle = S.dialSlots[i] !== undefined ? '#51e07a' : 'rgba(201,162,77,0.5)'; ctx.lineWidth = 2;
    rr(sx, 396, 52, 44, 8); ctx.stroke();
    text(S.dialSlots[i] !== undefined ? String(S.dialSlots[i]) : '–', sx + 26, 419, 24, '#ffe9b8', 'center', undefined, 'bold');
  }
  drawButton(330, 396, 84, 44, 'dial:-1', '◀ TURN', '#2c2f38', 15);
  drawButton(622, 396, 84, 44, 'dial:1', 'TURN ▶', '#2c2f38', 15);
  drawButton(404, 454, 104, 44, 'dial:set', 'SET ✓', '#5d3f1a', 16);
  drawButton(528, 454, 104, 44, 'dial:open', 'OPEN', S.dialSlots.length === 3 ? '#2e6b3e' : '#33302a', 16);
  if (S.dialMsg) text(S.dialMsg, 518, 388, 14.5, '#ffd76a', 'center');
}

function drawClockFace(cx, cy, r, hour, minute) {
  ctx.fillStyle = grad(cx - r, cy - r, 0, r * 2, [[0, '#6e4a22'], [1, '#3a2510']]);
  ctx.beginPath(); ctx.arc(cx, cy, r + 10, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, 7); ctx.stroke();
  ctx.fillStyle = grad(cx, cy - r, 0, r * 2, [[0, '#f2e6c8'], [1, '#d9c69c']]);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  for (let n = 1; n <= 13; n++) {
    const a = (n % 13) / 13 * Math.PI * 2 - Math.PI / 2;
    const nx = cx + Math.cos(a) * (r - 24), ny = cy + Math.sin(a) * (r - 24);
    if (n === 13) { ctx.fillStyle = '#8e2323'; ctx.beginPath(); ctx.arc(nx, ny, 16, 0, 7); ctx.fill(); }
    text(String(n), nx, ny + 1, n === 13 ? 23 : 19, n === 13 ? '#ffe9b8' : '#43300f', 'center', undefined, 'bold');
  }
  const hAng = (((hour % 13) + minute / 60) / 13) * Math.PI * 2 - Math.PI / 2;
  const mAng = (minute / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#2c1c0c'; ctx.lineCap = 'round';
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hAng) * r * 0.5, cy + Math.sin(hAng) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 5.4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(mAng) * r * 0.74, cy + Math.sin(mAng) * r * 0.74); ctx.stroke();
  ctx.fillStyle = '#8a6428'; ctx.beginPath(); ctx.arc(cx, cy, 7.5, 0, 7); ctx.fill();
}

function drawClockOverlay() {
  panel(420, 56, 440, 456, 'THE 13-NUMBER CLOCK');
  text('Set the hands to the time in the old photo.', 640, 112, 15.5, 'rgba(240,226,196,0.85)', 'center');
  drawClockFace(640, 248, 104, S.clockH, S.clockM);
  text(S.clockH + ':' + String(S.clockM).padStart(2, '0'), 640, 382, 27, '#ffd76a', 'center', '"Courier New", monospace', 'bold');
  drawButton(452, 404, 76, 42, 'clock:h-1', 'HOUR −', '#2c2f38', 14.5);
  drawButton(536, 404, 76, 42, 'clock:h1', 'HOUR +', '#2c2f38', 14.5);
  drawButton(620, 404, 62, 42, 'clock:m-5', '−5m', '#2c2f38', 14.5);
  drawButton(690, 404, 62, 42, 'clock:m-1', '−1m', '#2c2f38', 14.5);
  drawButton(760, 404, 62, 42, 'clock:m1', '+1m', '#2c2f38', 14.5);
  drawButton(552, 456, 176, 44, 'clock:wind', 'WIND THE CLOCK', '#7a4a16', 16);
}

function drawMirrorOverlay() {
  panel(470, 48, 340, 464, 'THE MIRROR');
  const x = 540, y = 118, w = 200, h = 300;
  ctx.fillStyle = grad(x, y, 0, h, [[0, '#7a5626'], [1, '#43300f']]); rr(x - 10, y - 10, w + 20, h + 20, 60); ctx.fill();
  ctx.save(); rr(x, y, w, h, 54); ctx.clip();
  ctx.fillStyle = grad(x, y, w, h, [[0, '#a8c2ce'], [0.5, '#74909e'], [1, '#4c6875']], false); ctx.fillRect(x, y, w, h);
  if (S.flags.lampLit) {
    const g = ctx.createRadialGradient(x + 150, y + 220, 2, x + 150, y + 220, 84);
    g.addColorStop(0, 'rgba(255,214,140,0.9)'); g.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = g; ctx.fillRect(x + 60, y + 130, 180, 180);
  }
  ctx.save(); ctx.translate(x + w / 2, y + 140); ctx.scale(-1, 1); ctx.rotate(0.03);
  ctx.globalAlpha = S.flags.lampLit ? 0.95 : 0.16;
  text('1963', 0, 0, 66, '#f7e8c4', 'center', '"Segoe Script", "Brush Script MT", cursive', 'bold');
  text('S + B', 0, 62, 32, '#f7e8c4', 'center', '"Segoe Script", "Brush Script MT", cursive');
  ctx.restore(); ctx.globalAlpha = 1;
  ctx.restore();
  text(S.flags.lampLit ? 'Written backwards, in lipstick: “1963”.' : 'Too dark to read. You need lamplight.',
    640, 462, 16, '#ffe9b8', 'center');
}

function drawPhotoOverlay() {
  panel(430, 66, 420, 440, 'OLD PHOTO');
  const x = 500, y = 122, w = 280, h = 252;
  ctx.fillStyle = '#e9dfc6'; rr(x - 12, y - 12, w + 24, h + 58, 4); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = grad(x, y, 0, h, [[0, '#a8845c'], [1, '#6e5232']]); ctx.fillRect(x, y, w, h);
  // wall clock in photo showing 7:13
  drawClockFace(x + 216, y + 62, 44, 7, 13);
  // couple silhouettes
  [[x + 92, '#4a3220'], [x + 152, '#5d3a2a']].forEach(([px, c], i) => {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(px, y + 128, 26, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(px - 40, y + h); ctx.quadraticCurveTo(px, y + 140, px + 40, y + h); ctx.closePath(); ctx.fill();
    if (i === 0) { ctx.fillStyle = '#2c1c10'; ctx.beginPath(); ctx.arc(px, y + 104, 17, Math.PI, 0); ctx.fill(); } // hair bun
  });
  ctx.fillStyle = 'rgba(255,240,210,0.16)'; ctx.fillRect(x, y, w, 40);
  ctx.restore();
  text('Sari & Bimo — the clock reads 7:13', 640, y + h + 24, 16.5, '#4a3620', 'center', undefined, 'bold');
  text('Back: “She was 21. I was late. Room 13, 1963.”', 640, 462, 16, '#ffe9b8', 'center');
}

function drawNoteOverlay() {
  panel(440, 96, 400, 380, 'BURNT NOTE');
  ctx.save(); ctx.translate(640, 282); ctx.rotate(-0.03);
  ctx.fillStyle = grad(-150, -110, 0, 220, [[0, '#eeddB4'], [1, '#d3ba84']]); rr(-150, -110, 300, 220, 5); ctx.fill();
  ctx.fillStyle = 'rgba(60,36,16,0.92)';
  ctx.beginPath(); ctx.arc(148, -108, 42, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(-146, 106, 30, 0, 7); ctx.fill();
  ctx.fillStyle = '#4a3620';
  wrapText('“Bonang remembers the rain song:', -126, -78, 252, 27, 19, '#4a3620');
  text('five, three, four,', 0, -6, 23, '#4a3620', 'center', undefined, 'bold');
  text('one, two.”', 0, 26, 23, '#4a3620', 'center', undefined, 'bold');
  text('— B.', 96, 74, 19, '#4a3620', 'center');
  ctx.restore();
}

function drawCaseFileOverlay() {
  const f = S.flags;
  panel(742, 56, 500, 452, 'CASE FILE');
  text('Clues you have found — the room remembers.', 992, 118, 14.5, 'rgba(240,226,196,0.85)', 'center');
  const clues = [
    [f.rustyKeyTaken, 'The crooked painting hides a rusty key.'],
    [f.photoSeen, 'Photo: Sari & Bimo, 1963 — clock at 7:13, she was 21.'],
    [f.noteTaken, 'Burnt note: bonang rain song 5-3-4-1-2.'],
    [f.mirrorSeen, 'Mirror, in lipstick, backwards: 1963.'],
    [f.clockSolved, 'The 13-number clock, set to 7:13, guards the dial handle.'],
    [f.handleTaken, 'Safe code: 7 · 13 · 21 — hour, room, her age.'],
    [f.safeOpen, 'Brass key + keris pusaka inside the safe.'],
    [f.gamelanDone, 'Rain song played — a 1963 coin from the bonang.'],
  ];
  clues.forEach(([found, line], i) => {
    const y = 152 + i * 42;
    ctx.fillStyle = found ? 'rgba(255,226,170,0.10)' : 'rgba(0,0,0,0.25)';
    rr(770, y - 18, 444, 36, 8); ctx.fill();
    ctx.strokeStyle = found ? 'rgba(255,215,106,0.65)' : 'rgba(201,162,77,0.25)';
    ctx.lineWidth = 1.3; rr(770, y - 18, 444, 36, 8); ctx.stroke();
    text(found ? '✓' : '?', 792, y + 1, 17, found ? '#51e07a' : 'rgba(240,226,196,0.45)', 'center', undefined, 'bold');
    wrapText(found ? line : '??? — not found yet', 816, y - 6, 388, 16, 14.5,
      found ? '#f0e2c4' : 'rgba(240,226,196,0.45)');
  });
  const foundN = clues.filter(c => c[0]).length;
  text(foundN + ' / ' + clues.length + ' clues · JOURNAL ' + (S.journal ? S.journal.length : 0) + '/5 pages', 992, 492, 15, '#ffd76a', 'center', undefined, 'bold');
}

function drawHelpOverlay() {
  panel(390, 70, 500, 442, 'HOW TO PLAY');
  const lines = [
    '•  Drag to look around the 3D room; tap objects.',
    '•  Click anything in the room to examine it.',
    '•  Found items go to your INVENTORY (bottom).',
    '•  Click an item, then a hotspot, to use it —',
    '    or just click the hotspot; the right item is used.',
    '•  Click an item twice to examine it closely.',
    '•  Three locks guard the door: keypad, padlock',
    '    & chain, and a rotary-dial safe.',
    '•  Stuck? Press HINT (H) — three levels, from',
    '    a nudge to the full answer. Hints cost score.',
    '•  Escape through the door for the best ending…',
    '    or pry the window bars and slip into the rain.',
    '•  CASE FILE (top right, or C) collects every clue.',
    '•  Keys: H hint · C case file · M mute · Esc close.',
  ];
  lines.forEach((l, i) => text(l, 440, 146 + i * 25.5, 16, '#f0e2c4', 'left'));
}

function drawEnding() {
  const e = S.ending;
  ctx.fillStyle = e.kind === 'door' ? 'rgba(30,20,6,0.45)' : 'rgba(8,14,34,0.45)';
  ctx.fillRect(0, 0, W, 520);
  panel(390, 76, 500, 436, e.kind === 'door' ? 'YOU ESCAPED — FRONT DOOR' : 'YOU ESCAPED — THE WINDOW');
  wrapText(e.story, 440, 140, 400, 23, 16.5, '#f0e2c4');
  const b = S.breakdown || { base: 0, bonus: 0, timePen: 0, hintPen: 0 };
  const rows = [
    [e.kind === 'door' ? 'Door ending' : 'Window ending', '+' + b.base],
    ['Treasures', '+' + b.bonus],
    ['Time', fmtTime(S.elapsed) + '  (−' + b.timePen + ')'],
    ['Hint penalty', '−' + b.hintPen],
  ];
  rows.forEach(([k, v], i) => {
    text(k, 470, 252 + i * 27, 15.5, 'rgba(240,226,196,0.8)', 'left');
    text(v, 810, 252 + i * 27, 15.5, '#ffe9b8', 'right', undefined, 'bold');
  });
  text('SCORE', 640, 368, 14, '#c9a24d', 'center', undefined, 'bold');
  text(String(S.score), 640, 398, 46, '#ffd76a', 'center', undefined, 'bold');
  text(S.rank || '', 640, 434, 19, '#ffe9b8', 'center', undefined, 'bold');
  drawButton(520, 456, 240, 46, 'again', 'PLAY AGAIN', '#7a4a16', 18);
}

/* ================= HOTSPOTS & PUZZLE LOGIC ================= */
const STEPS = [
  { obj: 'Search the room. Something is hiding in plain sight.',
    hints: ['One thing in this room hangs at a wrong angle.', 'The painting is crooked — and paintings hide things.', 'Click the crooked painting to slide it aside.'] },
  { obj: 'Take what the painting was hiding.',
    hints: ['Look in the dark niche behind the painting.', 'Something small and rusty glints there.', 'Click the niche to take the Rusty Key.'] },
  { obj: 'Find a lock the rusty key fits.',
    hints: ['Small key, small lock. Look at the desk.', 'The desk drawer has a keyhole.', 'Click the desk drawer to unlock it with the Rusty Key.'] },
  { obj: 'Light the room. Read what the dark is hiding.',
    hints: ['The drawer gave you a way to make fire.', 'A kerosene lamp sits on the desk.', 'Click the lamp to light it with the matchbox.'] },
  { obj: 'Read the clues: the note, the photo, the mirror.',
    hints: ['Lamplight makes paper and mirrors readable.', 'Take the burnt note; examine the photo in your inventory.', 'Note = bonang song. Photo = a clock at 7:13, “she was 21”. Mirror = a year.'] },
  { obj: 'The clock wants the time from the photo.',
    hints: ['Thirteen numbers, and it is waiting for a moment.', 'In the photo the clock reads 7:13.', 'Click the clock, set 7:13, then WIND THE CLOCK.'] },
  { obj: 'Take what the clock was guarding.',
    hints: ['Something clicked open inside the clock case.', 'A brass handle, below the pendulum.', 'Click the clock to take the Dial Handle.'] },
  { obj: 'Open the rotary-dial safe: hour · room · her age.',
    hints: ['The safe dial needs its handle first.', 'Hour from the photo, this room’s number, her age.', 'Click the safe, then dial 7, SET, 13, SET, 21, SET, OPEN.'] },
  { obj: 'Use the brass key on the door chain.',
    hints: ['The safe held a heavy brass key.', 'It fits the padlock on the chain.', 'Click the padlock & chain to unlock it.'] },
  { obj: 'The keypad wants four digits — a year.',
    hints: ['Someone wrote a year where only a mirror could keep it.', 'Lamplight + mirror = reversed writing. The calendar agrees.', 'Click the keypad and enter 1963.'] },
  { obj: 'Both door locks are open. Leave Room 13.',
    hints: ['Nothing holds the door now.', 'Turn the handle.', 'Click the door to escape.'] },
];
function currentStep() {
  const f = S.flags;
  if (!f.paintingMoved) return 0;
  if (!f.rustyKeyTaken) return 1;
  if (!f.drawerOpen) return 2;
  if (!f.lampLit) return 3;
  if (!f.noteTaken || !f.photoSeen) return 4;
  if (!f.clockSolved) return 5;
  if (!f.handleTaken) return 6;
  if (!f.safeOpen) return 7;
  if (!f.chainOff) return 8;
  if (!f.keypadDone) return 9;
  return 10;
}
function refreshObjective() { S.objective = STEPS[currentStep()].obj; S.hintLevel = 0; }


/* ---------- Sari's journal: 5 hidden pages, +25 score each ---------- */
const JOURNAL_PAGES = {
  calendar: ['JOURNAL PAGE 1/5', '“13 December 1963. Bimo says Room 13 is only a number. Then why does the clock in here have thirteen hours?” — Sari'],
  radio: ['JOURNAL PAGE 2/5', '“The radio plays the rain-song even unplugged: 5-3-4-1-2. Mother hummed it when the roof leaked. The bonang remembers.” — Sari'],
  teapot: ['JOURNAL PAGE 3/5', '“He brings tea at 7:13 every night and never knocks. I set the clock to that minute so the room itself would remember him.” — Sari'],
  bed: ['JOURNAL PAGE 4/5', '“Under the pillow I keep nothing. Under the bed, Bimo keeps his crowbar. If the door betrays me, the window will not.” — Sari'],
  rug: ['JOURNAL PAGE 5/5', '“If you are reading this, you found all five. The year is in the mirror, the hour in the photo, my age in the safe. Come out the front door — for me.” — Sari, 21'],
};
function findJournal(id) {
  if (!JOURNAL_PAGES[id] || (S.journal || []).includes(id)) return false;
  S.journal = S.journal || []; S.journal.push(id);
  AudioSys.pickup(); burst(S.lastClick.x, S.lastClick.y, '#9fe8ff', 26);
  showStory(JOURNAL_PAGES[id][0] + '  ·  +25', JOURNAL_PAGES[id][1]);
  say('A torn journal page (' + S.journal.length + '/5). Sari was here. She left her story in pieces.');
  return true;
}

function finishEnding(kind) {
  const base = kind === 'door' ? 1200 : 700;
  const bonus = (has('keris') ? 150 : 0) + (has('coin') ? 100 : 0) + (S.journal ? S.journal.length * 25 : 0);
  const timePen = Math.floor(S.elapsed / 2), hintPen = S.hintsUsed * 40;
  S.score = Math.max(100, base + bonus - timePen - hintPen);
  S.breakdown = { base, bonus, timePen, hintPen };
  S.rank = kind === 'window' ? 'Rain Runner'
    : S.score >= 1150 ? 'Master of Room 13' : S.score >= 900 ? 'Escape Artist' : 'Lucky Guest';
  S.ending = {
    kind,
    story: kind === 'door'
      ? 'The keypad sighs green, the chain lies in the dust, and the teak door of Room 13 swings open. Dawn is breaking over the losmen courtyard. Behind you, the thirteen-number clock stops — one minute before 13:00.'
      : 'The last bar bends with a scream of iron. You slip through the window into the rain, down the wet tiles, and away into the dark street. Room 13 keeps its secrets — and most of your score.',
  };
  S.mode = 'ending'; S.overlay = null;
  clearSave();   // escaped: next start is a fresh room
  AudioSys.sting(); if (kind === 'door') { AudioSys.creak(); burst(1120, 260, '#ffd76a', 34); }
  say(S.ending.story);
}

function doHotspotInner(id) {
  const f = S.flags;
  AudioSys.init();
  if (id.startsWith('pot')) {
    const n = Number(id.slice(3));
    AudioSys.gamelan(n - 1); S.gamelanAt = S.t;
    if (!f.gamelanDone) {
      const target = [5, 3, 4, 1, 2];
      S.gamelanSeq.push(n);
      if (S.gamelanSeq.some((v, i) => v !== target[i])) S.gamelanSeq = n === target[0] ? [n] : [];
      if (S.gamelanSeq.length === target.length) {
        f.gamelanDone = true; give('coin'); AudioSys.pickup(); burst(S.lastClick.x, S.lastClick.y, '#ffd76a', 26);
        say('Five, three, four, one, two — the rain song. Inside the last pot, something clinks: a 1963 coin. (+100)');
      } else say('Bonang pot ' + n + ' rings out, bronze and rain-warm. The note remembers a song…');
    } else say('The bonang hums softly. The rain song is sung.');
    return;
  }
  switch (id) {
    case 'painting':
      if (!f.paintingMoved) {
        f.paintingMoved = true; AudioSys.creak();
        say('The crooked painting slides aside with a scrape. Behind it: a dark niche — and a rusty key, hidden in plain sight all along.');
      } else say('A volcano over rice terraces, painted in 1963. It hangs straight now. Mostly.');
      break;
    case 'niche':
      if (!f.rustyKeyTaken) {
        f.rustyKeyTaken = true; give('rustyKey'); AudioSys.pickup();
        say('Taken: Rusty Key. Small, cold, and recently hidden. What does it open?');
      } else say('The niche is empty now, except for dust shaped like a key.');
      break;
    case 'drawer':
      if (f.drawerOpen) say('The drawer holds old receipts and a smell of cloves. Nothing more.');
      else if (has('rustyKey')) {
        f.drawerOpen = true; give('photo'); give('matchbox'); AudioSys.unlock(); AudioSys.creak();
        say('The rusty key turns. Inside the drawer: an old photo and a matchbox. The photo begs a closer look (click it twice in your inventory).');
      } else { AudioSys.click(); say('Locked. A small keyhole — a small key must exist somewhere in this room.'); }
      break;
    case 'lamp':
      if (f.lampLit) say('The kerosene lamp burns steady and gold. Shadows retreat to the corners.');
      else if (has('matchbox')) {
        f.lampLit = true; AudioSys.click(); setTimeout(() => AudioSys.tone(520, 0.3, 'sine', 0.05), 120);
        say('A match flares; the lamp catches. Warm light floods Room 13 — and writing appears in the mirror, backwards.');
      } else say('A kerosene lamp, full and ready. You need matches to light it.');
      break;
    case 'note':
      if (!f.lampLit) say('A scorched scrap of paper. Too dark to read.');
      else {
        f.noteTaken = true; give('note'); S.overlay = 'note'; AudioSys.pickup();
        S.pendingStory = ['THE RAIN SONG', 'Bimo hid his clues in music: five, three, four, one, two — the order the rain knocks on a losmen roof. The bonang still remembers.'];
        say('Taken: Burnt Note. “Bonang remembers the rain song…”');
      }
      break;
    case 'clock':
      if (f.clockSolved && !f.handleTaken) {
        f.handleTaken = true; give('handle'); AudioSys.pickup();
        say('Taken: Dial Handle — brass, heavy, made for a rotary safe dial.');
      } else if (f.clockSolved) say('The clock rests at 7:13, its compartment open and empty. It has done its work.');
      else { S.overlay = 'clock'; AudioSys.click(); }
      break;
    case 'safe':
      if (f.safeOpen) {
        let got = [];
        if (!has('brassKey')) { give('brassKey'); got.push('Brass Key'); }
        if (!has('keris')) { give('keris'); got.push('Keris Pusaka (+150)'); }
        if (got.length) { AudioSys.pickup(); burst(S.lastClick.x, S.lastClick.y, '#ffd76a', 30);
          say('From the safe you take: ' + got.join(' and ') + '.');
          if (got.some(g2 => g2.includes('Keris')))
            showStory('THE KERIS PUSAKA', "A wavy heirloom blade, older than the losmen itself. Sari's family treasure — Bimo locked it away the night she vanished. (+150)"); }
        else say('The safe stands open and empty. It kept its secrets well.');
      } else if (!f.handleAttached) {
        if (has('handle')) {
          f.handleAttached = true; S.overlay = 'safe'; S.dialSlots = []; S.dialMsg = '';
          AudioSys.unlock(); say('The brass handle clicks into the dial. Hour · room · her age.');
        } else { AudioSys.click(); say('A rotary-dial safe — but its dial handle is missing. Something in this room is keeping it.'); }
      } else { S.overlay = 'safe'; AudioSys.click(); }
      break;
    case 'padlock':
      if (has('brassKey')) {
        f.chainOff = true; S.anim.chainFall = 0; AudioSys.clunk(); S.shake = 0.5;
        burst(S.lastClick.x, S.lastClick.y, '#c9ced8', 24);
        say('The brass key turns with a deep clunk. The chain slithers to the floor. One lock remains: the keypad.');
      } else { AudioSys.click(); say('A heavy padlock and chain. The keyhole is brass-sized and stubborn.'); }
      break;
    case 'keypad':
      S.overlay = 'keypad'; AudioSys.click();
      if (f.keypadDone) say('The keypad glows green. This lock is beaten.');
      break;
    case 'door':
      if (f.keypadDone && f.chainOff) finishEnding('door');
      else {
        AudioSys.knock();
        const left = [];
        if (!f.chainOff) left.push('the padlock & chain');
        if (!f.keypadDone) left.push('the keypad');
        say('Locked fast by ' + left.join(' and ') + '. The number 13 watches from its brass plate.');
      }
      break;
    case 'mirror':
      S.overlay = 'mirror'; AudioSys.click();
      if (f.lampLit) { f.mirrorSeen = true; say('In the lamplight, reversed writing floats on the glass: “1963”, and below it, “S + B”.'); }
      else say('Your reflection, pale in the dark. Something is written on the glass — you need light.');
      break;
    case 'calendar':
      if (!findJournal('calendar')) say('A 1963 calendar, frozen in December. The 13th is circled in red, again and again, until the paper tore.');
      break;
    case 'kentongan':
      AudioSys.knock();
      S.anim.kentongan = 1;
      S.knocks = (S.knocks || 0) + 1;
      if (S.knocks === 3) { setTimeout(() => AudioSys.knock(true), 700); say('You knock the kentongan three times. From somewhere down the corridor… something knocks back. Once.'); }
      else say('The kentongan drum booms softly. In the old days it warned the village. Tonight it warns only you.');
      break;
    case 'window':
      if (f.barsPried >= 2) { finishEnding('window'); }
      else if (has('crowbar')) {
        f.barsPried++; AudioSys.creak(); AudioSys.noiseBurst(0.3, 500, 0.16); S.shake = 0.4;
        say(f.barsPried === 1
          ? 'The crowbar bites; one iron bar bends with a groan. Once more should do it — but the door is the better escape.'
          : 'The bars give way. Rain and night air rush in. Click the window again to climb out — or finish the door for the best ending.');
      } else { AudioSys.click(); say('Rain, rooftops, a volcano in the dark — and four iron bars between you and freedom. You need a prying tool.'); }
      break;
    case 'underbed':
      if (!f.crowbarTaken) {
        f.crowbarTaken = true; give('crowbar'); AudioSys.pickup();
        say('Taken: Crowbar, from the dust under the bed. Window bars fear this thing.');
      } else say('Dust, a lost sandal, and darkness. Nothing else under the bed.');
      break;
    case 'bed': if (!findJournal('bed')) say('A teak bed with a batik blanket. Someone slept here in 1963 and never really left. The pillow hides only dust.'); break;
    case 'teapot': if (!findJournal('teapot')) say(f.lampLit ? 'The enamel teapot is still warm. Someone made tea here recently. Someone… or something.' : 'A cold enamel teapot and one cup.'); break;
    case 'radio':
      AudioSys.noiseBurst(0.7, 1800, 0.05);
      if (!findJournal('radio')) say('Static, then — faintly — a gamelan broadcast from 1963, playing five notes over and over. It fades.');
      break;
    case 'chair': say('A chair with a batik cloth draped over it, as if its owner stepped out for one minute, sixty years ago.'); break;
    case 'rug': if (!findJournal('rug')) say('A woven rug, red as a warning. Nothing under it but floorboards and old rain stains.'); break;
  }
  S.selected = null;
  refreshObjective();
}

function doHotspot(id) { doHotspotInner(id); saveGame(); }

function examineItem(item) {
  if (item === 'photo') {
    if (!S.flags.photoSeen) S.pendingStory = ['SARI & BIMO, 1963',
      'They posed under this very clock. She is laughing; he is already looking at the door. On the back, his handwriting: “She was 21. I was late.”'];
    S.flags.photoSeen = true; S.overlay = 'photo';
  }
  else if (item === 'note') S.overlay = 'note';
  else say(ITEMS[item].name + ' — ' + ITEMS[item].desc);
  refreshObjective();
  saveGame();
}

function startGame() {
  const keepMuted = AudioSys.muted;
  S = freshState(); S.mode = 'play'; S.tutorial = 14; AudioSys.muted = keepMuted;
  CAM.yaw = 0.10; CAM.pitch = -0.03;
  say(S.narration); refreshObjective();
}

function doButtonInner(id) {
  AudioSys.init();
  if (id === 'confirm:no') { confirmAction = null; AudioSys.click(); return; }
  if (id === 'confirm:yes') {
    const act = confirmAction; confirmAction = null;
    clearSave(); startGame(); AudioSys.knock(); return;
  }
  if (confirmAction) return;   // modal: ignore everything else
  if (id === 'start') { startGame(); AudioSys.knock(); return; }
  if (id === 'continue') {
    const data = saveCache || loadSave();
    if (data) { restoreSave(data); AudioSys.knock(); }
    return;
  }
  if (id === 'newgame') { confirmAction = 'newgame'; AudioSys.click(); return; }
  if (id === 'help') { S.overlay = 'help'; return; }
  if (id === 'casefile') { S.overlay = S.overlay === 'casefile' ? null : 'casefile'; AudioSys.click(); return; }
  if (id === 'close') { S.overlay = null; AudioSys.click();
    if (S.pendingStory) { showStory(S.pendingStory[0], S.pendingStory[1]); S.pendingStory = null; }
    return; }
  if (id === 'story:ok') { S.story = null; AudioSys.click(); return; }
  if (id === 'again') { const m = AudioSys.muted; S = freshState(); AudioSys.muted = m; return; }
  if (id === 'sound') { AudioSys.toggleMute(); return; }
  if (id === 'lang') { LANG = LANG === 'id' ? 'en' : 'id'; document.documentElement.lang = LANG; AudioSys.click(); return; }
  if (S.mode !== 'play') return;
  if (id === 'restart') { confirmAction = 'restart'; AudioSys.click(); return; }
  if (id === 'hint') {
    const step = currentStep();
    S.hintLevel = Math.min(3, S.hintLevel + 1); S.hintsUsed++;
    say('Hint ' + S.hintLevel + '/3 — ' + STEPS[step].hints[S.hintLevel - 1]);
    AudioSys.click(); return;
  }
  if (id.startsWith('item:')) {
    const item = id.slice(5), now = performance.now();
    if (S.lastItem === item && now - (S.lastItemAt || 0) < 450) { examineItem(item); S.selected = null; }
    else { S.selected = S.selected === item ? null : item; if (S.selected) say(ITEMS[item].name + ' selected. Click a hotspot to use it, or click it again to examine.'); }
    S.lastItem = item; S.lastItemAt = now; AudioSys.click(); return;
  }
  if (id.startsWith('key:')) {
    const k = id.slice(4);
    if (S.flags.keypadDone) return;
    if (k === 'C') { S.keypadEntry = ''; AudioSys.beep(false); }
    else if (k === 'DEL') { S.keypadEntry = S.keypadEntry.slice(0, -1); AudioSys.click(); }
    else if (k === 'ENTER') {
      if (S.keypadEntry === '1963') {
        S.flags.keypadDone = true; AudioSys.beep(true); AudioSys.unlock();
        burst(640, 240, '#51e07a', 30);
        say('1-9-6-3. The keypad sighs green. ' + (S.flags.chainOff ? 'The door is free — open it!' : 'Now only the padlock & chain hold the door.'));
        S.overlay = null;
      } else {
        S.keypadShake = 1; S.keypadEntry = ''; AudioSys.beep(false);
        say('Wrong code. The keypad blinks red. A year, written backwards…');
      }
      refreshObjective();
    } else if (S.keypadEntry.length < 4) { S.keypadEntry += k; AudioSys.beep(true); }
    return;
  }
  if (id.startsWith('dial:')) {
    const a = id.slice(5);
    if (a === '-1' || a === '1') { S.dial = (S.dial + Number(a) + 40) % 40; AudioSys.ratchet(); }
    else if (a === 'set') {
      if (S.dialSlots.length < 3) { S.dialSlots.push(S.dial); S.dialMsg = 'Set: ' + S.dialSlots.join(' · '); AudioSys.beep(true); }
    } else if (a === 'open') {
      if (S.dialSlots.join('-') === '7-13-21') {
        S.flags.safeOpen = true; S.overlay = null; AudioSys.clunk(); AudioSys.chime(); S.shake = 0.35;
        burst(S.lastClick.x, S.lastClick.y, '#ffd76a', 28);
        say('7 · 13 · 21 — hour, room, her age. The safe door swings open on a brass key and a wavy keris. Click the safe to take them.');
      } else {
        S.dialSlots = []; S.dialMsg = 'Wrong combination. The dial resets.'; AudioSys.beep(false);
        say('The safe refuses. Hour · room · her age — check the photo again.');
      }
      refreshObjective();
    }
    return;
  }
  if (id.startsWith('clock:')) {
    const a = id.slice(6);
    if (a === 'h-1') S.clockH = S.clockH <= 1 ? 13 : S.clockH - 1;
    else if (a === 'h1') S.clockH = S.clockH >= 13 ? 1 : S.clockH + 1;
    else if (a === 'm-5') S.clockM = (S.clockM + 55) % 60;
    else if (a === 'm-1') S.clockM = (S.clockM + 59) % 60;
    else if (a === 'm1') S.clockM = (S.clockM + 1) % 60;
    else if (a === 'wind') {
      if (S.clockH === 7 && S.clockM === 13) {
        S.flags.clockSolved = true; S.overlay = null; S.anim.clockSpin = 1;
        AudioSys.chime(); AudioSys.unlock();
        showStory('7:13', 'Thirteen chimes, one for every number. The clock kept the dial handle for sixty years, waiting for the exact minute it remembers.');
        say('7:13. The clock chimes thirteen soft notes — and a compartment clicks open below the pendulum. Something brass glints inside.');
      } else { AudioSys.knock(); say('The clock ticks, unimpressed. ' + S.clockH + ':' + String(S.clockM).padStart(2, '0') + ' is not the moment it remembers.'); }
      refreshObjective(); return;
    }
    AudioSys.click(); return;
  }
}

function doButton(id) {
  doButtonInner(id);
  if (id === 'lang' || id === 'sound') patchSaveSettings();
  saveGame();
}

/* ================= INPUT ================= */
function toLogical(e) {
  const rect = canvas.getBoundingClientRect();
  const px = (e.clientX - rect.left) * (canvas.width / rect.width);
  const py = (e.clientY - rect.top) * (canvas.height / rect.height);
  if (view.rot) return { x: (py - view.oy) / view.s, y: H - (px - view.ox) / view.s };
  return { x: (px - view.ox) / view.s, y: (py - view.oy) / view.s };
}
function hitButton(p) {
  for (let i = (S.buttons || []).length - 1; i >= 0; i--) {
    const b = S.buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) return b.id;
  }
  return null;
}
function hitHotspot(p) {
  if (S.mode !== 'play' || S.overlay || S.story) return null;
  return pick3D(p.x, p.y);
}
let drag = null;
canvas.addEventListener('pointermove', e => {
  const p = toLogical(e);
  if (drag) {
    const dx = e.clientX - drag.cx, dy = e.clientY - drag.cy;
    if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 9) drag.moved = true;
    if (drag.moved && !S.overlay && !S.story) {
      CAM.yaw = Math.max(-0.92, Math.min(0.92, CAM.yaw - dx * 0.0036)); // grab-the-world: drag right, scene follows
      if (S.tutorial > 2.5) S.tutorial = 2.5;
      CAM.pitch = Math.max(-0.42, Math.min(0.34, CAM.pitch - dy * 0.0032));
      S.hover = null;
    }
    drag.cx = e.clientX; drag.cy = e.clientY;
    return;
  }
  S.hoverBtn = hitButton(p);
  S.hover = hitHotspot(p);
});
canvas.addEventListener('pointerdown', e => {
  const p = toLogical(e);
  S.lastClick = p;
  drag = { sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY, moved: false, p };
});
canvas.addEventListener('pointerup', e => {
  if (!drag) return;
  const wasDrag = drag.moved;
  const p = toLogical(e);
  S.lastClick = p;
  drag = null;
  if (wasDrag) return; // it was a look-around drag, not a tap
  const btn = hitButton(p);
  if (btn) { doButton(btn); return; }
  const h = hitHotspot(p);
  if (h) {
    S.ripples.push({ x: p.x, y: p.y, t: 0 });
    doHotspot(h.id);
  }
});
canvas.addEventListener('pointercancel', () => { drag = null; });
addEventListener('keydown', e => {
  if (S.story && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) { doButton('story:ok'); return; }
  if (e.key === 'Escape') { S.overlay = null; return; }
  if (S.mode === 'play' && !S.overlay) {
    if (e.key === 'ArrowLeft') { CAM.yaw = Math.max(-0.92, CAM.yaw - 0.09); return; }
    if (e.key === 'ArrowRight') { CAM.yaw = Math.min(0.92, CAM.yaw + 0.09); return; }
    if (e.key === 'ArrowUp') { CAM.pitch = Math.min(0.34, CAM.pitch + 0.06); return; }
    if (e.key === 'ArrowDown') { CAM.pitch = Math.max(-0.42, CAM.pitch - 0.06); return; }
  }
  if (confirmAction && e.key === 'Escape') { doButton('confirm:no'); return; }
  if (S.mode === 'title' && (e.key === 'Enter' || e.key === ' ')) { doButton(saveCache ? 'continue' : 'start'); return; }
  if (S.mode !== 'play') return;
  if (e.key === 'h' || e.key === 'H') doButton('hint');
  else if (e.key === 'c' || e.key === 'C') doButton('casefile');
  else if (e.key === 'm' || e.key === 'M') doButton('sound');
  else if (S.overlay === 'keypad') {
    if (/^[0-9]$/.test(e.key)) doButton('key:' + e.key);
    else if (e.key === 'Backspace') doButton('key:DEL');
    else if (e.key === 'Enter') doButton('key:ENTER');
  } else if (S.overlay === 'safe') {
    if (e.key === 'ArrowLeft') doButton('dial:-1');
    else if (e.key === 'ArrowRight') doButton('dial:1');
    else if (e.key === 'Enter') doButton(S.dialSlots.length === 3 ? 'dial:open' : 'dial:set');
  } else if (S.overlay === 'clock') {
    if (e.key === 'ArrowLeft') doButton('clock:m-1');
    else if (e.key === 'ArrowRight') doButton('clock:m1');
    else if (e.key === 'ArrowUp') doButton('clock:h1');
    else if (e.key === 'ArrowDown') doButton('clock:h-1');
    else if (e.key === 'Enter') doButton('clock:wind');
  }
});

/* ================= RENDER LOOP ================= */
function drawHoverGlow() {
  const targets = [];
  if (S.hover && S.mode === 'play' && !S.overlay && !S.story) targets.push(S.hover);
  // guide pulse: first target of a fresh run, and wherever a level-2+ hint points
  if (S.mode === 'play' && !S.overlay && !S.story && !S.hover) {
    const step = currentStep();
    if (step === 0 || S.hintLevel >= 2) {
      const gid = ['painting','niche','drawer','lamp','note','clock','clock','safe','padlock','keypad','door'][step];
      const gp = pickList.find(x => x.id === gid);
      if (gp) { const c = project3D(gp.c); if (c) targets.push({ id: gid, label: gp.label, x: c.x, y: c.y }); }
    }
  }
  if (S.shotGlow && S.shotGlow.length) {
    for (const id of S.shotGlow) {
      const p = pickList.find(x => x.id === id);
      if (p) { const c = project3D(p.c); if (c) targets.push({ id, label: p.label, x: c.x, y: c.y }); }
    }
  }
  for (const h of targets) {
    ctx.save();
    const pulse = 0.75 + 0.25 * Math.sin(S.t * 5);
    ctx.strokeStyle = 'rgba(255,215,106,' + (0.95 * pulse) + ')'; ctx.lineWidth = 2.8;
    ctx.shadowColor = 'rgba(255,190,80,0.9)'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(h.x, h.y, 17 + Math.sin(S.t * 5) * 2.4, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(255,215,106,0.95)';
    ctx.beginPath(); ctx.arc(h.x, h.y, 3.6, 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.font = 'bold 14.5px Georgia, serif';
    const label = tr(h.label);
    const tw = ctx.measureText(label).width + 24;
    const lx = Math.max(8, Math.min(W - tw - 8, h.x - tw / 2));
    const ly = h.y > 64 ? h.y - 52 : h.y + 26;
    ctx.fillStyle = 'rgba(20,12,4,0.9)'; rr(lx, ly, tw, 28, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(216,178,94,0.9)'; ctx.lineWidth = 1.5; rr(lx, ly, tw, 28, 14); ctx.stroke();
    text(h.label, lx + tw / 2, ly + 15, 14.5, '#ffe9b8', 'center', undefined, 'bold');
    ctx.restore();
  }
  // tap ripples
  for (const r of S.ripples) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,215,106,' + Math.max(0, 0.8 - r.t * 1.6) + ')';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(r.x, r.y, 8 + r.t * 90, 0, 7); ctx.stroke();
    ctx.restore();
  }
}

function drawFx() {
  for (const pt of S.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - pt.t / pt.life);
    ctx.fillStyle = pt.color;
    ctx.shadowColor = pt.color; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, 7); ctx.fill();
    ctx.restore();
  }
  for (const fl of S.flyers) {
    const e = fl.t * fl.t * (3 - 2 * fl.t);
    const x = fl.x0 + (fl.x1 - fl.x0) * e;
    const y = fl.y0 + (fl.y1 - fl.y0) * e - Math.sin(e * Math.PI) * 90;
    ctx.save();
    ctx.shadowColor = 'rgba(255,215,106,0.95)'; ctx.shadowBlur = 16;
    drawItemIcon(fl.item, x, y, 1.25 - e * 0.25);
    ctx.restore();
  }
}

function drawConfirm() {
  if (!confirmAction) return;
  ctx.fillStyle = 'rgba(5,3,1,0.62)'; ctx.fillRect(0, 0, W, 520);
  panel(440, 190, 400, 196, 'Start over?');
  wrapText('Your saved progress in Room 13 will be erased.', 640 - 150, 246, 300, 23, 16.5, '#f0e2c4');
  drawButton(480, 312, 150, 46, 'confirm:yes', 'YES, ERASE', '#7a2a2a', 16);
  drawButton(650, 312, 150, 46, 'confirm:no', 'CANCEL', '#3a2c1c', 16);
}

function drawSaveFlash() {
  if (S.mode !== 'play' || performance.now() > saveFlashUntil) return;
  const a = Math.min(1, (saveFlashUntil - performance.now()) / 400);
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(20,12,4,0.85)'; rr(1132, 58, 132, 38, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(81,224,122,0.8)'; ctx.lineWidth = 1.6; rr(1132, 58, 132, 38, 10); ctx.stroke();
  text('Saved ✓', 1198, 78, 15, '#a8e6b8', 'center', undefined, 'bold');
  ctx.restore();
}

function drawStory() {
  if (!S.story) return;
  ctx.fillStyle = 'rgba(5,3,1,0.55)'; ctx.fillRect(0, 0, W, 520);
  panel(400, 150, 480, 250, S.story.title);
  wrapText(S.story.body, 448, 216, 384, 25, 17.5, '#f0e2c4');
  drawButton(545, 336, 190, 46, 'story:ok', 'CONTINUE', '#7a4a16', 17);
}

let lastTs = 0;
function frame(ts) {
  const rawDt = (ts - lastTs) / 1000 || 0.016;
  const dt = Math.min(0.05, rawDt); lastTs = ts;
  if (!S.freeze) {
    S.t += dt;
    if (S.mode === 'play') {
      S.elapsed += dt;
      if (ts - lastAutoSaveAt > 5000) { lastAutoSaveAt = ts; saveGame(false); }
    }
    if (S.keypadShake > 0) S.keypadShake = Math.max(0, S.keypadShake - dt * 2.2);
    if (S.tutorial > 0) S.tutorial = Math.max(0, S.tutorial - dt);
    const f2 = S.flags, an = S.anim, k = Math.min(1, Math.min(rawDt, 0.12) * 3.4);
    an.paint += ((f2.paintingMoved ? 1 : 0) - an.paint) * k;
    an.drawer += ((f2.drawerOpen ? 1 : 0) - an.drawer) * k;
    an.bars += ((f2.barsPried > 0 ? 1 : 0) - an.bars) * k;
    if (f2.chainOff && an.chainFall < 1) an.chainFall = Math.min(1, an.chainFall + dt * 1.5);
    if (S.mode === 'ending' && S.ending && S.ending.kind === 'door')
      an.doorOpen = Math.min(1, an.doorOpen + dt * 0.55);
    let dd = S.dial - an.dialDisp;
    if (dd > 20) dd -= 40; if (dd < -20) dd += 40;
    an.dialDisp = (an.dialDisp + dd * Math.min(1, dt * 9) + 40) % 40;
    if (an.clockSpin > 0) an.clockSpin = Math.max(0, an.clockSpin - dt * 0.55);
    if (an.kentongan > 0) an.kentongan = Math.max(0, an.kentongan - dt * 1.6);
    AudioSys.tick(S.mode, (f2.safeOpen ? 1 : 0) + (f2.chainOff ? 1 : 0) + (f2.keypadDone ? 1 : 0));
    // lightning + thunder
    if (S.t > S.nextBolt) {
      S.flash = 1; S.nextBolt = S.t + 6 + Math.random() * 9;
      if (AudioSys.ctx && S.mode === 'play') { AudioSys.thunder(); S.shake = Math.max(S.shake, 0.28); }
      setTimeout(() => { if (!S.freeze) S.flash = Math.max(S.flash, 0.55); }, 130);
    }
    S.flash = Math.max(0, S.flash - dt * 3.2);
    S.shake = Math.max(0, S.shake - dt * 1.8);
    S.particles = S.particles.filter(pt => (pt.t += dt) < pt.life);
    for (const pt of S.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt; }
    S.flyers = S.flyers.filter(fl => (fl.t += dt * 1.7) < 1);
    S.ripples = S.ripples.filter(r => (r.t += dt) < 0.55);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#120b06'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const shx = S.shake ? (Math.random() - 0.5) * 9 * S.shake : 0;
  const shy = S.shake ? (Math.random() - 0.5) * 7 * S.shake : 0;
  if (view.rot) ctx.setTransform(0, view.s, -view.s, 0, view.ox + view.s * H + shx, view.oy + shy);
  else ctx.setTransform(view.s, 0, 0, view.s, view.ox + shx, view.oy + shy);
  S.buttons = [];
  drawRoom();
  drawHoverGlow();
  if (S.mode === 'play' && S.tutorial > 0 && !S.overlay && !S.story) {
    const a = Math.min(1, S.tutorial / 1.2);
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(16,9,3,0.82)'; rr(290, 14, 700, 46, 23); ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,106,0.85)'; ctx.lineWidth = 1.8; rr(290, 14, 700, 46, 23); ctx.stroke();
    text('◀  DRAG to look around  ▶    ·    TAP objects to interact', 640, 38, 18, '#ffe9b8', 'center', undefined, 'bold');
    ctx.restore();
  }
  drawNarration();
  drawInventory();
  if (S.mode === 'title') drawTitle();
  if (S.overlay === 'keypad') drawKeypadOverlay();
  else if (S.overlay === 'safe') drawSafeOverlay();
  else if (S.overlay === 'clock') drawClockOverlay();
  else if (S.overlay === 'mirror') drawMirrorOverlay();
  else if (S.overlay === 'photo') drawPhotoOverlay();
  else if (S.overlay === 'note') drawNoteOverlay();
  else if (S.overlay === 'help') drawHelpOverlay();
  else if (S.overlay === 'casefile') drawCaseFileOverlay();
  if (S.mode === 'ending') drawEnding();
  drawStory();
  drawConfirm();
  drawFx();
  drawSaveFlash();
  drawButton(16, 12, 96, 38, 'lang', LANG === 'id' ? 'ID | EN' : 'EN | ID', 'rgba(58,44,28,0.92)', 15);
  if (S.mode === 'play') drawButton(1104, 12, 160, 38, 'casefile', 'CASE FILE', 'rgba(58,44,28,0.92)', 15);
  if (view.rot) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = 'bold ' + Math.round(15 * view.dpr) + 'px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,233,184,0.9)';
    ctx.fillText(LANG === 'id' ? '⟳ Putar HP biar layar penuh' : '⟳ Rotate phone for full screen',
      canvas.width / 2, canvas.height - 22 * view.dpr);
  }
  requestAnimationFrame(frame);
}

/* ================= SCREENSHOT STAGING + AUTOTEST ================= */
function stageShot(name) {
  const f = S.flags;
  S.freeze = true; S.t = 2.35; S.flash = 0; S.story = null; S.pendingStory = null;
  const midGame = () => {
    S.mode = 'play';
    f.paintingMoved = f.rustyKeyTaken = f.drawerOpen = f.lampLit = true;
    S.inventory = ['rustyKey', 'photo', 'matchbox'];
  };
  if (name === 'cover') {
    S.mode = 'title'; f.lampLit = true;
    CAM.yaw = 0.0; CAM.pitch = -0.06;
    S.inventory = [];
    S.narration = 'Rain hammers the roof of the old losmen. The door of Room 13 is locked — keypad, chain and padlock. The wall clock has thirteen numbers.';
    S.objective = 'Search the room. Something is hiding in plain sight.';
  } else if (name === 'room') {
    midGame();
    CAM.yaw = -0.06; CAM.pitch = -0.08;
    f.noteTaken = f.crowbarTaken = true; f.photoSeen = true;
    S.inventory = ['rustyKey', 'photo', 'matchbox', 'note', 'crowbar'];
    S.elapsed = 187;
    S.narration = 'Lamplight floods Room 13. Writing floats backwards in the mirror, the safe has no handle, and the clock is waiting for 7:13.';
    S.objective = 'The clock wants the time from the photo.';
    S.shotGlow = ['clock', 'mirror']; S.journal = ['calendar', 'radio'];
    S.overlay = 'casefile';
  } else if (name === 'keypad') {
    midGame();
    CAM.yaw = 0.24; CAM.pitch = -0.04;
    f.noteTaken = f.photoSeen = f.clockSolved = f.handleTaken = f.handleAttached = true;
    f.safeOpen = true; f.chainOff = true; f.mirrorSeen = true;
    S.inventory = ['rustyKey', 'photo', 'matchbox', 'note', 'brassKey', 'keris'];
    S.elapsed = 342; S.overlay = 'keypad'; S.keypadEntry = '19';
    S.narration = 'Chain off, safe open, keris in hand. One lock remains: four digits, a year written backwards.';
    S.objective = 'The keypad wants four digits — a year.';
  } else if (name === 'safe') {
    midGame();
    CAM.yaw = 0.16; CAM.pitch = -0.10;
    f.noteTaken = f.photoSeen = f.clockSolved = f.handleTaken = f.handleAttached = true;
    f.mirrorSeen = true;
    S.inventory = ['rustyKey', 'photo', 'matchbox', 'note'];
    S.elapsed = 264; S.overlay = 'safe'; S.dial = 13; S.dialSlots = [7, 13];
    S.dialMsg = 'Set: 7 · 13';
    S.narration = 'Hour · room · her age. The mirror still shows the year, backwards, in lamplight.';
    S.objective = 'Open the rotary-dial safe: hour · room · her age.';
  }
  S.anim.paint = f.paintingMoved ? 1 : 0;
  S.anim.drawer = f.drawerOpen ? 1 : 0;
  S.anim.chainFall = 1; S.anim.doorOpen = 0;
  S.anim.dialDisp = S.dial;
}

function autotest() {
  const log = [];
  const check = (name, cond) => log.push((cond ? 'PASS' : 'FAIL') + ' ' + name);
  startGame();
  doHotspot('painting'); check('painting moved', S.flags.paintingMoved);
  doHotspot('niche'); check('rusty key', has('rustyKey'));
  doHotspot('drawer'); check('drawer photo+matchbox', has('photo') && has('matchbox'));
  doHotspot('lamp'); check('lamp lit', S.flags.lampLit);
  doHotspot('note'); check('note taken', has('note')); S.overlay = null;
  examineItem('photo'); check('photo seen', S.flags.photoSeen); S.overlay = null;
  doHotspot('mirror'); check('mirror seen', S.flags.mirrorSeen); S.overlay = null;
  doHotspot('pot5'); doHotspot('pot3'); doHotspot('pot4'); doHotspot('pot1'); doHotspot('pot2');
  check('gamelan coin', has('coin'));
  doHotspot('clock'); check('clock overlay', S.overlay === 'clock');
  S.clockH = 7; S.clockM = 13; doButton('clock:wind'); check('clock solved', S.flags.clockSolved);
  doHotspot('clock'); check('handle taken', has('handle'));
  doHotspot('safe'); check('safe overlay+handle', S.overlay === 'safe' && S.flags.handleAttached);
  S.dial = 7; doButton('dial:set'); S.dial = 13; doButton('dial:set'); S.dial = 21; doButton('dial:set');
  doButton('dial:open'); check('safe open', S.flags.safeOpen);
  doHotspot('safe'); check('brass key+keris', has('brassKey') && has('keris'));
  doHotspot('padlock'); check('chain off', S.flags.chainOff);
  doHotspot('keypad'); '1963'.split('').forEach(d => doButton('key:' + d)); doButton('key:ENTER');
  check('keypad done', S.flags.keypadDone);
  doHotspot('door'); check('door ending', S.mode === 'ending' && S.ending.kind === 'door');
  check('journal pages', (() => { const before = (S.journal||[]).length; doHotspot('calendar'); doHotspot('rug'); return S.journal.length === before + 2; })());
  log.push('score=' + S.score);
  // window ending path
  startGame();
  doHotspot('underbed'); check('crowbar', has('crowbar'));
  doHotspot('window'); doHotspot('window'); check('bars pried', S.flags.barsPried === 2);
  doHotspot('window'); check('window ending', S.mode === 'ending' && S.ending.kind === 'window');
  if (LANG === 'id') check('indonesian ui', tr('Rusty Key') === 'Kunci Berkarat' && tr('HINT  (H)') === 'PETUNJUK (H)');
  const result = 'AUTOTEST ' + (log.some(l => l.startsWith('FAIL')) ? 'FAIL' : 'PASS') + ' | ' + log.join(' | ');
  statusEl.textContent = result; document.title = result;
  S = freshState(); // leave a clean title screen behind
}

window.__kamar13Audio = AudioSys;   // test hook: ambience + kentongan state
const params = new URLSearchParams(location.search);
loadSave();
if (saveCache && !params.get('lang')) {
  if (saveCache.lang === 'id' || saveCache.lang === 'en') LANG = saveCache.lang;
  if (typeof saveCache.muted === 'boolean') AudioSys.muted = saveCache.muted;
}
document.documentElement.lang = LANG;
if (params.get('shot')) stageShot(params.get('shot'));
if (params.get('autotest')) autotest();
requestAnimationFrame(frame);
