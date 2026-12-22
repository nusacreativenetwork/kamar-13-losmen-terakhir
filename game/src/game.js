'use strict';
/* KAMAR 13 — Losmen Terakhir (The Last Guesthouse)
   Point-and-click escape room in ONE frame: a single old Indonesian losmen room.
   Three locks (keypad, padlock+chain, rotary-dial safe), a clue hidden in plain
   sight, a 13-number clock, a mirror with reversed writing, an always-visible
   inventory, 10 chained puzzles, 3-level hints, timer, two endings.
   Everything drawn in Canvas 2D; all sound generated with WebAudio. No assets. */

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
 "10 PUZZLES": "10 TEKA-TEKI",
 "KEYPAD + DIAL SAFE": "KEYPAD + BRANKAS DIAL",
 "2 ENDINGS": "2 AKHIRAN",
 "1 ROOM": "1 KAMAR",
 "▶  START ESCAPE": "▶  MULAI KABUR",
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
 "7:13. The clock chimes thirteen soft notes — and a compartment clicks open below the pendulum. Something brass glints inside.": "7:13. Jam berdentang tiga belas nada lembut — dan kompartemen terbuka di bawah pendulum. Ada benda kuningan berkilau di dalam."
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
    ending: null, score: 0,
    hover: null, shotGlow: [], freeze: false,
  };
}
let S = freshState();

function has(item) { return S.inventory.includes(item); }
function give(item) { if (!has(item)) S.inventory.push(item); }
function say(text) { S.narration = text; statusEl.textContent = tr(text); }
function setObjective(text) { S.objective = text; }

/* ---------- audio: all generated, no assets ---------- */
const AudioSys = {
  ctx: null, muted: false, rainGain: null,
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
      this.rainGain = this.ctx.createGain(); this.rainGain.gain.value = this.muted ? 0 : 0.055;
      src.connect(filt).connect(this.rainGain).connect(this.ctx.destination);
      src.start();
    } catch (e) { /* audio is optional */ }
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
  knock() { this.tone(190, 0.16, 'sine', 0.30, 90); this.noiseBurst(0.06, 700, 0.16); },        // kentongan
  gamelan(i) { const base = [523, 587, 659, 784, 880][i] || 523;                               // bonang pot
    [1, 2.76, 5.4].forEach((m, k) => this.tone(base * m, 1.4 - k * 0.35, 'sine', 0.14 / (k + 1))); },
  chime() { [660, 880, 1320].forEach((f, i) => setTimeout(() => this.tone(f, 1.2, 'sine', 0.10), i * 160)); },
  creak() { this.tone(120, 0.5, 'sawtooth', 0.035, 70); },
  unlock() { this.noiseBurst(0.08, 1600, 0.18); setTimeout(() => this.tone(880, 0.25, 'sine', 0.10), 90); },
  thunder() { this.noiseBurst(1.6, 110, 0.20); },
  pickup() { this.tone(740, 0.10, 'triangle', 0.10, 990); },
  toggleMute() {
    this.muted = !this.muted;
    if (this.rainGain) this.rainGain.gain.value = this.muted ? 0 : 0.055;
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

/* ================= SCENE DRAWING ================= */
function drawRoom() {
  const f = S.flags;
  // ---- wall ----
  ctx.fillStyle = grad(0, 0, 0, 400, [[0, '#6b4a2f'], [0.55, '#7d5836'], [1, '#5d3f27']]);
  ctx.fillRect(0, 0, W, 400);
  // faded wallpaper diamonds
  ctx.save(); ctx.strokeStyle = 'rgba(255,220,170,0.055)'; ctx.lineWidth = 1;
  for (let x = -40; x < W + 40; x += 56) for (let y = 0; y < 340; y += 56) {
    ctx.beginPath(); ctx.moveTo(x, y + 28); ctx.lineTo(x + 28, y); ctx.lineTo(x + 56, y + 28); ctx.lineTo(x + 28, y + 56); ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
  // stains + cracks
  resetSeed(77);
  ctx.save();
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W, y = rnd() * 330, r = 18 + rnd() * 60;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(40,24,10,' + (0.05 + rnd() * 0.10) + ')'); g.addColorStop(1, 'rgba(40,24,10,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(30,18,8,0.35)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); let cx = 330, cy = 0; ctx.moveTo(cx, cy);
  while (cy < 190) { cy += 22 + rnd() * 20; cx += (rnd() - 0.5) * 26; ctx.lineTo(cx, cy); } ctx.stroke();
  ctx.restore();
  // ceiling beam + hanging bulb (dead)
  ctx.fillStyle = '#3d2817'; ctx.fillRect(0, 0, W, 26);
  ctx.fillStyle = 'rgba(255,200,140,0.10)'; ctx.fillRect(0, 26, W, 3);
  const sway = Math.sin(S.t * 0.7) * 4;
  ctx.strokeStyle = '#241708'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(648, 26); ctx.lineTo(648 + sway, 74); ctx.stroke();
  ctx.fillStyle = '#2c2c30'; ctx.fillRect(642 + sway, 72, 12, 10);
  ctx.fillStyle = f.lampLit ? 'rgba(200,190,170,0.85)' : 'rgba(150,160,180,0.55)';
  ctx.beginPath(); ctx.arc(648 + sway, 92, 11, 0, 7); ctx.fill();
  // wainscot
  ctx.fillStyle = grad(0, 330, 0, 70, [[0, '#4a3018'], [1, '#38240f']]); ctx.fillRect(0, 330, W, 70);
  ctx.fillStyle = '#5d3f20'; ctx.fillRect(0, 328, W, 5);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let x = 30; x < W; x += 118) { ctx.strokeRect(x, 342, 92, 48); }
  // ---- floor ----
  ctx.fillStyle = grad(0, 400, 0, 120, [[0, '#54371d'], [1, '#2e1c0d']]); ctx.fillRect(0, 400, W, 120);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2;
  [414, 432, 454, 480, 508].forEach(y => { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); });
  ctx.strokeStyle = 'rgba(255,210,150,0.06)'; ctx.lineWidth = 1;
  resetSeed(31);
  for (let i = 0; i < 90; i++) { const y = 404 + rnd() * 112, x = rnd() * W, l = 40 + rnd() * 130;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y); ctx.stroke(); }
  // rug
  drawRug(516, 468, 372, 50);

  drawWindow();
  drawCalendar();
  drawPainting();
  drawClock();
  drawMirror();
  drawKentongan();
  drawDoor();
  drawBed();
  drawDesk();
  drawSafe();
  drawGamelan();
  drawChair();

  // ---- lighting ----
  if (f.lampLit) {
    const flick = 0.92 + Math.sin(S.t * 11) * 0.03 + Math.sin(S.t * 23.7) * 0.025;
    const g = ctx.createRadialGradient(556, 318, 10, 556, 318, 620 * flick);
    g.addColorStop(0, 'rgba(255,190,90,0.34)'); g.addColorStop(0.4, 'rgba(255,160,60,0.15)'); g.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
    const g2 = ctx.createRadialGradient(556, 318, 2, 556, 318, 90);
    g2.addColorStop(0, 'rgba(255,230,170,0.55)'); g2.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(556, 318, 90, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(8,14,38,0.40)'; ctx.fillRect(0, 0, W, 520);
    // moon shaft from window
    const g = ctx.createLinearGradient(120, 80, 520, 520);
    g.addColorStop(0, 'rgba(160,190,255,0.20)'); g.addColorStop(1, 'rgba(160,190,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(70, 70); ctx.lineTo(280, 70); ctx.lineTo(560, 520); ctx.lineTo(180, 520); ctx.closePath(); ctx.fill();
  }
  // dust motes
  resetSeed(99); ctx.save();
  for (let i = 0; i < 40; i++) {
    const x = (rnd() * W + Math.sin(S.t * 0.3 + i) * 14 + W) % W;
    const y = (rnd() * 500 + S.t * (3 + rnd() * 5)) % 520;
    ctx.fillStyle = 'rgba(255,235,200,' + (0.05 + rnd() * 0.10) + ')';
    ctx.beginPath(); ctx.arc(x, y, 1.4, 0, 7); ctx.fill();
  }
  ctx.restore();
  // vignette
  const v = ctx.createRadialGradient(640, 260, 340, 640, 260, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, 520);
}

function drawRug(x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#6e1f24'; rr(x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3; rr(x + 6, y + 5, w - 12, h - 10, 4); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,210,150,0.75)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 7; i++) {
    const cx = x + 40 + i * (w - 80) / 6, cy = y + h / 2;
    ctx.beginPath(); ctx.moveTo(cx, cy - 13); ctx.lineTo(cx + 16, cy); ctx.lineTo(cx, cy + 13); ctx.lineTo(cx - 16, cy); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#c9a24d'; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function drawWindow() {
  const f = S.flags, x = 56, y = 52, w = 230, h = 240;
  shadowEllipse(x + w / 2, y + h + 16, 130, 12, 0.30);
  ctx.fillStyle = '#33200f'; ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
  // night sky
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = grad(x, y, 0, h, [[0, '#0a1638'], [0.6, '#14264f'], [1, '#1d3358']]); ctx.fillRect(x, y, w, h);
  // moon + halo
  const mg = ctx.createRadialGradient(x + 178, y + 52, 4, x + 178, y + 52, 66);
  mg.addColorStop(0, 'rgba(240,246,255,0.9)'); mg.addColorStop(0.25, 'rgba(200,220,255,0.35)'); mg.addColorStop(1, 'rgba(200,220,255,0)');
  ctx.fillStyle = mg; ctx.fillRect(x + 100, y - 20, 160, 150);
  ctx.fillStyle = '#eef3ff'; ctx.beginPath(); ctx.arc(x + 178, y + 52, 21, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(180,195,225,0.6)';
  [[-6, -4, 5], [7, 6, 4], [2, -11, 3]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(x + 178 + dx, y + 52 + dy, r, 0, 7); ctx.fill(); });
  // volcano + rooftops silhouette
  ctx.fillStyle = '#0b1830';
  ctx.beginPath(); ctx.moveTo(x, y + 168); ctx.lineTo(x + 66, y + 96); ctx.lineTo(x + 92, y + 96); ctx.lineTo(x + 158, y + 168); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#081226';
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + 196); ctx.lineTo(x + 52, y + 176); ctx.lineTo(x + 104, y + 196);
  ctx.lineTo(x + 150, y + 180); ctx.lineTo(x + 196, y + 198); ctx.lineTo(x + w, y + 186); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  // lit windows far away
  resetSeed(55); ctx.fillStyle = 'rgba(255,196,96,0.9)';
  for (let i = 0; i < 9; i++) ctx.fillRect(x + 14 + rnd() * (w - 30), y + 198 + rnd() * 30, 4, 5);
  // rain streaks
  ctx.strokeStyle = 'rgba(190,215,255,0.5)'; ctx.lineWidth = 1.4;
  resetSeed(1234);
  for (let i = 0; i < 70; i++) {
    const rx = x + rnd() * w, speed = 260 + rnd() * 220;
    const ry = y + ((rnd() * h + S.t * speed) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 13); ctx.stroke();
  }
  // glass sheen
  ctx.fillStyle = 'rgba(200,225,255,0.07)';
  ctx.beginPath(); ctx.moveTo(x + 30, y + h); ctx.lineTo(x + 120, y); ctx.lineTo(x + 168, y); ctx.lineTo(x + 78, y + h); ctx.closePath(); ctx.fill();
  ctx.restore();
  // frame muntins
  ctx.fillStyle = '#402a14';
  ctx.fillRect(x + w / 2 - 4, y, 8, h); ctx.fillRect(x, y + h / 2 - 4, w, 8);
  ctx.strokeStyle = '#54381c'; ctx.lineWidth = 6; ctx.strokeRect(x, y, w, h);
  // iron bars
  if (f.barsPried < 2) {
    ctx.fillStyle = '#1c1e24';
    [0.18, 0.38, 0.62, 0.82].forEach((p, i) => {
      const bx = x + w * p;
      if (f.barsPried === 1 && i === 1) { // one bar bent
        ctx.save(); ctx.translate(bx, y); ctx.rotate(0.10); ctx.fillRect(-3, 0, 6, h * 0.72); ctx.restore();
      } else ctx.fillRect(bx - 3, y, 6, h);
    });
    ctx.fillRect(x, y + 26, w, 6); ctx.fillRect(x, y + h - 32, w, 6);
  }
  // curtains (batik)
  [x - 16, x + w - 22].forEach((cx2, side) => {
    ctx.fillStyle = grad(cx2, y, 44, 0, [[0, '#7a2a30'], [0.5, '#93363c'], [1, '#5e1f24']], false);
    ctx.beginPath();
    ctx.moveTo(cx2, y - 14); ctx.lineTo(cx2 + 44, y - 14);
    ctx.quadraticCurveTo(cx2 + (side ? 8 : 36), y + h * 0.55, cx2 + (side ? 16 : 28), y + h + 8);
    ctx.lineTo(cx2 + (side ? 34 : 10), y + h + 8);
    ctx.quadraticCurveTo(cx2 + (side ? 26 : 18), y + h * 0.5, cx2, y - 14);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(240,205,140,0.5)';
    resetSeed(side ? 8 : 7);
    for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(cx2 + 6 + rnd() * 32, y + rnd() * h, 2.4, 0, 7); ctx.fill(); }
  });
  ctx.fillStyle = '#2c1a0b'; ctx.fillRect(x - 24, y - 22, w + 48, 8); // curtain rod
  // sill + plant
  ctx.fillStyle = '#4a3016'; ctx.fillRect(x - 16, y + h + 8, w + 32, 12);
  ctx.fillStyle = '#8a4a2a'; ctx.beginPath(); ctx.moveTo(x + 196, y + h + 8); ctx.lineTo(x + 202, y + h - 14); ctx.lineTo(x + 226, y + h - 14); ctx.lineTo(x + 232, y + h + 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3f6b35'; ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + 214, y + h - 14);
    ctx.quadraticCurveTo(x + 214 + i * 9, y + h - 34, x + 214 + i * 15, y + h - 44 + Math.abs(i) * 6); ctx.stroke(); }
}

function drawBed() {
  const f = S.flags;
  shadowEllipse(214, 492, 196, 18, 0.4);
  // headboard carved teak
  ctx.fillStyle = grad(36, 300, 0, 180, [[0, '#5a3a1c'], [1, '#3c2510']]);
  rr(36, 296, 86, 186, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,140,0.35)'; ctx.lineWidth = 2;
  [322, 372, 422].forEach(yy => { ctx.beginPath(); ctx.arc(79, yy, 26, Math.PI, 0); ctx.stroke(); ctx.strokeRect(53, yy, 52, 34); });
  ctx.fillStyle = '#6e4a22'; ctx.beginPath(); ctx.arc(79, 292, 13, 0, 7); ctx.fill();
  // mattress
  ctx.fillStyle = grad(0, 392, 0, 76, [[0, '#d8cbb2'], [1, '#a89474']]); rr(52, 392, 340, 72, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(120,100,70,0.5)'; ctx.lineWidth = 1.4;
  for (let x = 78; x < 390; x += 26) { ctx.beginPath(); ctx.moveTo(x, 396); ctx.lineTo(x, 460); ctx.stroke(); }
  // batik blanket
  ctx.fillStyle = grad(196, 398, 0, 66, [[0, '#274b63'], [1, '#17303f']]); rr(196, 398, 196, 66, 9); ctx.fill();
  ctx.save(); rr(196, 398, 196, 66, 9); ctx.clip();
  ctx.strokeStyle = 'rgba(232,197,120,0.8)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) {
    const cx = 228 + i * 38, cy = 416 + j * 30;
    ctx.beginPath(); ctx.moveTo(cx, cy - 11); ctx.lineTo(cx + 13, cy); ctx.lineTo(cx, cy + 11); ctx.lineTo(cx - 13, cy); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#e8c578'; ctx.beginPath(); ctx.arc(cx, cy, 2.6, 0, 7); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(196, 398, 196, 10);
  ctx.restore();
  // pillow
  ctx.fillStyle = grad(0, 360, 0, 46, [[0, '#efe6d2'], [1, '#c9b995']]); rr(66, 360, 132, 44, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(140,118,82,0.6)'; ctx.lineWidth = 2; rr(74, 367, 116, 30, 12); ctx.stroke();
  // bed frame + legs + under-bed darkness
  ctx.fillStyle = '#402a13'; ctx.fillRect(52, 460, 340, 14);
  ctx.fillRect(62, 474, 14, 22); ctx.fillRect(364, 474, 14, 22);
  ctx.fillStyle = 'rgba(5,3,1,0.55)'; ctx.fillRect(76, 474, 288, 20);
  if (!f.crowbarTaken) { // crowbar glint under bed
    ctx.strokeStyle = '#9aa4ae'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(238, 488); ctx.lineTo(318, 484); ctx.lineTo(330, 476); ctx.stroke();
    const tw = 0.5 + 0.5 * Math.sin(S.t * 3);
    ctx.fillStyle = 'rgba(255,240,200,' + (0.35 + tw * 0.5) + ')';
    ctx.beginPath(); ctx.arc(318, 483, 3, 0, 7); ctx.fill();
  }
}

function drawPainting() {
  const f = S.flags;
  const cx = f.paintingMoved ? 524 : 452, cy = 150, w = 190, h = 132;
  // niche behind (revealed when moved)
  if (f.paintingMoved) {
    ctx.fillStyle = '#1d1208'; rr(362, 96, 66, 108, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 3; rr(362, 96, 66, 108, 4); ctx.stroke();
    if (!f.rustyKeyTaken) {
      drawKeyIcon(395, 150, 1.5, '#b06a35');
      const tw = 0.5 + 0.5 * Math.sin(S.t * 3.4);
      ctx.fillStyle = 'rgba(255,240,200,' + (0.4 + tw * 0.55) + ')';
      ctx.beginPath(); ctx.arc(382, 128, 3.4, 0, 7); ctx.fill();
    }
  }
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(f.paintingMoved ? 0 : -0.062);
  shadowEllipse(4, h / 2 + 14, w / 2, 10, 0.30);
  ctx.fillStyle = grad(-w / 2, -h / 2, 0, h, [[0, '#8a6428'], [0.5, '#6e4e1c'], [1, '#543c14']]);
  rr(-w / 2 - 9, -h / 2 - 9, w + 18, h + 18, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.5)'; ctx.lineWidth = 2; rr(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 4); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
  ctx.fillStyle = grad(0, -h / 2, 0, h, [[0, '#e8a558'], [0.45, '#d97b4a'], [0.75, '#7a9a52'], [1, '#4a7038']]);
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = '#f6d488'; ctx.beginPath(); ctx.arc(52, -38, 17, 0, 7); ctx.fill(); // sun
  ctx.fillStyle = '#5a4a63'; // volcano
  ctx.beginPath(); ctx.moveTo(-78, 18); ctx.lineTo(-18, -48); ctx.lineTo(-4, -48); ctx.lineTo(48, 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.moveTo(-26, -36); ctx.lineTo(-18, -48); ctx.lineTo(-4, -48); ctx.lineTo(4, -36); ctx.lineTo(-4, -30); ctx.lineTo(-12, -38); ctx.lineTo(-18, -30); ctx.closePath(); ctx.fill();
  // rice terraces
  ['#6f9a48', '#5d8a3e', '#4c7834', '#3d662b'].forEach((c, i) => {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(-w / 2, 26 + i * 11);
    ctx.quadraticCurveTo(0, 16 + i * 11, w / 2, 28 + i * 11);
    ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.closePath(); ctx.fill();
  });
  // palm silhouettes
  ctx.strokeStyle = '#2c4420'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  [[-72, 44], [76, 40]].forEach(([px, py]) => {
    ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 4, py - 26, px + 10, py - 40); ctx.stroke();
    for (let i = 0; i < 6; i++) { const a = -0.4 - i * 0.42;
      ctx.beginPath(); ctx.moveTo(px + 10, py - 40);
      ctx.quadraticCurveTo(px + 10 + Math.cos(a) * 18, py - 40 + Math.sin(a) * 14 - 6, px + 10 + Math.cos(a) * 28, py - 40 + Math.sin(a) * 20 + 4); ctx.stroke(); }
  });
  ctx.fillStyle = 'rgba(255,240,210,0.13)'; ctx.fillRect(-w / 2, -h / 2, w, 26);
  ctx.restore();
  ctx.restore();
  if (!f.paintingMoved) text('crooked…', cx, cy + h / 2 + 30, 13, 'rgba(255,230,190,0.0)', 'center');
}

function drawKeyIcon(x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.5);
  ctx.strokeStyle = color; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-13, 0, 8, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(20, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(13, 8); ctx.moveTo(20, 0); ctx.lineTo(20, 10); ctx.stroke();
  ctx.restore();
}

function drawClock() {
  const f = S.flags, cx = 648, cy = 140, r = 78;
  // pendulum cabinet
  ctx.fillStyle = grad(612, 200, 0, 104, [[0, '#4e3319'], [1, '#33200e']]); rr(612, 198, 72, 106, 8); ctx.fill();
  ctx.fillStyle = 'rgba(160,200,235,0.16)'; rr(622, 210, 52, 82, 6); ctx.fill();
  const swing = f.clockSolved ? 0 : Math.sin(S.t * 2.2) * 0.30;
  ctx.save(); ctx.translate(cx, 214); ctx.rotate(swing);
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 58); ctx.stroke();
  ctx.fillStyle = grad(-14, 52, 0, 26, [[0, '#e8c578'], [1, '#9a742f']]);
  ctx.beginPath(); ctx.arc(0, 66, 14, 0, 7); ctx.fill();
  ctx.restore();
  if (f.clockSolved && !f.handleTaken) { // compartment open, handle glints
    ctx.fillStyle = '#170d05'; rr(624, 262, 48, 34, 4); ctx.fill();
    ctx.strokeStyle = '#d8b25e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(648, 279, 10, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(648, 269); ctx.lineTo(648, 262); ctx.stroke();
    const tw = 0.5 + 0.5 * Math.sin(S.t * 3.4);
    ctx.fillStyle = 'rgba(255,240,200,' + (0.4 + tw * 0.55) + ')';
    ctx.beginPath(); ctx.arc(640, 270, 3, 0, 7); ctx.fill();
  }
  // case + face
  shadowEllipse(cx, cy + r + 12, r * 0.9, 10, 0.3);
  ctx.fillStyle = grad(cx - r, cy - r, 0, r * 2, [[0, '#6e4a22'], [0.5, '#54371a'], [1, '#3a2510']]);
  ctx.beginPath(); ctx.arc(cx, cy, r + 9, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, 7); ctx.stroke();
  ctx.fillStyle = grad(cx, cy - r, 0, r * 2, [[0, '#f2e6c8'], [1, '#d9c69c']]);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  // minute ticks
  ctx.strokeStyle = 'rgba(90,64,32,0.55)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (r - 7), cy + Math.sin(a) * (r - 7));
    ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2)); ctx.stroke(); }
  // THIRTEEN numerals — 13 at the top
  for (let n = 1; n <= 13; n++) {
    const a = (n % 13) / 13 * Math.PI * 2 - Math.PI / 2;
    const nx = cx + Math.cos(a) * (r - 21), ny = cy + Math.sin(a) * (r - 21);
    const is13 = n === 13;
    if (is13) { ctx.fillStyle = '#8e2323'; ctx.beginPath(); ctx.arc(nx, ny, 14.5, 0, 7); ctx.fill(); }
    text(String(n), nx, ny + 1, is13 ? 21 : 17, is13 ? '#ffe9b8' : '#43300f', 'center', undefined, 'bold');
  }
  text('LOSMEN · 1963', cx, cy + 34, 10.5, 'rgba(90,64,32,0.75)', 'center', undefined, 'bold');
  // hands
  const hAng = (((S.clockH % 13) + S.clockM / 60) / 13) * Math.PI * 2 - Math.PI / 2;
  const mAng = (S.clockM / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#2c1c0c'; ctx.lineCap = 'round';
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hAng) * 40, cy + Math.sin(hAng) * 40); ctx.stroke();
  ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(mAng) * 60, cy + Math.sin(mAng) * 60); ctx.stroke();
  if (!f.clockSolved) {
    const sAng = ((S.t % 60) / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#a52a2a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(sAng) * 64, cy + Math.sin(sAng) * 64); ctx.stroke();
  }
  ctx.fillStyle = '#8a6428'; ctx.beginPath(); ctx.arc(cx, cy, 6.5, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath(); ctx.ellipse(cx - 26, cy - 34, 34, 18, -0.6, 0, 7); ctx.fill();
}

function drawMirror() {
  const f = S.flags, x = 748, y = 66, w = 136, h = 216;
  shadowEllipse(x + w / 2, y + h + 12, 74, 9, 0.3);
  ctx.fillStyle = grad(x, y, 0, h, [[0, '#7a5626'], [0.5, '#5d3f1a'], [1, '#43300f']]);
  rr(x - 9, y - 9, w + 18, h + 18, 46); ctx.fill();
  ctx.strokeStyle = '#d8b25e'; ctx.lineWidth = 2.4; rr(x - 3, y - 3, w + 6, h + 6, 42); ctx.stroke();
  // carved crest
  ctx.fillStyle = '#8a6428';
  ctx.beginPath(); ctx.arc(x + w / 2, y - 14, 13, 0, 7); ctx.fill();
  [-34, 34].forEach(dx => { ctx.beginPath(); ctx.arc(x + w / 2 + dx, y - 6, 8, 0, 7); ctx.fill(); });
  ctx.save(); rr(x, y, w, h, 40); ctx.clip();
  ctx.fillStyle = grad(x, y, w, h, [[0, '#9db8c4'], [0.45, '#6d8b99'], [1, '#46626f']], false);
  ctx.fillRect(x, y, w, h);
  // ghostly reflected room: window + lamp smudge
  ctx.fillStyle = 'rgba(20,40,80,0.35)'; ctx.fillRect(x + 14, y + 26, 44, 74);
  ctx.fillStyle = 'rgba(240,246,255,0.5)'; ctx.beginPath(); ctx.arc(x + 44, y + 44, 8, 0, 7); ctx.fill();
  if (f.lampLit) {
    const g = ctx.createRadialGradient(x + 96, y + 150, 2, x + 96, y + 150, 52);
    g.addColorStop(0, 'rgba(255,214,140,0.85)'); g.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = g; ctx.fillRect(x + 40, y + 92, 112, 116);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  ctx.beginPath(); ctx.moveTo(x + 18, y + h); ctx.lineTo(x + 74, y); ctx.lineTo(x + 102, y); ctx.lineTo(x + 46, y + h); ctx.closePath(); ctx.fill();
  // reversed writing — readable only in lamplight
  ctx.save();
  ctx.translate(x + w / 2, y + 118); ctx.scale(-1, 1); ctx.rotate(0.03);
  ctx.globalAlpha = f.lampLit ? 0.92 : 0.14;
  text('1963', 0, 0, 44, '#f4e3bb', 'center', '"Segoe Script", "Brush Script MT", cursive', 'bold');
  ctx.globalAlpha = f.lampLit ? 0.8 : 0.10;
  text('S + B', 0, 40, 21, '#f4e3bb', 'center', '"Segoe Script", "Brush Script MT", cursive');
  ctx.restore(); ctx.globalAlpha = 1;
  ctx.restore();
}

function drawCalendar() {
  const x = 908, y = 80, w = 92, h = 134;
  shadowEllipse(x + w / 2, y + h + 8, 52, 7, 0.3);
  ctx.fillStyle = '#e9dfc6'; rr(x, y, w, h, 3); ctx.fill();
  ctx.fillStyle = '#8e2323'; ctx.fillRect(x, y, w, 40);
  text('1963', x + w / 2, y + 15, 21, '#ffe9b8', 'center', undefined, 'bold');
  text('DESEMBER', x + w / 2, y + 33, 11.5, '#ffd9a0', 'center', undefined, 'bold');
  ctx.fillStyle = '#5a4632';
  let d = 1;
  for (let r2 = 0; r2 < 5 && d <= 31; r2++) for (let c = 0; c < 7 && d <= 31; c++, d++) {
    const dx = x + 11 + c * 11.6, dy = y + 54 + r2 * 15.5;
    text(String(d), dx, dy, 9.5, d === 13 ? '#8e2323' : '#5a4632', 'center', undefined, d === 13 ? 'bold' : '');
    if (d === 13) { ctx.strokeStyle = '#c22e2e'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(dx, dy, 8.6, 7.4, -0.15, 0, 7); ctx.stroke(); }
  }
  ctx.fillStyle = '#3a2a18'; ctx.beginPath(); ctx.arc(x + w / 2, y - 3, 4, 0, 7); ctx.fill();
}

function drawKentongan() {
  const x = 1024, y = 292;
  ctx.strokeStyle = '#2c1a0b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, 214); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = grad(x - 17, y, 34, 0, [[0, '#7a5228'], [0.5, '#96682f'], [1, '#5d3f1c']], false);
  rr(x - 17, y, 34, 118, 15); ctx.fill();
  ctx.fillStyle = '#241408'; rr(x - 4.5, y + 22, 9, 74, 4); ctx.fill(); // slit
  ctx.strokeStyle = 'rgba(255,215,150,0.4)'; ctx.lineWidth = 2;
  [y + 12, y + 104].forEach(yy => { ctx.beginPath(); ctx.moveTo(x - 17, yy); ctx.lineTo(x + 17, yy); ctx.stroke(); });
  text('kentongan', x, y + 134, 12, 'rgba(255,230,190,0.0)', 'center');
}

function drawDoor() {
  const f = S.flags, x = 1046, y = 44, w = 192, h = 476;
  // frame
  ctx.fillStyle = '#2e1c0d'; ctx.fillRect(x - 12, y - 12, w + 24, h + 12);
  ctx.fillStyle = '#54381c'; ctx.fillRect(x - 12, y - 12, w + 24, 10);
  // room number plate
  ctx.fillStyle = grad(1096, 6, 0, 34, [[0, '#a87f34'], [1, '#7a5a20']]); rr(1096, 4, 92, 36, 6); ctx.fill();
  ctx.strokeStyle = '#543c14'; ctx.lineWidth = 2; rr(1096, 4, 92, 36, 6); ctx.stroke();
  text('13', 1142, 23, 27, '#2e1f08', 'center', undefined, 'bold');
  // teak planks
  for (let i = 0; i < 5; i++) {
    const px = x + i * (w / 5);
    ctx.fillStyle = grad(px, y, w / 5, 0, [[0, '#6b4520'], [0.5, '#7d5427'], [1, '#5a3a1a']], false);
    ctx.fillRect(px, y, w / 5, h);
    ctx.strokeStyle = 'rgba(30,17,6,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + h); ctx.stroke();
    resetSeed(400 + i); ctx.strokeStyle = 'rgba(46,28,10,0.35)'; ctx.lineWidth = 1.2;
    for (let j = 0; j < 7; j++) { const gx = px + 4 + rnd() * (w / 5 - 8);
      ctx.beginPath(); ctx.moveTo(gx, y + rnd() * 60); ctx.lineTo(gx + (rnd() - 0.5) * 5, y + h - rnd() * 60); ctx.stroke(); }
  }
  // recessed panels
  [[y + 34, 150], [y + 214, 120], [y + 362, 88]].forEach(([py, ph]) => {
    ctx.strokeStyle = 'rgba(26,15,5,0.7)'; ctx.lineWidth = 4; rr(x + 22, py, w - 96, ph, 6); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,205,140,0.22)'; ctx.lineWidth = 1.6; rr(x + 27, py + 5, w - 106, ph - 10, 5); ctx.stroke();
  });
  // iron hinges + handle
  ctx.fillStyle = '#22242a';
  [y + 70, y + 250, y + 420].forEach(hy => { ctx.fillRect(x, hy, 44, 15);
    ctx.fillStyle = '#3a3e48'; [8, 34].forEach(dx => { ctx.beginPath(); ctx.arc(x + dx, hy + 7.5, 3.4, 0, 7); ctx.fill(); }); ctx.fillStyle = '#22242a'; });
  ctx.strokeStyle = '#1c1e24'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x + w - 34, y + 252, 17, 0.5, Math.PI * 1.75); ctx.stroke();
  ctx.fillStyle = '#2c2f38'; ctx.beginPath(); ctx.arc(x + w - 34, y + 232, 8, 0, 7); ctx.fill();
  // keypad panel on door
  const kx = x + w - 58, ky = y + 292;
  ctx.fillStyle = grad(kx, ky, 0, 96, [[0, '#33363f'], [1, '#1d1f26']]); rr(kx, ky, 46, 96, 7); ctx.fill();
  ctx.strokeStyle = '#565b6a'; ctx.lineWidth = 1.6; rr(kx, ky, 46, 96, 7); ctx.stroke();
  ctx.fillStyle = f.keypadDone ? '#51e07a' : '#e05151';
  ctx.beginPath(); ctx.arc(kx + 23, ky + 13, 5, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let r2 = 0; r2 < 4; r2++) for (let c = 0; c < 3; c++) {
    rr(kx + 6 + c * 13, ky + 26 + r2 * 16.5, 10, 12, 2.5); ctx.fill();
  }
  text('KEYPAD', kx + 23, ky + 110, 10, 'rgba(255,230,190,0.75)', 'center', undefined, 'bold');
  // chain + padlock
  if (!f.chainOff) {
    ctx.strokeStyle = '#454a56'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x + 6, y + 238);
    ctx.quadraticCurveTo(x + w / 2, y + 292, x + w - 66, y + 240); ctx.stroke();
    ctx.strokeStyle = '#79808f'; ctx.lineWidth = 2.4;
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, qx = (1 - t) * (1 - t) * (x + 6) + 2 * (1 - t) * t * (x + w / 2) + t * t * (x + w - 66);
      const qy = (1 - t) * (1 - t) * (y + 238) + 2 * (1 - t) * t * (y + 292) + t * t * (y + 240);
      ctx.save(); ctx.translate(qx, qy); ctx.rotate(i % 2 ? 0.7 : -0.7);
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 4.4, 0, 0, 7); ctx.stroke(); ctx.restore();
    }
    // padlock
    const lx = x + w / 2 - 26, ly = y + 272;
    ctx.strokeStyle = '#9aa2b2'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(lx, ly - 4, 15, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = grad(lx - 24, ly, 0, 44, [[0, '#c9a24d'], [0.5, '#a87f34'], [1, '#7a5a20']]);
    rr(lx - 24, ly, 48, 44, 7); ctx.fill();
    ctx.strokeStyle = '#543c14'; ctx.lineWidth = 2; rr(lx - 24, ly, 48, 44, 7); ctx.stroke();
    ctx.fillStyle = '#2e1f08'; ctx.beginPath(); ctx.arc(lx, ly + 17, 5.5, 0, 7); ctx.fill();
    ctx.fillRect(lx - 2.4, ly + 17, 4.8, 12);
    text('PADLOCK', lx, ly + 58, 10, 'rgba(255,230,190,0.75)', 'center', undefined, 'bold');
  } else {
    // fallen chain on floor
    ctx.strokeStyle = '#5a606e'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(x + 30, 506); ctx.quadraticCurveTo(x + 84, 492, x + 128, 507); ctx.stroke();
    ctx.fillStyle = '#a87f34'; rr(x + 122, 492, 30, 24, 5); ctx.fill();
  }
  if (f.keypadDone && f.chainOff) { // light under door — freedom
    const g = ctx.createLinearGradient(0, 500, 0, 520);
    g.addColorStop(0, 'rgba(255,220,150,0)'); g.addColorStop(1, 'rgba(255,220,150,0.75)');
    ctx.fillStyle = g; ctx.fillRect(x + 4, 498, w - 8, 22);
  }
}

function drawDesk() {
  const f = S.flags;
  shadowEllipse(690, 506, 200, 14, 0.4);
  // legs + body
  ctx.fillStyle = '#3a2510'; ctx.fillRect(514, 384, 16, 118); ctx.fillRect(852, 384, 16, 118);
  ctx.fillStyle = grad(500, 368, 0, 18, [[0, '#7d5427'], [1, '#54371a']]); rr(496, 364, 388, 20, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,215,150,0.18)'; ctx.fillRect(496, 364, 388, 3);
  // drawer
  if (f.drawerOpen) {
    ctx.fillStyle = '#2c1a0b'; rr(532, 384, 172, 50, 4); ctx.fill();
    ctx.fillStyle = grad(0, 392, 0, 52, [[0, '#8a5f2c'], [1, '#65431e']]); rr(526, 392, 184, 52, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(26,15,5,0.6)'; ctx.lineWidth = 2.4; rr(536, 400, 164, 36, 4); ctx.stroke();
    ctx.fillStyle = '#e9dfc6'; rr(560, 404, 52, 26, 2); ctx.fill(); // papers left inside
    ctx.fillStyle = '#cbb98f'; rr(628, 406, 44, 22, 2); ctx.fill();
  } else {
    ctx.fillStyle = grad(0, 384, 0, 50, [[0, '#6e4a22'], [1, '#4e3319']]); rr(532, 384, 172, 50, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(26,15,5,0.65)'; ctx.lineWidth = 2.4; rr(542, 391, 152, 36, 4); ctx.stroke();
  }
  ctx.fillStyle = '#c9a24d'; ctx.beginPath(); ctx.arc(618, f.drawerOpen ? 418 : 409, 6, 0, 7); ctx.fill();
  if (!f.drawerOpen) { ctx.fillStyle = '#1d1208'; ctx.beginPath(); ctx.arc(618, 424, 3.6, 0, 7); ctx.fill(); ctx.fillRect(616.4, 424, 3.2, 7); }
  text('drawer', 618, 452, 12, 'rgba(255,230,190,0.0)', 'center');
  // ---- on the desk ----
  drawLamp(556, 364);
  // burnt note (readable/takeable once lamp lit; dim paper before)
  if (!f.noteTaken) {
    ctx.save(); ctx.translate(622, 356); ctx.rotate(-0.08);
    ctx.fillStyle = f.lampLit ? '#e6d3a8' : '#9a8a6c'; rr(-26, -9, 52, 18, 2); ctx.fill();
    ctx.fillStyle = 'rgba(60,36,16,0.85)';
    ctx.beginPath(); ctx.arc(24, -7, 7, 0, 7); ctx.fill(); // burnt corner
    ctx.strokeStyle = 'rgba(70,48,24,0.8)'; ctx.lineWidth = 1.6;
    [-3, 2, 7].forEach(yy => { ctx.beginPath(); ctx.moveTo(-20, yy); ctx.lineTo(14, yy); ctx.stroke(); });
    ctx.restore();
    if (f.lampLit) { const tw = 0.5 + 0.5 * Math.sin(S.t * 3.2);
      ctx.fillStyle = 'rgba(255,240,200,' + (0.35 + tw * 0.5) + ')';
      ctx.beginPath(); ctx.arc(606, 348, 3, 0, 7); ctx.fill(); }
  }
  // enamel teapot + cup
  ctx.fillStyle = grad(664, 322, 0, 42, [[0, '#3f7a6e'], [1, '#26544a']]);
  ctx.beginPath(); ctx.ellipse(688, 344, 27, 21, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2c5f54'; ctx.beginPath(); ctx.ellipse(688, 326, 13, 6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#1d3f38'; ctx.beginPath(); ctx.arc(688, 320, 4.5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#26544a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(664, 338); ctx.quadraticCurveTo(646, 330, 642, 318); ctx.stroke();
  ctx.beginPath(); ctx.arc(716, 342, 11, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.beginPath(); ctx.ellipse(678, 334, 9, 13, 0.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#e9dfc6'; rr(724, 348, 20, 14, 3); ctx.fill();
  ctx.strokeStyle = '#b8a67e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(746, 355, 5.5, -1.2, 1.2); ctx.stroke();
  // books
  const books = [['#7a2a30', 'SEJARAH'], ['#274b63', 'PUISI'], ['#8a6428', '1963']];
  books.forEach(([c, t], i) => {
    const bx = 756 + i * 4, by = 364 - (i + 1) * 13;
    ctx.fillStyle = c; rr(bx, by, 58 - i * 5, 12, 2); ctx.fill();
    text(t, bx + 8, by + 6.5, 8.5, 'rgba(255,238,200,0.9)', 'left', undefined, 'bold');
  });
  // radio
  ctx.fillStyle = grad(820, 314, 0, 50, [[0, '#8a5a30'], [1, '#5d3a1a']]); rr(820, 314, 60, 50, 6); ctx.fill();
  ctx.strokeStyle = '#3a2510'; ctx.lineWidth = 2; rr(820, 314, 60, 50, 6); ctx.stroke();
  ctx.fillStyle = '#2c1a0b'; ctx.beginPath(); ctx.arc(838, 339, 13, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(232,197,120,0.7)'; ctx.lineWidth = 1.4;
  [5, 9, 13].forEach(r => { ctx.beginPath(); ctx.arc(838, 339, r, 0, 7); ctx.stroke(); });
  ctx.fillStyle = '#e9dfc6'; rr(856, 322, 18, 12, 2); ctx.fill();
  ctx.fillStyle = '#c22e2e'; ctx.fillRect(863, 323, 2.4, 10);
  ctx.fillStyle = '#c9a24d'; ctx.beginPath(); ctx.arc(861, 346, 4.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(873, 346, 4.6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#9aa2b2'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(872, 314); ctx.lineTo(902, 262); ctx.stroke();
  ctx.fillStyle = '#c9ced8'; ctx.beginPath(); ctx.arc(902, 262, 3.4, 0, 7); ctx.fill();
}

function drawLamp(x, baseY) {
  const f = S.flags;
  ctx.fillStyle = grad(x - 17, baseY - 16, 0, 16, [[0, '#c9a24d'], [1, '#7a5a20']]);
  ctx.beginPath(); ctx.ellipse(x, baseY - 7, 19, 9, 0, 0, 7); ctx.fill();
  ctx.fillRect(x - 4, baseY - 26, 8, 14);
  // glass chimney
  ctx.fillStyle = f.lampLit ? 'rgba(255,214,140,0.30)' : 'rgba(190,205,220,0.22)';
  ctx.beginPath();
  ctx.moveTo(x - 11, baseY - 24); ctx.quadraticCurveTo(x - 15, baseY - 52, x - 7, baseY - 66);
  ctx.quadraticCurveTo(x, baseY - 74, x + 7, baseY - 66);
  ctx.quadraticCurveTo(x + 15, baseY - 52, x + 11, baseY - 24); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(230,240,250,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
  if (f.lampLit) {
    const fl = Math.sin(S.t * 13) * 1.6 + Math.sin(S.t * 29) * 0.9;
    const g = ctx.createRadialGradient(x, baseY - 40, 1, x, baseY - 40, 26);
    g.addColorStop(0, 'rgba(255,246,210,0.95)'); g.addColorStop(0.4, 'rgba(255,190,90,0.75)'); g.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, baseY - 40, 26, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.ellipse(x + fl * 0.4, baseY - 40, 4.6, 11 + fl, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath(); ctx.ellipse(x + fl * 0.4, baseY - 35, 2.8, 6.4, 0, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#3a2c1c'; ctx.fillRect(x - 2, baseY - 36, 4, 12); // wick
  }
}

function drawSafe() {
  const f = S.flags, x = 716, y = 392, w = 136, h = 128;
  shadowEllipse(x + w / 2, y + h + 4, 74, 9, 0.45);
  ctx.fillStyle = grad(x, y, 0, h, [[0, '#2e3a36'], [0.5, '#22302b'], [1, '#16211d']]);
  rr(x, y, w, h, 9); ctx.fill();
  ctx.strokeStyle = '#0c130f'; ctx.lineWidth = 3; rr(x, y, w, h, 9); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fillRect(x + 4, y + 4, w - 8, 12);
  text('BRANKAS', x + w / 2, y + 17, 12, 'rgba(216,178,94,0.9)', 'center', undefined, 'bold');
  if (f.safeOpen) {
    ctx.fillStyle = '#0a0f0d'; rr(x + 14, y + 30, w - 28, h - 44, 6); ctx.fill();
    // treasures inside
    if (!has('brassKey')) drawKeyIcon(x + 48, y + 74, 1.35, '#e8c578');
    if (!has('keris')) drawKerisIcon(x + 94, y + 72, 1.15);
    const tw = 0.5 + 0.5 * Math.sin(S.t * 3.6);
    ctx.fillStyle = 'rgba(255,240,200,' + (0.35 + tw * 0.55) + ')';
    ctx.beginPath(); ctx.arc(x + 70, y + 52, 3.2, 0, 7); ctx.fill();
    // swung door
    ctx.fillStyle = grad(x - 34, y, 0, h, [[0, '#33423c'], [1, '#1c2925']]);
    rr(x - 36, y + 8, 34, h - 16, 7); ctx.fill();
    ctx.strokeStyle = '#0c130f'; ctx.lineWidth = 2.4; rr(x - 36, y + 8, 34, h - 16, 7); ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 3; rr(x + 12, y + 28, w - 24, h - 40, 7); ctx.stroke();
    // rotary dial
    const cx = x + w / 2, cy = y + 76;
    ctx.fillStyle = grad(cx - 34, cy - 34, 0, 68, [[0, '#4a5058'], [1, '#262a31']]);
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 7); ctx.fill();
    ctx.strokeStyle = '#12141a'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 7); ctx.stroke();
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI * 2 - Math.PI / 2, big = i % 10 === 0;
      ctx.strokeStyle = big ? '#e8c578' : 'rgba(230,235,245,0.65)'; ctx.lineWidth = big ? 2.6 : 1.4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (big ? 25 : 28), cy + Math.sin(a) * (big ? 25 : 28));
      ctx.lineTo(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32); ctx.stroke();
      if (big) text(String(i), cx + Math.cos(a) * 17, cy + Math.sin(a) * 17, 11, '#e8c578', 'center', undefined, 'bold');
    }
    // marker at top + current number
    ctx.fillStyle = '#e05151';
    ctx.beginPath(); ctx.moveTo(cx - 6, cy - 44); ctx.lineTo(cx + 6, cy - 44); ctx.lineTo(cx, cy - 34); ctx.closePath(); ctx.fill();
    if (f.handleAttached) {
      ctx.strokeStyle = '#d8b25e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, cy, 11, 0, 7); ctx.stroke();
      ctx.fillStyle = '#d8b25e'; ctx.beginPath(); ctx.arc(cx, cy, 4.6, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = '#12141a'; ctx.beginPath(); ctx.arc(cx, cy, 9, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,230,190,0.8)'; text('no handle', cx, cy + 44, 11.5, 'rgba(255,230,190,0.75)', 'center');
    }
  }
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

function drawGamelan() {
  const x = 892, y = 404;
  shadowEllipse(x + 70, 504, 78, 10, 0.4);
  // rack
  ctx.fillStyle = '#6e1f24'; rr(x, y + 34, 140, 14, 4); ctx.fill();
  ctx.fillStyle = '#54301a'; ctx.fillRect(x + 6, y + 48, 10, 48); ctx.fillRect(x + 124, y + 48, 10, 48);
  ctx.fillStyle = '#c9a24d'; ctx.fillRect(x, y + 34, 140, 3.4);
  text('BONANG', x + 70, y + 62, 11, 'rgba(255,230,190,0.8)', 'center', undefined, 'bold');
  // five bronze pots
  for (let i = 0; i < 5; i++) {
    const px = x + 18 + i * 26.5, py = y + 22;
    const lit = S.gamelanSeq.length && S.gamelanSeq[S.gamelanSeq.length - 1] === i + 1 && S.t - (S.gamelanAt || 0) < 0.45;
    ctx.fillStyle = grad(px - 12, py - 12, 0, 24, lit ? [[0, '#ffe9a8'], [1, '#c9973f']] : [[0, '#d8a84e'], [0.55, '#a87c30'], [1, '#75531c']]);
    ctx.beginPath(); ctx.ellipse(px, py, 12.5, 11, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(60,38,8,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = lit ? '#fff3cf' : '#8a6428';
    ctx.beginPath(); ctx.ellipse(px, py - 3, 5, 4.2, 0, 0, 7); ctx.fill();
    text(String(i + 1), px, py + 20, 10.5, 'rgba(255,238,200,0.9)', 'center', undefined, 'bold');
  }
  // mallets resting
  ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 16, y + 44); ctx.lineTo(x + 44, y + 30); ctx.stroke();
  ctx.fillStyle = '#c22e2e'; ctx.beginPath(); ctx.arc(x + 46, y + 29, 5, 0, 7); ctx.fill();
}

function drawChair() {
  const x = 448, y = 398;
  shadowEllipse(x + 34, 504, 44, 8, 0.4);
  ctx.fillStyle = '#4e3319';
  ctx.fillRect(x, y, 9, 104); ctx.fillRect(x + 58, y, 9, 104);
  [y + 8, y + 30, y + 52].forEach(yy => { ctx.fillStyle = '#65431e'; rr(x, yy, 67, 11, 4); ctx.fill(); });
  ctx.fillStyle = grad(x, y + 66, 0, 14, [[0, '#7d5427'], [1, '#54371a']]); rr(x - 4, y + 66, 76, 14, 4); ctx.fill();
  // batik cloth draped
  ctx.fillStyle = '#7a2a30';
  ctx.beginPath(); ctx.moveTo(x + 8, y + 66); ctx.lineTo(x + 40, y + 66); ctx.lineTo(x + 36, y + 104); ctx.lineTo(x + 12, y + 100); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(240,205,140,0.65)';
  resetSeed(17); for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(x + 14 + rnd() * 20, y + 72 + rnd() * 28, 2.2, 0, 7); ctx.fill(); }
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
  text('LOCKS', bx + 320, 675, 10.5, 'rgba(216,178,94,0.85)', 'left', undefined, 'bold');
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
  text('KAMAR 13', 640, 122, 122, tg, 'center', undefined, 'bold');
  try { ctx.letterSpacing = '10px'; } catch (e) {}
  text('LOSMEN TERAKHIR', 640, 196, 33, '#f0e2c4', 'center', undefined, 'bold');
  try { ctx.letterSpacing = '0px'; } catch (e) {}
  ctx.shadowBlur = 8;
  text('The Last Guesthouse — a one-room escape. Three locks. One clue in plain sight.', 640, 234, 19, '#ffe9b8', 'center');
  ctx.restore();
  // feature chips
  const chips = ['3 LOCKS', '10 PUZZLES', 'KEYPAD + DIAL SAFE', '2 ENDINGS', '1 ROOM'];
  let totalW = 0; const widths = chips.map(c => { ctx.font = 'bold 14px Georgia, serif'; const w = ctx.measureText(tr(c)).width + 30; totalW += w + 12; return w; });
  let cx = 640 - (totalW - 12) / 2;
  chips.forEach((c, i) => {
    ctx.fillStyle = 'rgba(20,12,4,0.72)'; rr(cx, 256, widths[i], 30, 15); ctx.fill();
    ctx.strokeStyle = 'rgba(216,178,94,0.8)'; ctx.lineWidth = 1.5; rr(cx, 256, widths[i], 30, 15); ctx.stroke();
    text(c, cx + widths[i] / 2, 272, 14, '#ffe9b8', 'center', undefined, 'bold');
    cx += widths[i] + 12;
  });
  drawButton(500, 308, 280, 56, 'start', '▶  START ESCAPE', '#7a4a16', 21);
  drawButton(545, 378, 190, 40, 'help', 'HOW TO PLAY', '#3a2c1c', 15);
  text('by Nusa Creative Network', 640, 442, 14, 'rgba(255,233,184,0.85)', 'center');
}

function panel(x, y, w, h, title) {
  ctx.fillStyle = 'rgba(5,3,1,0.58)'; ctx.fillRect(0, 0, W, 520);
  shadowEllipse(x + w / 2, y + h + 10, w / 2, 14, 0.5);
  ctx.fillStyle = grad(x, y, 0, h, [[0, '#3d2812'], [1, '#241608']]); rr(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 2.6; rr(x, y, w, h, 16); ctx.stroke();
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

function drawHelpOverlay() {
  panel(390, 70, 500, 442, 'HOW TO PLAY');
  const lines = [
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
    '•  Keys: H hint · M mute · Esc close · digits on keypad.',
  ];
  lines.forEach((l, i) => text(l, 440, 150 + i * 27, 16.5, '#f0e2c4', 'left'));
}

function drawEnding() {
  const e = S.ending;
  ctx.fillStyle = e.kind === 'door' ? 'rgba(30,20,6,0.45)' : 'rgba(8,14,34,0.45)';
  ctx.fillRect(0, 0, W, 520);
  panel(390, 76, 500, 436, e.kind === 'door' ? 'YOU ESCAPED — FRONT DOOR' : 'YOU ESCAPED — THE WINDOW');
  wrapText(e.story, 440, 140, 400, 23, 16.5, '#f0e2c4');
  const rows = [
    ['Time', fmtTime(S.elapsed)],
    ['Hints used', String(S.hintsUsed)],
    ['Treasures', (has('keris') ? 'Keris Pusaka ✓  ' : '') + (has('coin') ? 'Old Coin ✓' : '') || '—'],
  ];
  rows.forEach(([k, v], i) => {
    text(k, 470, 262 + i * 34, 16.5, 'rgba(240,226,196,0.8)', 'left');
    text(v, 810, 262 + i * 34, 16.5, '#ffe9b8', 'right', undefined, 'bold');
  });
  text('SCORE', 640, 386, 15, '#c9a24d', 'center', undefined, 'bold');
  text(String(S.score), 640, 424, 52, '#ffd76a', 'center', undefined, 'bold');
  drawButton(520, 456, 240, 46, 'again', 'PLAY AGAIN', '#7a4a16', 18);
}

/* ================= HOTSPOTS & PUZZLE LOGIC ================= */
function hotspots() {
  const f = S.flags, list = [];
  const add = (id, x, y, w, h, label) => list.push({ id, x, y, w, h, label });
  add('keypad', 1192, 326, 56, 128, 'Keypad lock');
  if (!f.chainOff) add('padlock', 1074, 296, 104, 88, 'Padlock & chain');
  for (let i = 0; i < 5; i++) add('pot' + (i + 1), 897 + i * 26.5, 410, 27, 40, 'Bonang pot ' + (i + 1));
  if (!f.noteTaken) add('note', 590, 338, 64, 32, 'Burnt note');
  add('lamp', 526, 286, 60, 82, 'Kerosene lamp');
  add('drawer', 524, 382, 188, 64, 'Desk drawer');
  add('safe', 676, 384, 180, 136, 'Rotary-dial safe');
  add('clock', 558, 50, 180, 260, '13-number clock');
  add('mirror', 737, 55, 158, 238, 'Mirror');
  if (f.paintingMoved) {
    add('niche', 356, 90, 78, 120, 'Hidden niche');
    add('painting', 429, 74, 190, 152, 'Painting');
  } else add('painting', 357, 74, 190, 152, 'Crooked painting');
  add('calendar', 900, 72, 108, 150, 'Calendar · 1963');
  add('kentongan', 998, 284, 52, 134, 'Kentongan drum');
  add('door', 1046, 44, 146, 476, 'Locked door · 13');
  add('window', 40, 40, 262, 266, 'Barred window');
  add('underbed', 196, 466, 180, 32, 'Under the bed');
  add('bed', 52, 354, 340, 114, 'Bed');
  add('teapot', 636, 308, 88, 60, 'Teapot');
  add('radio', 812, 304, 76, 66, 'Old radio');
  add('chair', 442, 392, 80, 114, 'Chair');
  add('rug', 516, 468, 372, 50, 'Woven rug');
  return list;
}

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

function finishEnding(kind) {
  const base = kind === 'door' ? 1200 : 700;
  const bonus = (has('keris') ? 150 : 0) + (has('coin') ? 100 : 0);
  S.score = Math.max(100, base + bonus - Math.floor(S.elapsed / 2) - S.hintsUsed * 40);
  S.ending = {
    kind,
    story: kind === 'door'
      ? 'The keypad sighs green, the chain lies in the dust, and the teak door of Room 13 swings open. Dawn is breaking over the losmen courtyard. Behind you, the thirteen-number clock stops — one minute before 13:00.'
      : 'The last bar bends with a scream of iron. You slip through the window into the rain, down the wet tiles, and away into the dark street. Room 13 keeps its secrets — and most of your score.',
  };
  S.mode = 'ending'; S.overlay = null;
  AudioSys.chime(); if (kind === 'door') AudioSys.unlock();
  say(S.ending.story);
}

function doHotspot(id) {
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
        f.gamelanDone = true; give('coin'); AudioSys.pickup();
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
        f.drawerOpen = true; give('photo'); give('matchbox'); AudioSys.unlock();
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
        if (got.length) { AudioSys.pickup(); say('From the safe you take: ' + got.join(' and ') + '.'); }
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
        f.chainOff = true; AudioSys.unlock();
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
      say('A 1963 calendar, frozen in December. The 13th is circled in red, again and again, until the paper tore.');
      break;
    case 'kentongan':
      AudioSys.knock();
      S.knocks = (S.knocks || 0) + 1;
      if (S.knocks === 3) { setTimeout(() => AudioSys.knock(), 700); say('You knock the kentongan three times. From somewhere down the corridor… something knocks back. Once.'); }
      else say('The kentongan drum booms softly. In the old days it warned the village. Tonight it warns only you.');
      break;
    case 'window':
      if (f.barsPried >= 2) { finishEnding('window'); }
      else if (has('crowbar')) {
        f.barsPried++; AudioSys.creak(); AudioSys.noiseBurst(0.3, 500, 0.16);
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
    case 'bed': say('A teak bed with a batik blanket. Someone slept here in 1963 and never really left. The pillow hides only dust.'); break;
    case 'teapot': say(f.lampLit ? 'The enamel teapot is still warm. Someone made tea here recently. Someone… or something.' : 'A cold enamel teapot and one cup.'); break;
    case 'radio':
      AudioSys.noiseBurst(0.7, 1800, 0.05);
      say('Static, then — faintly — a gamelan broadcast from 1963, playing five notes over and over. It fades.');
      break;
    case 'chair': say('A chair with a batik cloth draped over it, as if its owner stepped out for one minute, sixty years ago.'); break;
    case 'rug': say('A woven rug, red as a warning. Nothing under it but floorboards and old rain stains.'); break;
  }
  S.selected = null;
  refreshObjective();
}

function examineItem(item) {
  if (item === 'photo') { S.flags.photoSeen = true; S.overlay = 'photo'; }
  else if (item === 'note') S.overlay = 'note';
  else say(ITEMS[item].name + ' — ' + ITEMS[item].desc);
  refreshObjective();
}

function startGame() {
  const keepMuted = AudioSys.muted;
  S = freshState(); S.mode = 'play'; AudioSys.muted = keepMuted;
  say(S.narration); refreshObjective();
}

function doButton(id) {
  AudioSys.init();
  if (id === 'start') { startGame(); AudioSys.knock(); return; }
  if (id === 'help') { S.overlay = 'help'; return; }
  if (id === 'close') { S.overlay = null; AudioSys.click(); return; }
  if (id === 'again') { const m = AudioSys.muted; S = freshState(); AudioSys.muted = m; return; }
  if (id === 'sound') { AudioSys.toggleMute(); return; }
  if (id === 'lang') { LANG = LANG === 'id' ? 'en' : 'id'; document.documentElement.lang = LANG; AudioSys.click(); return; }
  if (S.mode !== 'play') return;
  if (id === 'restart') { startGame(); return; }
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
    if (a === '-1' || a === '1') { S.dial = (S.dial + Number(a) + 40) % 40; AudioSys.click(); }
    else if (a === 'set') {
      if (S.dialSlots.length < 3) { S.dialSlots.push(S.dial); S.dialMsg = 'Set: ' + S.dialSlots.join(' · '); AudioSys.beep(true); }
    } else if (a === 'open') {
      if (S.dialSlots.join('-') === '7-13-21') {
        S.flags.safeOpen = true; S.overlay = null; AudioSys.unlock(); AudioSys.chime();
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
        S.flags.clockSolved = true; S.overlay = null; AudioSys.chime(); AudioSys.unlock();
        say('7:13. The clock chimes thirteen soft notes — and a compartment clicks open below the pendulum. Something brass glints inside.');
      } else { AudioSys.knock(); say('The clock ticks, unimpressed. ' + S.clockH + ':' + String(S.clockM).padStart(2, '0') + ' is not the moment it remembers.'); }
      refreshObjective(); return;
    }
    AudioSys.click(); return;
  }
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
  if (S.mode !== 'play' || S.overlay) return null;
  for (const h of hotspots()) if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) return h;
  return null;
}
canvas.addEventListener('pointermove', e => {
  const p = toLogical(e);
  S.hoverBtn = hitButton(p);
  S.hover = hitHotspot(p);
});
canvas.addEventListener('pointerdown', e => {
  const p = toLogical(e);
  const btn = hitButton(p);
  if (btn) { doButton(btn); return; }
  const h = hitHotspot(p);
  if (h) doHotspot(h.id);
});
addEventListener('keydown', e => {
  if (e.key === 'Escape') { S.overlay = null; return; }
  if (S.mode === 'title' && (e.key === 'Enter' || e.key === ' ')) { doButton('start'); return; }
  if (S.mode !== 'play') return;
  if (e.key === 'h' || e.key === 'H') doButton('hint');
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
  if (S.hover && S.mode === 'play' && !S.overlay) targets.push(S.hover);
  if (S.shotGlow && S.shotGlow.length) {
    for (const id of S.shotGlow) { const h = hotspots().find(x => x.id === id); if (h) targets.push(h); }
  }
  for (const h of targets) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,215,106,0.95)'; ctx.lineWidth = 2.6;
    ctx.shadowColor = 'rgba(255,190,80,0.8)'; ctx.shadowBlur = 12;
    rr(h.x + 2, h.y + 2, h.w - 4, h.h - 4, 10); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.font = 'bold 14px Georgia, serif';
    const tw = ctx.measureText(h.label).width + 22;
    const lx = Math.max(8, Math.min(W - tw - 8, h.x + h.w / 2 - tw / 2));
    const ly = h.y > 56 ? h.y - 34 : h.y + h.h + 8;
    ctx.fillStyle = 'rgba(20,12,4,0.88)'; rr(lx, ly, tw, 27, 13); ctx.fill();
    ctx.strokeStyle = 'rgba(216,178,94,0.85)'; ctx.lineWidth = 1.4; rr(lx, ly, tw, 27, 13); ctx.stroke();
    text(h.label, lx + tw / 2, ly + 14, 14, '#ffe9b8', 'center', undefined, 'bold');
    ctx.restore();
  }
}

let lastTs = 0;
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016); lastTs = ts;
  if (!S.freeze) {
    S.t += dt;
    if (S.mode === 'play') S.elapsed += dt;
    if (S.keypadShake > 0) S.keypadShake = Math.max(0, S.keypadShake - dt * 2.2);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#120b06'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (view.rot) ctx.setTransform(0, view.s, -view.s, 0, view.ox + view.s * H, view.oy);
  else ctx.setTransform(view.s, 0, 0, view.s, view.ox, view.oy);
  S.buttons = [];
  drawRoom();
  drawHoverGlow();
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
  if (S.mode === 'ending') drawEnding();
  drawButton(16, 12, 96, 38, 'lang', LANG === 'id' ? 'ID | EN' : 'EN | ID', 'rgba(58,44,28,0.92)', 15);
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
  S.freeze = true; S.t = 2.35;
  const midGame = () => {
    S.mode = 'play';
    f.paintingMoved = f.rustyKeyTaken = f.drawerOpen = f.lampLit = true;
    S.inventory = ['rustyKey', 'photo', 'matchbox'];
  };
  if (name === 'cover') {
    S.mode = 'title'; f.lampLit = true;
    S.inventory = ['rustyKey', 'photo', 'matchbox', 'brassKey'];
    S.narration = 'Rain hammers the roof of the old losmen. The door of Room 13 is locked — keypad, chain and padlock. The wall clock has thirteen numbers.';
    S.objective = 'Search the room. Something is hiding in plain sight.';
  } else if (name === 'room') {
    midGame();
    f.noteTaken = f.crowbarTaken = true; f.photoSeen = true;
    S.inventory = ['rustyKey', 'photo', 'matchbox', 'note', 'crowbar'];
    S.elapsed = 187;
    S.narration = 'Lamplight floods Room 13. Writing floats backwards in the mirror, the safe has no handle, and the clock is waiting for 7:13.';
    S.objective = 'The clock wants the time from the photo.';
    S.shotGlow = ['safe', 'clock', 'mirror'];
  } else if (name === 'keypad') {
    midGame();
    f.noteTaken = f.photoSeen = f.clockSolved = f.handleTaken = f.handleAttached = true;
    f.safeOpen = true; f.chainOff = true; f.mirrorSeen = true;
    S.inventory = ['rustyKey', 'photo', 'matchbox', 'note', 'brassKey', 'keris'];
    S.elapsed = 342; S.overlay = 'keypad'; S.keypadEntry = '19';
    S.narration = 'Chain off, safe open, keris in hand. One lock remains: four digits, a year written backwards.';
    S.objective = 'The keypad wants four digits — a year.';
  } else if (name === 'safe') {
    midGame();
    f.noteTaken = f.photoSeen = f.clockSolved = f.handleTaken = f.handleAttached = true;
    f.mirrorSeen = true;
    S.inventory = ['rustyKey', 'photo', 'matchbox', 'note'];
    S.elapsed = 264; S.overlay = 'safe'; S.dial = 13; S.dialSlots = [7, 13];
    S.dialMsg = 'Set: 7 · 13';
    S.narration = 'Hour · room · her age. The mirror still shows the year, backwards, in lamplight.';
    S.objective = 'Open the rotary-dial safe: hour · room · her age.';
  }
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

const params = new URLSearchParams(location.search);
document.documentElement.lang = LANG;
if (params.get('shot')) stageShot(params.get('shot'));
if (params.get('autotest')) autotest();
requestAnimationFrame(frame);
