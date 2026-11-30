// ===================================================
// CinemaCashier - Progress 2: kerangka menu utama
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
  console.log("2. All tickets");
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

// Fungsi 5: tampilkan semua tiket pakai perulangan
function showTicketList(tickets: Ticket[]): void {
  // kalau datanya kosong, kasih pesan saja
  if (tickets.length === 0) {
    console.log("No ticket data yet.\n");
    return;
  }

  let totalIncome: number = 0; // dijumlahkan sambil looping

  for (const ticket of tickets) {
    const status: string = ticket.isPaid ? "Paid" : "Not Paid";
    let note: string = "";

    // Cek apakah tiket belum dibayar
    if (!ticket.isPaid) {
      // Cek apakah tagihannya besar
      if (ticket.totalPrice > 100000) {
        note = " (Big bill!)";
      }
    }

    console.log(
      `${ticket.id} | ${ticket.movieTitle} | ${ticket.studioType} | ` +
        `${ticket.quantity} tickets | ${formatRupiah(ticket.totalPrice)} | ${status}${note}`
    );
    totalIncome += ticket.totalPrice; // tambahkan ke total
  }

  console.log(`\nTotal Income: ${formatRupiah(totalIncome)}\n`);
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


// 5 data contoh supaya menu "lihat" ada isinya
const ticketList: Ticket[] = [
  { id: "TKT-001", movieTitle: "Laskar Pelangi", studioType: "Reguler", quantity: 2, totalPrice: calculateTotal("Reguler", 2), isPaid: true },
  { id: "TKT-002", movieTitle: "Pengabdi Setan", studioType: "VIP", quantity: 1, totalPrice: calculateTotal("VIP", 1), isPaid: true },
  { id: "TKT-003", movieTitle: "Dilan 1990", studioType: "Sweetbox", quantity: 2, totalPrice: calculateTotal("Sweetbox", 2), isPaid: false },
  { id: "TKT-004", movieTitle: "Kuntilanak", studioType: "Reguler", quantity: 5, totalPrice: calculateTotal("Reguler", 5), isPaid: true },
  { id: "TKT-005", movieTitle: "Warkop DKI", studioType: "VIP", quantity: 3, totalPrice: calculateTotal("VIP", 3), isPaid: false },
];

// ---------- PROGRAM UTAMA ----------

function main(): void {
  let isRunning: boolean = true; // selama true, menu terus muncul

  // loop menu: berhenti kalau user pilih 0
  while (isRunning) {
    showMenu();
    const input: string = readlineSync.question("Choose menu (0-5): ");

    // kalau input salah, kasih pesan lalu ulang menu (nggak crash)
    if (!validateMenuChoice(input)) {
      console.log("Invalid input! Enter a number between 0 and 5.\n");
      continue;
    }

    const choice: number = Number(input.trim());

    // jalankan sesuai menu yang dipilih
    switch (choice) {
      default:
        // menu belum diimplementasikan, kasih pesan saja
        console.log("The menu is not yet available.\n");
        break;
      case 1:
        addTicket(ticketList);
        break;
      case 2:
        showTicketList(ticketList);
        break;
      case 3:
        console.log("The ticket modification feature is not yet available (Progress 5).\n");
        break;
      case 4:
        console.log("The delete ticket feature is not yet available (Progress 5).\n");
        break;
      case 5:
        console.log("The ticket search feature is not yet available (Progress 6).\n");
        break;
      case 0:
        console.log("Thank you, see you later!");
        isRunning = false; // loop berhenti
        break;
    }
  }
}

// jalankan program
main();