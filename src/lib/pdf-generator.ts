import QRCode from "qrcode";
import PDFKit from "pdfkit";

export interface TicketData {
  id: string;
  qrCode: string;
  eventTitle: string;
  eventDate: Date;
  eventLocation: string;
  eventPrice: string;
  attendeeFirstName?: string;
  attendeeLastName?: string;
  logeType?: "GOLD" | "DIAMOND" | null;
}

export async function generateTicketPDF(ticket: TicketData): Promise<Buffer> {
  return new Promise(async (resolve, reject) => {
    try {
      console.log("📄 Generating PDF for ticket:", ticket.id);
      
      // Generate QR code as data URL
      console.log("📄 Generating QR code...");
      const qrCodeDataUrl = await QRCode.toDataURL(ticket.qrCode, {
        width: 250,
        margin: 1,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      });
      console.log("✅ QR code generated");

      // Create PDF document
      console.log("📄 Creating PDF document...");
      const doc = new PDFKit({
        size: "A4",
        margin: 60,
      });

      const chunks: Buffer[] = [];

      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => {
        console.log("✅ PDF document generated successfully");
        resolve(Buffer.concat(chunks));
      });
      doc.on("error", (err) => {
        console.error("❌ PDF generation error:", err);
        reject(err);
      });

      // Set background to black
      doc.rect(0, 0, doc.page.width, doc.page.height).fill("#000000");

      // Title
      doc
        .font("Helvetica")
        .fontSize(32)
        .fillColor("#FFFFFF")
        .text("BILET WSTĘPU", { align: "center", characterSpacing: 8 });

      doc.moveDown(1.5);

      // Event title
      doc
        .font("Helvetica")
        .fontSize(24)
        .fillColor("#FFFFFF")
        .text(ticket.eventTitle, { align: "center" });

      // Loge type if exists
      if (ticket.logeType) {
        doc.moveDown(0.3);
        const logeColor = ticket.logeType === "GOLD" ? "#FFD700" : "#9370DB";
        doc
          .font("Helvetica")
          .fontSize(16)
          .fillColor(logeColor)
          .text(`Loża ${ticket.logeType}`, { align: "center" });
      }

      doc.moveDown(2);

      // QR Code
      const qrX = (doc.page.width - 250) / 2;
      doc.image(qrCodeDataUrl, qrX, doc.y, {
        width: 250,
        height: 250,
      });

      doc.moveDown(18);

      // Event details
      const eventDate = new Date(ticket.eventDate);
      const formattedDate = eventDate.toLocaleDateString("pl-PL", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
      const formattedTime = eventDate.toLocaleTimeString("pl-PL", {
        hour: "2-digit",
        minute: "2-digit",
      });

      const leftMargin = 60;
      const lineHeight = 30;
      let currentY = doc.y;

      if (ticket.attendeeFirstName && ticket.attendeeLastName) {
        doc
          .font("Helvetica")
          .fontSize(16)
          .fillColor("#999999")
          .text("Należy do: ", leftMargin, currentY, { continued: true })
          .fillColor("#FFFFFF")
          .text(`${ticket.attendeeFirstName} ${ticket.attendeeLastName}`);
        currentY += lineHeight;
      }

      doc
        .font("Helvetica")
        .fontSize(16)
        .fillColor("#999999")
        .text("Data: ", leftMargin, currentY, { continued: true })
        .fillColor("#FFFFFF")
        .text(formattedDate);
      currentY += lineHeight;

      doc
        .font("Helvetica")
        .fontSize(16)
        .fillColor("#999999")
        .text("Godzina: ", leftMargin, currentY, { continued: true })
        .fillColor("#FFFFFF")
        .text(formattedTime);
      currentY += lineHeight;

      doc
        .font("Helvetica")
        .fontSize(16)
        .fillColor("#999999")
        .text("Miejsce: ", leftMargin, currentY, { continued: true })
        .fillColor("#FFFFFF")
        .text(ticket.eventLocation);
      currentY += lineHeight;

      doc
        .font("Helvetica")
        .fontSize(16)
        .fillColor("#999999")
        .text("Numer biletu: ", leftMargin, currentY, { continued: true })
        .font("Courier")
        .fillColor("#FFFFFF")
        .text(`#${ticket.id.slice(0, 8).toUpperCase()}`);
      currentY += lineHeight;

      if (!ticket.logeType) {
        doc
          .font("Helvetica")
          .fontSize(16)
          .fillColor("#999999")
          .text("Cena: ", leftMargin, currentY, { continued: true })
          .fillColor("#FFFFFF")
          .text(`${ticket.eventPrice} PLN`);
        currentY += lineHeight;
      }

      // Footer
      doc.moveDown(4);
      doc
        .font("Helvetica")
        .fontSize(12)
        .fillColor("#666666")
        .text("Pokaż ten bilet przy wejściu na wydarzenie", {
          align: "center",
        });

      console.log("📄 Finalizing PDF...");
      doc.end();
    } catch (error) {
      console.error("❌ Error in PDF generation:");
      console.error(error);
      if (error instanceof Error) {
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
      }
      reject(error);
    }
  });
}

export function getTicketFileName(
  eventTitle: string,
  firstName: string,
  lastName: string,
): string {
  // Format: [impreza]_[imie]_[nazwisko].pdf
  const sanitize = (str: string) =>
    str
      .replace(/[^a-zA-Z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "");

  return `${sanitize(eventTitle)}_${sanitize(firstName)}_${sanitize(lastName)}.pdf`;
}
