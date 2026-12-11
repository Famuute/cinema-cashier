// ===================================================
// Aplikasi kasir tiket bioskop berbasis console (TypeScript)
// ===================================================

// library buat baca input dari keyboard (sinkron, jadi gampang dipakai di loop)
import * as readlineSync from "readline-sync";

// ---------- STRUKTUR DATA ----------

// bentuk data satu tiket (ini entitas utama program kita)
interface Ticket {
  id: string;            // kode unik tiket, contoh: TKT-001
  movieTitle: string;     // film yang ditonton
  studioType: string;   // Reguler / Sweetbox / VIP
  quantity: number;   // banyak tiket yang dibeli
  totalPrice: number;    // dihitung otomatis lewat calculateTotal()
  isPaid: boolean;   // true kalau sudah lunas
}

// ---------- FUNGSI ----------

// Fungsi 1: hitung total harga tiket, hasilnya berupa number
function calculateTotal(studioType: string, quantity: number): number {
  // kalau jumlah nggak masuk akal, langsung balikin 0
  if (quantity <= 0 || Number.isNaN(quantity)) {
    return 0;
  }

  // harga per tiket ditentukan dari jenis studio
  let ticketPrice: number;
  switch (studioType) {
    case "Reguler":
      ticketPrice = 35000;
      break;
    case "Sweetbox":
      ticketPrice = 50000;
      break;
    case "VIP":
      ticketPrice = 100000;
      break;
    default:
      // studio tidak dikenal
      return 0;
  }

  // total = harga satuan x jumlah tiket
  let total: number = ticketPrice * quantity;

  // beli 5 tiket atau lebih dapat diskon 10%
  if (quantity >= 5) {
    total -= total * 0.1;
  }

  return total;
}

// Fungsi 2: ubah angka jadi tulisan rupiah, contoh 35000 jadi "Rp35.000"
function formatRupiah(amount: number): string {
  return "Rp" + amount.toLocaleString("id-ID");
}

// Fungsi 3: cetak tampilan menu utama (nggak ngembaliin apa-apa, jadi void)
function showMenu(): void {
  console.log("=================================");
  console.log("        CINEMA CASHIER");
  console.log("=================================");
  console.log("1. Add ticket");
  console.log("2. View tickets");
  console.log("3. Edit ticket");
  console.log("4. Delete ticket");
  console.log("5. Search ticket");
  console.log("0. Exit");
  console.log("---------------------------------");
}

// Fungsi 4: cek apakah input menu valid (angka bulat 0 sampai 5), hasilnya true/false
function validateMenuChoice(input: string): boolean {
  // buang spasi di depan dan belakang
  const text: string = input.trim();

  // input kosong dianggap salah
  if (text === "") {
    return false;
  }

  // kalau bukan angka (misal huruf), dianggap salah
  const value: number = Number(text);
  if (Number.isNaN(value)) {
    return false;
  }

  // harus bulat dan ada di rentang menu
  return Number.isInteger(value) && value >= 0 && value <= 5;
}

// Fungsi 7: menyesuaikan teks agar tepat selebar kolom (dipotong jika terlalu panjang)
function formatCell(text: string, width: number): string {
  // jika teks lebih panjang dari kolom, potong dan beri tanda "..."
  if (text.length > width - 1) {
    return text.slice(0, width - 4) + "... ";
  }

  // jika lebih pendek, tambahkan spasi di kanan sampai selebar kolom
  return text.padEnd(width, " ");
}

// Fungsi 5: tampilkan semua tiket pakai perulangan
function showTicketList(tickets: Ticket[], title: string = "All Tickets"): void {
  // kalau datanya kosong, kasih pesan saja
  if (tickets.length === 0) {
    console.log("No ticket data yet.\n");
    return;
  }

  let totalIncome: number = 0; // dijumlahkan hanya dari tiket paid
  let paidCount: number = 0; //jumlah transaksi Paid

  // mencetak judul tabel
  console.log(`--- ${title} ---`);
  console.log(
    formatCell("No", 4) +
      formatCell("ID", 10) +
      formatCell("Movie Title", 24) +
      formatCell("Studio", 10) +
      formatCell("Qty", 5) +
      formatCell("Total", 13) +
      "Status"
  );
  console.log("-".repeat(80));

  // perulangan for biasa agar nomor urut baris bisa ditampilkan
  for (let i = 0; i < tickets.length; i++) {
    const ticket: Ticket = tickets[i];
    const status: string = ticket.isPaid ? "Paid" : "Not Paid";
    let note: string = "";

    // Cek apakah tiket belum dibayar
    if (!ticket.isPaid) {
      // Cek apakah tagihannya besar
      if (ticket.totalPrice > 100000) {
        note = " (Big bill!)";
      }
    }

    // mencetak satu baris tiket sesuai lebar kolom
    console.log(
      formatCell(String(i + 1), 4) +
        formatCell(ticket.id, 10) +
        formatCell(ticket.movieTitle, 24) +
        formatCell(ticket.studioType, 10) +
        formatCell(String(ticket.quantity), 5) +
        formatCell(formatRupiah(ticket.totalPrice), 13) +
        status +
        note
    );

    if (ticket.isPaid) {
      totalIncome += ticket.totalPrice; // tambahkan ke total
      paidCount++; // hitung transaksi yang sudah lunas
    }
  }

  const totalTickets: number = tickets.reduce(
    (total, ticket) => total + ticket.quantity, 0
  );

  const notPaidCount: number = tickets.length - paidCount;

  // mencetak ringkasan di bawah tabel
  console.log("-".repeat(80));
  console.log(`Total transactions       : ${tickets.length}`);
  console.log(`Paid transactions        : ${paidCount}`);
  console.log(`Not Paid transactions    : ${notPaidCount}`);
  console.log(`Total tickets            : ${totalTickets}`);
  console.log(`Total Income(Paid)       : ${formatRupiah(totalIncome)}\n`);
}

// Fungsi 8: menampilkan detail lengkap satu tiket
function showTicketDetail(ticket: Ticket): void {
  console.log("--- Ticket Detail ---");
  console.log(`ID           : ${ticket.id}`);
  console.log(`Movie Title  : ${ticket.movieTitle}`);
  console.log(`Studio       : ${ticket.studioType}`);
  console.log(`Quantity     : ${ticket.quantity} tickets`);
  console.log(`Total Price  : ${formatRupiah(ticket.totalPrice)}`);
  console.log(`Status       : ${ticket.isPaid ? "Paid" : "Not Paid"}\n`);
}

// Fungsi 9: mencari satu tiket berdasarkan ID, hasilnya tiket atau undefined jika tidak ada
function findTicketById(tickets: Ticket[], id: string): Ticket | undefined {
  // ID dirapikan dan diubah ke huruf besar agar pencarian tidak peka huruf besar/kecil
  const keyword: string = id.trim().toUpperCase();

  // find mengembalikan tiket pertama yang cocok
  return tickets.find((ticket) => ticket.id === keyword);
}

// Fungsi 10: membaca satu tiket berdasarkan ID yang diinput kasir (Read - detail)
function readTicketById(tickets: Ticket[]): void {
  // jika data masih kosong, tidak perlu meminta ID
  if (tickets.length === 0) {
    console.log("No ticket data yet.\n");
    return;
  }

  const id: string = readlineSync.question("Enter ticket ID (example: TKT-001): ");

  // ID yang kosong ditolak
  if (id.trim() === "") {
    console.log("ID cannot be empty!\n");
    return;
  }

  // mencari tiket berdasarkan ID
  const ticket: Ticket | undefined = findTicketById(tickets, id);

  // jika tidak ditemukan, tampilkan pesan
  if (ticket === undefined) {
    console.log(`Ticket with ID ${id.trim().toUpperCase()} was not found.\n`);
    return;
  }

  // jika ditemukan, tampilkan detailnya
  showTicketDetail(ticket);
}

// Fungsi 11: menampilkan submenu Read dan menjalankan pilihannya sampai pengguna kembali
function showReadMenu(tickets: Ticket[]): void {
  let isBack: boolean = false; // selama false, submenu terus ditampilkan

  // perulangan submenu: berhenti jika pengguna memilih 0 (kembali)
  while (!isBack) {
    console.log("--- View Tickets ---");
    console.log("1. All tickets");
    console.log("2. Ticket detail by ID");
    console.log("0. Back to main menu");
    const input: string = readlineSync.question("Choose (0-2): ").trim();

    // menjalankan fitur Read sesuai pilihan submenu
    switch (input) {
      case "1":
        // tampilkan semua tiket
        showTicketList(tickets);
        break;
      case "2":
        // tampilkan detail satu tiket berdasarkan ID
        readTicketById(tickets);
        break;
      case "0":
        isBack = true; // perulangan submenu berhenti
        console.log("");
        break;
      default:
        // input selain 0, 1, atau 2 ditolak
        console.log("Invalid input! Enter a number between 0 and 2.\n");
        break;
    }
  }
}

// Fungsi 6: tambah tiket baru (create)
function addTicket(tickets: Ticket[]): void {
  console.log("--- Add new Ticket ---");

  // ID baru = nomor terbesar +1
  let largestNumber: number = 0;
  for (const t of tickets) {
    largestNumber = Math.max(largestNumber, Number(t.id.replace("TKT-", "")));
  }
  const newId: string = "TKT-" + String(largestNumber + 1).padStart(3, "0");

  // judul film, ulangi sampai terisi
  let title: string;
  do {
    title = readlineSync.question("Movie title: ").trim();
    if (title === "") {
      console.log("Title cannot be empty!");
    }
  } while (title === "");

  // studio, pilih 1-3
  const studioList: string[] = ["Reguler", "Sweetbox", "VIP"];
  let studio: string = "";
  do {
    const choice: number = Number(readlineSync.question("Studio (1 Reguler, 2 Sweetbox, 3 VIP): "));
    studio = studioList[choice - 1] || "";
    if (studio === "") {
      console.log("Choose 1, 2, or 3!");
    }
  } while (studio === "");

  // jumlah ticket, dicek bertahap: angka, bulat, lebih dari 0
  let quantity: number = 0;
  do {
    const value: number = Number(readlineSync.question("Number of tickets: "));
    if (!Number.isNaN(value)) {
      if (Number.isInteger(value)) {
        if (value > 0) {
          quantity = value;
        } else {
          console.log("Must be greater than 0!");
        }
      } else {
        console.log("Must be a whole number!");
      }
    } else {
      console.log("Must be a number!");
    }
  } while (quantity === 0);

  // sudah bayar, y atau n
  let answer: string;
  let isAnswerValid: boolean;
  do {
    answer = readlineSync.question("Already paid? (y/n): ").trim().toLowerCase();
    isAnswerValid = answer === "y" || answer === "n";
    if (!isAnswerValid) {
      console.log("Answer y or n!");
    }
  } while (!isAnswerValid);

  // simpan tiket baru
  const newTicket: Ticket = {
    id: newId,
    movieTitle: title,
    studioType: studio,
    quantity: quantity,
    totalPrice: calculateTotal(studio, quantity),
    isPaid: answer === "y",
  };
  tickets.push(newTicket);
  console.log(`Ticket added! ID: ${newId}, Total: ${formatRupiah(newTicket.totalPrice)}\n`);
}

// Fungsi untuk mengedit data tiket berdasarkan ID, field bisa dilewati dengan tekan Enter
function editTicket(tickets: Ticket[]) : void {
  console.log("--- Edit Ticket ---")

  // Kalau belum ada data sama sekali, tidak ada yang bisa diedit, dan keluar dari fungsi
  if (tickets.length === 0) {
    console.log("No ticket data yet.\n")
    return
  }

  // Ketik id tiket yang mau diubah
  const id: string = readlineSync.question("Enter ticket ID to edit (example: TKT-001): ")

  // trim() buat buang spasi di pinggir, kalau hasilnya kosong id ditolak dan fungsi berhenti
  if (id.trim() === "") {
    console.log("ID cannot be empty!\n")
    return
  }

    const ticket: Ticket | undefined = findTicketById(tickets, id);

    // jika undefined maka id tidak cocok dengan tiket manapun, akan muncul pesan lalu berhenti
    if (ticket === undefined) {
    console.log(`Ticket with ID ${id.trim().toUpperCase()} was not found.\n`)
    return
  }

  // untuk menampilkan data lama agar kasir bisa melihat data apa yang diubah
  console.log("Current data:")
  showTicketDetail(ticket)
  console.log("Press Enter on any field to keep its current value.\n")

  // ----- FIELD 1: judul film -----

  // tampilkan nilai lama di dalam kurung untuk petunjuk, lalu baca input baru
  const newTitle: string = readlineSync
    .question(`Movie title [${ticket.movieTitle}]: `)
    .trim()

  // jika kosong dilewati dan nilai lama tetap dipakai
  if (newTitle !== "") {
    ticket.movieTitle = newTitle
  }

  // ----- FIELD 2: jenis studio -----

  // daftar studio yang valid, urutannya sesuai nomor pilihan 1 sampai 3
  const studioList: string[] = ["Reguler", "Sweetbox", "VIP"]
  let isStudioDone: boolean = false // jika input salah, pertanyaan studio diulang

  // ulangi sampai kasir memilih studio yang valid atau mengosongkan input
  while (!isStudioDone) {
    // baca input pilihan studio dan tampilkan studio lama sebagai petunjuk
    const studioInput: string = readlineSync
      .question(`Studio (1 Reguler, 2 Sweetbox, 3 VIP) [${ticket.studioType}]: `)
      .trim()

    // input kosong = skip, jadi tetap dengan studio lama
    if (studioInput === "") {
      isStudioDone = true
    } else {
      // ubah teks menjadi angka, lalu ambil studio dari daftar
      // jika nomor di luar 1-3 atau bukan angka, hasilnya undefined sehingga jadi "" lewat tanda ||
      const selectedStudio: string = studioList[Number(studioInput) - 1] || ""

      if (selectedStudio === "") {
        // jika pilihan tidak valid tampilkan pesan, perulangan jalan lagi
        console.log("Choose 1, 2, or 3!")
      } else {
        // jika pilihan valid maka simpan studio baru
        ticket.studioType = selectedStudio
        isStudioDone = true
      }
    }
  }

  // ----- FIELD 3: jumlah tiket -----

  let isQuantityDone: boolean = false; // selama false, pertanyaan jumlah diulang

  // ulangi sampai jumlah valid atau kosong
  while (!isQuantityDone) {
    // baca input jumlah dan tampilkan jumlah lama sebagai petunjuk
    const quantityInput: string = readlineSync
      .question(`Number of tickets [${ticket.quantity}]: `)
      .trim()

    // input kosong harus dicek lebih dulu karena Number("") bernilai 0 dan akan salah dibaca sebagai angka
    if (quantityInput === "") {
      isQuantityDone = true // skip, jumlah lama tetap dipakai
    } else {
      const value: number = Number(quantityInput) // ubah teks menjadi angka

      // validasi bertahap sama seperti saat menambah tiket: angka, bulat, lebih dari 0
      if (Number.isNaN(value)) {
        console.log("Must be a number!")
      } else if (!Number.isInteger(value)) {
        console.log("Must be a whole number!")
      } else if (value <= 0) {
        console.log("Must be greater than 0!")
      } else {
        // jika semua validasi lolos maka jumlah baru akan disimpan
        ticket.quantity = value
        isQuantityDone = true
      }
    }
  }

  // ----- FIELD 4: status pembayaran -----

  // status lama ditampilkan sebagai petunjuk
  const oldPaid: string = ticket.isPaid ? "y" : "n"
  let isPaidDone: boolean = false // selama false, pertanyaan status diulang

  // ulangi sampai jawaban valid (y/n) atau kosong
  while (!isPaidDone) {
    // baca jawaban, buang spasi, dan ubah ke huruf kecil agar "Y" dan "y" dianggap sama
    const paidInput: string = readlineSync
      .question(`Already paid? (y/n) [${oldPaid}]: `)
      .trim()
      .toLowerCase()

    if (paidInput === "") {
      isPaidDone = true; // skip, status lama tetap dipakai
    } else if (paidInput === "y" || paidInput === "n") {
      ticket.isPaid = paidInput === "y" // true jika "y", false jika "n"
      isPaidDone = true
    } else {
      console.log("Answer y or n!") // jawaban selain y/n ditolak dan akan tanya lagi
    }
  }

  // ----- HITUNG ULANG TOTAL -----

  // karena studio atau jumlah mungkin berubah, jadi totalPrice dihitung ulang agar selalu konsisten
  ticket.totalPrice = calculateTotal(ticket.studioType, ticket.quantity)

  // tampilkan data terbaru sebagai konfirmasi bahwa perubahan sudah tersimpan
  // (objek ticket berasal dari array, jadi mengubahnya otomatis mengubah data di array)
  console.log("\nTicket updated!")
  showTicketDetail(ticket)
}

// Fungsi untuk menghapus tiket berdasarkan id-nya, dengan konfirmasi (y/n)
function deleteTicket (tickets: Ticket[]) : void {
  console.log("---Delete Ticket---")

  // Kalau belum ada data sama sekali, tidak ada yang bisa dihapus, dan keluar dari fungsi
  if (tickets.length === 0) {
    console.log("No ticket data yet.\n")
    return
  }

  // minta kasir untuk menginput ID
  const id: string = readlineSync.question("Enter ticket ID to delete (example: TKT-001): ")

  if (id.trim() === "") {
    console.log("ID cannot be empty!\n")
    return
  }

  const keyword: string = id.trim().toUpperCase()

  // findIndex mengembalikan posisi (indeks) tiket pertama yang cocok, atau -1 jika tidak ada
  // indeks dibutuhkan karena splice bekerja berdasarkan posisi, bukan berdasarkan objek
  const index: number = tickets.findIndex((ticket) => ticket.id === keyword)

  // -1 berarti id tidak ada, kemudian ada pesan
  if (index === -1) {
    console.log(`Ticket with ID ${keyword} was not found. No data was deleted.\n`)
    return
  }

  // ambil tiket yang mau dihapus lewat indeksnya agar detailnya bisa ditampilkan sebelum konfirmasi
  const ticket: Ticket = tickets[index]

  // tampilkan data tiket supaya yakin tiket yang dipilih sudah benar
  console.log("Ticket to be deleted:")
  showTicketDetail(ticket)

  // ----- KONFIRMASI -----

  let answer: string // menyimpan jawaban konfirmasi dari kasir
  let isAnswerValid: boolean // true jika jawaban adalah y/n

  // ulangi pertanyaan sampai kasir menjawab y/n
  do {
    // baca jawaban, buang spasi, dan ubah ke huruf kecil agar "Y" dan "y" dianggap sama
    answer = readlineSync
      .question(`Are you sure you want to delete ${ticket.id}? (y/n): `)
      .trim()
      .toLowerCase()

    // jawaban dianggap valid hanya jika persis "y" atau "n"
    isAnswerValid = answer === "y" || answer === "n"

    // jika jawaban tidak valid, beri tahu kasir lalu mengulang pertanyaan
    if (!isAnswerValid) {
      console.log("Answer y or n!")
    }
  } while (!isAnswerValid)

  // jika kasir menjawab "n", penghapusan dibatalkan dan data tetap utuh
  if (answer === "n") {
    console.log("Delete cancelled. The ticket was not deleted.\n")
    return
  }

  // ----- HAPUS DATA -----

  // splice(index, 1) membuang 1 elemen pada posisi index langsung dari array asli
  tickets.splice(index, 1)

  // tampilkan konfirmasi berhasil dan sisa jumlah tiket yang ada di array
  console.log(`Ticket ${ticket.id} deleted successfully. Remaining tickets: ${tickets.length}\n`)
}


// Fungsi untuk meminta pilihan angka 0 sampai max, diulang sampai input valid
function askChoice(question: string, max: number): number {
  let choice: number = -1; // -1 berarti belum ada pilihan yang valid

  // ulangi sampai pilihan berupa bilangan bulat di rentang 0 sampai max
  while (choice === -1) {
    const input: string = readlineSync.question(question).trim();
    const value: number = Number(input);

    // input kosong dicek lebih dulu karena Number("") bernilai 0
    if (input === "" || Number.isNaN(value) || !Number.isInteger(value) || value < 0 || value > max) {
      console.log(`Invalid input! Enter a number between 0 and ${max}.`);
    } else {
      choice = value;
    }
  }

  return choice;
}

// Fungsi untuk memeriksa apakah satu tiket cocok dengan semua kriteria pencarian
function matchesSearch(ticket: Ticket, keyword: string, studio: string, statusChoice: number): boolean {
  // keyword (sudah huruf kecil) dicari di judul film dan ID, kosong berarti semua cocok
  const isKeywordMatch: boolean =
    keyword === "" ||
    ticket.movieTitle.toLowerCase().includes(keyword) ||
    ticket.id.toLowerCase().includes(keyword);

  // filter studio: teks kosong berarti semua studio
  const isStudioMatch: boolean = studio === "" || ticket.studioType === studio;

  // filter status: 0 = semua, 1 = sudah dibayar, 2 = belum dibayar
  let isStatusMatch: boolean = true;
  if (statusChoice === 1) {
    isStatusMatch = ticket.isPaid;
  } else if (statusChoice === 2) {
    isStatusMatch = !ticket.isPaid;
  }

  // tiket cocok hanya jika ketiga kriteria terpenuhi
  return isKeywordMatch && isStudioMatch && isStatusMatch;
}

// Fungsi untuk mencari tiket berdasarkan keyword (tidak peka huruf besar/kecil) dan filter studio serta status
function searchTickets(tickets: Ticket[]): void {
  console.log("--- Search Ticket ---");

  // kalau belum ada data sama sekali, tidak ada yang bisa dicari
  if (tickets.length === 0) {
    console.log("No ticket data yet.\n");
    return;
  }

  // keyword boleh dikosongkan (Enter) jika hanya ingin memakai filter
  const keyword: string = readlineSync
    .question("Keyword (movie title or ID, press Enter to skip): ")
    .trim()
    .toLowerCase();

  // filter 1: jenis studio, 0 berarti semua studio
  const studioList: string[] = ["Reguler", "Sweetbox", "VIP"];
  const studioChoice: number = askChoice("Studio filter (0 All, 1 Reguler, 2 Sweetbox, 3 VIP): ", 3);
  const studio: string = studioChoice === 0 ? "" : studioList[studioChoice - 1];

  // filter 2: status pembayaran, 0 berarti semua status
  const statusChoice: number = askChoice("Status filter (0 All, 1 Paid, 2 Not Paid): ", 2);

  // filter menyaring array dan menghasilkan array baru berisi tiket yang cocok saja
  const results: Ticket[] = tickets.filter((ticket) =>
    matchesSearch(ticket, keyword, studio, statusChoice)
  );

  // jika tidak ada yang cocok, tampilkan pesan lalu berhenti
  if (results.length === 0) {
    console.log("No tickets matched your search.\n");
    return;
  }

  // tampilkan jumlah hasil lalu daftar tiket yang cocok
  console.log(`\nFound ${results.length} ticket(s).`);
  showTicketList(results, "Search Results");
}

// ---------- DATA ----------

// penyimpanan data di memori (array), awalnya kosong dan hilang saat program berhenti
const ticketList: Ticket[] = []

// ---------- PROGRAM UTAMA ----------

function main(): void {
  let isRunning: boolean = true; // selama true, menu terus muncul

  // loop menu: berhenti kalau user pilih 0
  while (isRunning) {
    showMenu();
    const input: string = readlineSync.question("Choose menu (0-5): ")

    // kalau input salah, kasih pesan lalu ulang menu (nggak crash)
    if (!validateMenuChoice(input)) {
      console.log("Invalid input! Enter a number between 0 and 5.\n")
      continue
    }

    const choice: number = Number(input.trim());

    // jalankan sesuai menu yang dipilih
    switch (choice) {
      case 1:
        addTicket(ticketList);
        break;
      case 2:
        // Read: buka submenu (semua tiket / detail berdasarkan ID)
        showReadMenu(ticketList);
        break;
      case 3:
        editTicket(ticketList)
        break;
      case 4:
        deleteTicket(ticketList)
        break;
      case 5:
        searchTickets(ticketList)
        break;
      case 0:
        console.log("Thank you, see you later!");
        isRunning = false; // loop berhenti
        break;
      default:
        // menu belum diimplementasikan, kasih pesan saja
        console.log("The menu is not yet available.\n");
        break;
    }
  }
}

// jalankan program
main();
