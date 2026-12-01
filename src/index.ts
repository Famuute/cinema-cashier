// ===================================================
// Aplikasi kasir tiket bioskop berbasis console (TypeScript)
// ===================================================

// mengimpor library untuk membaca input dari keyboard secara sinkron
import * as readlineSync from "readline-sync";

// ---------- STRUKTUR DATA ----------

// bentuk data satu tiket (entitas utama program)
interface Ticket {
  id: string;           // kode unik tiket, contoh: TKT-001
  movieTitle: string;   // judul film yang ditonton
  studioType: string;   // jenis studio: Reguler / Sweetbox / VIP
  quantity: number;     // jumlah tiket yang dibeli
  totalPrice: number;   // total harga, dihitung otomatis oleh calculateTotal()
  isPaid: boolean;      // true jika sudah lunas
}

// ---------- FUNGSI ----------

// Fungsi 1: menghitung total harga tiket, mengembalikan number
function calculateTotal(studioType: string, quantity: number): number {
  // jika jumlah tidak valid, langsung kembalikan 0
  if (quantity <= 0 || Number.isNaN(quantity)) {
    return 0;
  }

  // harga per tiket ditentukan berdasarkan jenis studio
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
      // jenis studio tidak dikenal
      return 0;
  }

  // total = harga satuan x jumlah tiket
  let total: number = ticketPrice * quantity;

  // pembelian 5 tiket atau lebih mendapat diskon 10%
  if (quantity >= 5) {
    total -= total * 0.1;
  }

  return total;
}

// Fungsi 2: mengubah angka menjadi format rupiah, contoh 35000 menjadi "Rp35.000"
function formatRupiah(amount: number): string {
  return "Rp" + amount.toLocaleString("id-ID");
}

// Fungsi 3: mencetak tampilan menu utama (tanpa nilai balik, sehingga void)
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

// Fungsi 4: memeriksa apakah input menu valid (angka bulat 0 sampai 5), hasilnya true/false
function validateMenuChoice(input: string): boolean {
  // menghapus spasi di awal dan akhir input
  const text: string = input.trim();

  // input kosong dianggap tidak valid
  if (text === "") {
    return false;
  }

  // jika bukan angka (misalnya huruf), dianggap tidak valid
  const value: number = Number(text);
  if (Number.isNaN(value)) {
    return false;
  }

  // harus bilangan bulat dan berada di rentang menu
  return Number.isInteger(value) && value >= 0 && value <= 5;
}

// Fungsi 5: menyesuaikan teks agar tepat selebar kolom (dipotong jika terlalu panjang)
function formatCell(text: string, width: number): string {
  // jika teks lebih panjang dari kolom, potong dan beri tanda "..."
  if (text.length > width - 1) {
    return text.slice(0, width - 4) + "... ";
  }

  // jika lebih pendek, tambahkan spasi di kanan sampai selebar kolom
  return text.padEnd(width, " ");
}

// Fungsi 6: menampilkan semua tiket dalam bentuk tabel (Read - semua data)
function showTicketList(tickets: Ticket[]): void {
  // jika data masih kosong, tampilkan pesan lalu berhenti
  if (tickets.length === 0) {
    console.log("No ticket data yet.\n");
    return;
  }

  let totalIncome: number = 0; // dijumlahkan sambil perulangan berjalan

  // mencetak judul tabel
  console.log("--- All Tickets ---");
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

    // memeriksa apakah tiket belum dibayar
    if (!ticket.isPaid) {
      // memeriksa apakah tagihannya besar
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
    totalIncome += ticket.totalPrice; // menambahkan ke total pendapatan
  }

  // mencetak ringkasan di bawah tabel
  console.log("-".repeat(80));
  console.log(`Total tickets: ${tickets.length}`);
  console.log(`Total Income: ${formatRupiah(totalIncome)}\n`);
}

// Fungsi 7: menampilkan detail lengkap satu tiket
function showTicketDetail(ticket: Ticket): void {
  console.log("--- Ticket Detail ---");
  console.log(`ID           : ${ticket.id}`);
  console.log(`Movie Title  : ${ticket.movieTitle}`);
  console.log(`Studio       : ${ticket.studioType}`);
  console.log(`Quantity     : ${ticket.quantity} tickets`);
  console.log(`Total Price  : ${formatRupiah(ticket.totalPrice)}`);
  console.log(`Status       : ${ticket.isPaid ? "Paid" : "Not Paid"}\n`);
}

// Fungsi 8: mencari satu tiket berdasarkan ID, hasilnya tiket atau undefined jika tidak ada
function findTicketById(tickets: Ticket[], id: string): Ticket | undefined {
  // ID dirapikan dan diubah ke huruf besar agar pencarian tidak peka huruf besar/kecil
  const keyword: string = id.trim().toUpperCase();

  // find mengembalikan tiket pertama yang cocok
  return tickets.find((ticket) => ticket.id === keyword);
}

// Fungsi 9: membaca satu tiket berdasarkan ID yang diinput kasir (Read - detail)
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

// Fungsi 10: menampilkan submenu Read dan menjalankan pilihannya sampai pengguna kembali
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

// Fungsi 11: menambah tiket baru (Create)
function addTicket(tickets: Ticket[]): void {
  console.log("--- Add new Ticket ---");

  // ID baru = nomor terbesar yang ada + 1
  let largestNumber: number = 0;
  for (const t of tickets) {
    largestNumber = Math.max(largestNumber, Number(t.id.replace("TKT-", "")));
  }
  const newId: string = "TKT-" + String(largestNumber + 1).padStart(3, "0");

  // judul film, diulang sampai terisi
  let title: string;
  do {
    title = readlineSync.question("Movie title: ").trim();
    if (title === "") {
      console.log("Title cannot be empty!");
    }
  } while (title === "");

  // jenis studio, pilih 1 sampai 3
  const studioList: string[] = ["Reguler", "Sweetbox", "VIP"];
  let studio: string = "";
  do {
    const choice: number = Number(readlineSync.question("Studio (1 Reguler, 2 Sweetbox, 3 VIP): "));
    studio = studioList[choice - 1] || "";
    if (studio === "") {
      console.log("Choose 1, 2, or 3!");
    }
  } while (studio === "");

  // jumlah tiket, diperiksa bertahap: angka, bulat, lebih dari 0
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

  // status pembayaran, jawab y atau n
  let answer: string;
  let isAnswerValid: boolean;
  do {
    answer = readlineSync.question("Already paid? (y/n): ").trim().toLowerCase();
    isAnswerValid = answer === "y" || answer === "n";
    if (!isAnswerValid) {
      console.log("Answer y or n!");
    }
  } while (!isAnswerValid);

  // menyusun objek tiket baru
  const newTicket: Ticket = {
    id: newId,
    movieTitle: title,
    studioType: studio,
    quantity: quantity,
    totalPrice: calculateTotal(studio, quantity),
    isPaid: answer === "y",
  };

  // menyimpan tiket baru ke array
  tickets.push(newTicket);
  console.log(`Ticket added! ID: ${newId}, Total: ${formatRupiah(newTicket.totalPrice)}\n`);
}

// ---------- DATA ----------

// penyimpanan data di memori (array), awalnya kosong dan hilang saat program berhenti
const ticketList: Ticket[] = [];

// ---------- PROGRAM UTAMA ----------

function main(): void {
  let isRunning: boolean = true; // selama true, menu terus ditampilkan

  // perulangan menu: berhenti jika pengguna memilih 0
  while (isRunning) {
    showMenu();
    const input: string = readlineSync.question("Choose menu (0-5): ");

    // jika input tidak valid, tampilkan pesan lalu ulangi menu (program tidak berhenti)
    if (!validateMenuChoice(input)) {
      console.log("Invalid input! Enter a number between 0 and 5.\n");
      continue;
    }

    const choice: number = Number(input.trim());

    // menjalankan fitur sesuai menu yang dipilih
    switch (choice) {
      case 1:
        // Create: tambah tiket baru
        addTicket(ticketList);
        break;
      case 2:
        // Read: buka submenu (semua tiket / detail berdasarkan ID)
        showReadMenu(ticketList);
        break;
      case 3:
        console.log("The edit ticket feature is not yet available (Progress 5).\n");
        break;
      case 4:
        console.log("The delete ticket feature is not yet available (Progress 5).\n");
        break;
      case 5:
        console.log("The search ticket feature is not yet available (Progress 6).\n");
        break;
      case 0:
        console.log("Thank you, see you later!");
        isRunning = false; // perulangan berhenti
        break;
      default:
        // pengaman untuk nilai yang tidak tertangani
        console.log("The menu is not yet available.\n");
        break;
    }
  }
}

// menjalankan program
main();