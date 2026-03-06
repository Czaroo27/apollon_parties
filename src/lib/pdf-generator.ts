import QRCode from "qrcode";
import { jsPDF } from "jspdf";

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
  try {
    console.log("📄 Generating PDF for ticket:", ticket.id);

    const qrDataUrl = await QRCode.toDataURL(ticket.qrCode, {
      type: "image/png",
      width: 300,
      margin: 2,
      color: { dark: "#000000", light: "#FFFFFF" },
      errorCorrectionLevel: "H",
    });

    const doc = new jsPDF({ format: "a4", unit: "mm" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    let y = 25;

    doc.setFillColor(0, 0, 0);
    doc.rect(0, 0, pageWidth, pageHeight, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(28);
    doc.text("BILET WSTEPU", pageWidth / 2, y, { align: "center" });
    y += 15;

    doc.setFontSize(18);
    doc.text(ticket.eventTitle, pageWidth / 2, y, { align: "center" });
    y += 10;

    if (ticket.logeType) {
      const [r, g, b] = ticket.logeType === "GOLD" ? [255, 215, 0] : [147, 112, 219];
      doc.setTextColor(r, g, b);
      doc.setFontSize(14);
      doc.text(`Loza ${ticket.logeType}`, pageWidth / 2, y, { align: "center" });
      doc.setTextColor(255, 255, 255);
      y += 12;
    } else {
      y += 5;
    }

    const qrSize = 75;
    const qrX = (pageWidth - qrSize) / 2;
    doc.addImage(qrDataUrl, "PNG", qrX, y, qrSize, qrSize);
    y += qrSize + 15;

    const eventDate = new Date(ticket.eventDate);
    const tz = "Europe/Warsaw";
    const formattedDate = eventDate.toLocaleDateString("pl-PL", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: tz,
    });
    const formattedTime = eventDate.toLocaleTimeString("pl-PL", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: tz,
    });

    doc.setFontSize(11);
    const lineH = 8;

    if (ticket.attendeeFirstName && ticket.attendeeLastName) {
      doc.setTextColor(153, 153, 153);
      doc.text("Nalezy do: ", margin, y);
      doc.setTextColor(255, 255, 255);
      doc.text(`${ticket.attendeeFirstName} ${ticket.attendeeLastName}`, margin + 28, y);
      y += lineH;
    }

    doc.setTextColor(153, 153, 153);
    doc.text("Data: ", margin, y);
    doc.setTextColor(255, 255, 255);
    doc.text(formattedDate, margin + 18, y);
    y += lineH;

    doc.setTextColor(153, 153, 153);
    doc.text("Godzina: ", margin, y);
    doc.setTextColor(255, 255, 255);
    doc.text(formattedTime, margin + 28, y);
    y += lineH;

    doc.setTextColor(153, 153, 153);
    doc.text("Miejsce: ", margin, y);
    doc.setTextColor(255, 255, 255);
    doc.text(ticket.eventLocation, margin + 28, y);
    y += lineH;

    doc.setTextColor(153, 153, 153);
    doc.text("Numer biletu: ", margin, y);
    doc.setTextColor(255, 255, 255);
    doc.text(`#${ticket.id.slice(0, 8).toUpperCase()}`, margin + 38, y);
    y += lineH;

    if (!ticket.logeType) {
      doc.setTextColor(153, 153, 153);
      doc.text("Cena: ", margin, y);
      doc.setTextColor(255, 255, 255);
      doc.text(`${ticket.eventPrice} PLN`, margin + 20, y);
      y += lineH;
    }

    y = pageHeight - 25;
    doc.setFontSize(10);
    doc.setTextColor(102, 102, 102);
    doc.text("Pokaz ten bilet przy wejsciu na wydarzenie", pageWidth / 2, y, { align: "center" });

    const pdfOutput = doc.output("arraybuffer");
    const buffer = Buffer.from(pdfOutput);
    console.log("✅ PDF generated successfully");
    return buffer;
  } catch (error) {
    console.error("❌ PDF generation error:", error);
    throw error;
  }
}

export function getTicketFileName(
  eventTitle: string,
  firstName: string,
  lastName: string,
): string {
  const sanitize = (str: string) =>
    str
      .replace(/[^a-zA-Z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "");

  return `${sanitize(eventTitle)}_${sanitize(firstName)}_${sanitize(lastName)}.pdf`;
}
