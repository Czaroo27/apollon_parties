"use client";

import { useState, useEffect, useRef } from "react";
import QRCode from "react-qr-code";
import Logo from "@/components/ui/logo/Logo";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useToast } from "@/contexts/ToastContext";

type Ticket = {
  id: string;
  qrCode: string;
  status: "ACTIVE" | "USED" | "CANCELLED";
  logeType: "GOLD" | "DIAMOND" | null;
  createdAt: Date | string;
  event: {
    id: string;
    title: string;
    date: Date | string;
    location: string;
    image: string | null;
    price: number;
  };
};

export const MyTickets = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const qrRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await fetch("/api/tickets");
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      }
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setLoading(false);
    }
  };

  const downloadTicketPDF = async (ticket: Ticket) => {
    try {
      // Stwórz kontener HTML dla całego biletu
      const ticketContainer = document.createElement("div");
      ticketContainer.style.cssText = `
        position: absolute;
        left: -9999px;
        width: 800px;
        height: 1131px;
        background: black;
        color: white;
        font-family: Arial, sans-serif;
        padding: 60px;
        box-sizing: border-box;
      `;

      const eventDate = new Date(ticket.event.date);
      const formattedDate = eventDate.toLocaleDateString("pl-PL", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
      const formattedTime = eventDate.toLocaleTimeString("pl-PL", {
        hour: "2-digit",
        minute: "2-digit",
      });

      ticketContainer.innerHTML = `
        <div style="text-align: center;">
          <div style="margin: 0 auto 40px; width: 150px; height: 150px;">
            <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="150" height="150">
              <path fill="white" d="M 694.00 700.15 C694.00,700.62 666.27,701.00 632.38,701.00 L 570.76 701.00 L 572.41 698.75 C573.32,697.51 575.24,694.08 576.67,691.12 C579.01,686.28 579.21,684.93 578.73,677.62 C578.08,667.64 576.61,663.54 559.81,624.61 C552.66,608.05 544.16,588.32 540.92,580.77 C537.68,573.21 534.14,565.11 533.06,562.77 C531.28,558.90 525.49,545.48 513.53,517.50 C499.70,485.13 484.86,450.73 456.82,386.00 C442.43,352.78 438.00,342.17 438.00,340.96 C438.00,339.79 449.02,315.28 462.03,287.50 C464.35,282.55 469.27,271.98 472.97,264.00 C486.75,234.28 489.30,229.00 489.89,229.01 C490.53,229.01 491.59,231.35 516.85,288.50 C525.60,308.30 535.45,330.58 538.74,338.00 C544.47,350.92 555.11,375.09 570.21,409.50 C574.08,418.30 581.23,434.50 586.12,445.51 C591.00,456.51 595.00,465.98 595.00,466.54 C595.00,467.84 582.76,472.63 573.22,475.07 C552.58,480.35 523.89,480.10 501.00,474.45 L 498.50 473.83 L 501.00 475.99 C505.19,479.60 515.13,483.89 525.58,486.61 C538.97,490.08 562.74,490.98 577.46,488.57 C596.48,485.44 613.32,478.32 627.76,467.31 C640.79,457.37 650.16,445.07 657.29,428.56 C675.01,387.50 673.76,322.00 654.51,284.03 C647.79,270.77 636.28,257.15 625.92,250.21 C613.39,241.81 596.17,234.98 579.83,231.93 C570.31,230.15 569.90,229.71 577.00,228.93 C617.29,224.46 669.28,229.04 701.00,239.83 C754.09,257.90 785.99,300.94 785.99,354.50 C785.99,388.69 773.92,417.29 749.57,440.82 C719.30,470.06 676.50,485.02 612.75,488.63 C606.29,489.00 601.00,489.45 601.00,489.63 C601.00,489.81 606.01,501.11 612.12,514.73 C623.23,539.47 638.16,572.96 649.01,597.50 C652.18,604.65 658.69,619.28 663.49,630.00 C680.51,668.03 694.00,699.04 694.00,700.15 ZM 368.33 696.65 L 376.50 700.94 L 318.70 700.97 L 260.89 701.00 L 266.35 690.75 C272.51,679.17 288.50,648.60 306.23,614.50 C319.37,589.22 335.28,559.94 335.66,560.33 C335.80,560.47 334.83,566.96 333.51,574.76 C323.41,634.35 330.58,669.80 356.79,689.79 C358.64,691.20 363.84,694.29 368.33,696.65 Z"/>
            </svg>
          </div>
          
          <div style="font-size: 32px; font-weight: 300; letter-spacing: 8px; margin-bottom: 20px;">
            BILET WSTĘPU
          </div>
          
          <div style="font-size: 24px; font-weight: 400; margin-bottom: ${ticket.logeType ? "8px" : "30px"};">
            ${ticket.event.title}
          </div>
          
          ${
            ticket.logeType
              ? `<div style="font-size: 16px; color: ${
                  ticket.logeType === "GOLD" ? "#FFD700" : "#9370DB"
                }; margin-bottom: 40px; font-weight: 300;">
                Loża ${ticket.logeType}
              </div>`
              : ""
          }
          
          <div style="background: white; padding: 30px; display: inline-block; margin: 20px auto; position: relative;">
            <div id="qr-code-target"></div>
            <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 50px; height: 50px; background: white; border-radius: 8px; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 30px rgba(0,0,0,0.4); padding: 5px;">
              <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="40" height="40">
                <path fill="black" d="M 694.00 700.15 C694.00,700.62 666.27,701.00 632.38,701.00 L 570.76 701.00 L 572.41 698.75 C573.32,697.51 575.24,694.08 576.67,691.12 C579.01,686.28 579.21,684.93 578.73,677.62 C578.08,667.64 576.61,663.54 559.81,624.61 C552.66,608.05 544.16,588.32 540.92,580.77 C537.68,573.21 534.14,565.11 533.06,562.77 C531.28,558.90 525.49,545.48 513.53,517.50 C499.70,485.13 484.86,450.73 456.82,386.00 C442.43,352.78 438.00,342.17 438.00,340.96 C438.00,339.79 449.02,315.28 462.03,287.50 C464.35,282.55 469.27,271.98 472.97,264.00 C486.75,234.28 489.30,229.00 489.89,229.01 C490.53,229.01 491.59,231.35 516.85,288.50 C525.60,308.30 535.45,330.58 538.74,338.00 C544.47,350.92 555.11,375.09 570.21,409.50 C574.08,418.30 581.23,434.50 586.12,445.51 C591.00,456.51 595.00,465.98 595.00,466.54 C595.00,467.84 582.76,472.63 573.22,475.07 C552.58,480.35 523.89,480.10 501.00,474.45 L 498.50 473.83 L 501.00 475.99 C505.19,479.60 515.13,483.89 525.58,486.61 C538.97,490.08 562.74,490.98 577.46,488.57 C596.48,485.44 613.32,478.32 627.76,467.31 C640.79,457.37 650.16,445.07 657.29,428.56 C675.01,387.50 673.76,322.00 654.51,284.03 C647.79,270.77 636.28,257.15 625.92,250.21 C613.39,241.81 596.17,234.98 579.83,231.93 C570.31,230.15 569.90,229.71 577.00,228.93 C617.29,224.46 669.28,229.04 701.00,239.83 C754.09,257.90 785.99,300.94 785.99,354.50 C785.99,388.69 773.92,417.29 749.57,440.82 C719.30,470.06 676.50,485.02 612.75,488.63 C606.29,489.00 601.00,489.45 601.00,489.63 C601.00,489.81 606.01,501.11 612.12,514.73 C623.23,539.47 638.16,572.96 649.01,597.50 C652.18,604.65 658.69,619.28 663.49,630.00 C680.51,668.03 694.00,699.04 694.00,700.15 ZM 368.33 696.65 L 376.50 700.94 L 318.70 700.97 L 260.89 701.00 L 266.35 690.75 C272.51,679.17 288.50,648.60 306.23,614.50 C319.37,589.22 335.28,559.94 335.66,560.33 C335.80,560.47 334.83,566.96 333.51,574.76 C323.41,634.35 330.58,669.80 356.79,689.79 C358.64,691.20 363.84,694.29 368.33,696.65 Z"/>
              </svg>
            </div>
          </div>
          
          <div style="text-align: left; margin-top: 50px; font-size: 16px; line-height: 2;">
            <div style="color: #999; margin-bottom: 8px;">Data: <span style="color: white;">${formattedDate}</span></div>
            <div style="color: #999; margin-bottom: 8px;">Godzina: <span style="color: white;">${formattedTime}</span></div>
            <div style="color: #999; margin-bottom: 8px;">Miejsce: <span style="color: white;">${ticket.event.location}</span></div>
            <div style="color: #999; margin-bottom: 8px;">Numer biletu: <span style="color: white; font-family: monospace;">#${ticket.id.slice(0, 8).toUpperCase()}</span></div>
            ${
              !ticket.logeType
                ? `<div style="color: #999;">Cena: <span style="color: white;">${ticket.event.price} PLN</span></div>`
                : ""
            }
          </div>
          
          <div style="margin-top: 80px; font-size: 12px; color: #666;">
            Pokaż ten bilet przy wejściu na wydarzenie
          </div>
        </div>
      `;

      document.body.appendChild(ticketContainer);

      // Renderuj QR code
      const qrTarget = ticketContainer.querySelector("#qr-code-target");
      if (qrTarget) {
        const QRCodeReact = require("react-qr-code");
        const { createRoot } = require("react-dom/client");
        const root = createRoot(qrTarget);
        root.render(<QRCodeReact.default value={ticket.qrCode} size={250} />);

        // Czekaj na renderowanie
        await new Promise((resolve) => setTimeout(resolve, 300));

        // Wygeneruj canvas z całego kontenera
        const canvas = await html2canvas(ticketContainer, {
          backgroundColor: "#000000",
          scale: 2,
          logging: false,
        });

        // Stwórz PDF
        const pdf = new jsPDF("portrait", "mm", "a4");
        const imgData = canvas.toDataURL("image/png");
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();

        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
        pdf.save(`Bilet_${ticket.event.title}_${ticket.id.slice(0, 8)}.pdf`);

        // Cleanup
        document.body.removeChild(ticketContainer);
      }
    } catch (error) {
      console.error("Error generating PDF:", error);
      showToast("Wystąpił błąd podczas generowania PDF", "error");
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <div className='text-white/60 font-light'>Ładowanie biletów...</div>
      </div>
    );
  }

  const activeTickets = tickets.filter((t) => t.status === "ACTIVE");
  const usedTickets = tickets.filter((t) => t.status === "USED");
  const totalSpent = tickets.reduce((sum, t) => sum + Number(t.event.price), 0);

  return (
    <div className='space-y-16'>
      {/* Header */}
      <div className='space-y-4'>
        <div className='inline-block'>
          <div className='text-xs tracking-[0.3em] text-white/30 mb-2'>
            YOUR ACCESS
          </div>
          <div className='w-12 h-px bg-white/20' />
        </div>
        <h1 className='text-4xl md:text-6xl font-light tracking-[0.15em] text-white'>
          BILETY
        </h1>
        <div className='text-white/40 text-sm'>
          {activeTickets.length} aktywnych • {tickets.length} łącznie
        </div>
      </div>

      {/* Stats */}
      <div className='grid grid-cols-3 gap-8'>
        <div className='space-y-2'>
          <div className='text-white/30 text-xs tracking-[0.2em]'>AKTYWNE</div>
          <div className='text-5xl font-light tabular-nums'>
            {activeTickets.length}
          </div>
        </div>
        <div className='space-y-2'>
          <div className='text-white/30 text-xs tracking-[0.2em]'>
            WYKORZYSTANE
          </div>
          <div className='text-5xl font-light tabular-nums'>
            {usedTickets.length}
          </div>
        </div>
        <div className='space-y-2'>
          <div className='text-white/30 text-xs tracking-[0.2em]'>
            WYDANE PLN
          </div>
          <div className='text-4xl font-light tabular-nums'>
            {totalSpent.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Tickets List */}
      <div className='border-t border-white/10 pt-12 space-y-8'>
        {tickets.length === 0 && (
          <div className='py-24 text-center'>
            <div className='w-px h-16 bg-gradient-to-b from-white/50 to-transparent mx-auto mb-8' />
            <p className='text-white/30 font-light tracking-wide'>
              Nie masz jeszcze żadnych biletów
            </p>
          </div>
        )}

        {tickets.map((ticket) => {
          const eventDate = new Date(ticket.event.date);
          const formattedDate = eventDate.toLocaleDateString("pl-PL", {
            day: "numeric",
            month: "long",
            year: "numeric",
          });
          const formattedTime = eventDate.toLocaleTimeString("pl-PL", {
            hour: "2-digit",
            minute: "2-digit",
          });

          const statusText = {
            ACTIVE: "AKTYWNY",
            USED: "WYKORZYSTANY",
            CANCELLED: "ANULOWANY",
          }[ticket.status];

          const statusColor = {
            ACTIVE: "text-white",
            USED: "text-white/30",
            CANCELLED: "text-red-400/50",
          }[ticket.status];

          return (
            <div
              key={ticket.id}
              className='border border-white/10 p-8 hover:border-white/20 transition-all duration-500'
            >
              <div className='grid md:grid-cols-[1fr,auto] gap-8'>
                {/* Info */}
                <div className='space-y-6'>
                  <div>
                    <div className='text-white/30 text-xs tracking-[0.2em] mb-3'>
                      {formattedDate} • {formattedTime}
                    </div>
                    <h3 className='text-2xl font-light tracking-wide mb-2'>
                      {ticket.event.title}
                    </h3>
                    <div className='text-white/40 text-sm'>
                      {ticket.event.location}
                    </div>
                  </div>

                  <div className='grid grid-cols-2 gap-x-8 gap-y-3 text-sm'>
                    <div>
                      <div className='text-white/30 mb-1'>Numer</div>
                      <div className='font-mono'>
                        #{ticket.id.slice(0, 8).toUpperCase()}
                      </div>
                    </div>
                    <div>
                      <div className='text-white/30 mb-1'>Status</div>
                      <div className={statusColor}>{statusText}</div>
                    </div>
                    {ticket.logeType && (
                      <div>
                        <div className='text-white/30 mb-1'>Typ</div>
                        <div>Loża {ticket.logeType}</div>
                      </div>
                    )}
                    <div>
                      <div className='text-white/30 mb-1'>Cena</div>
                      <div>{ticket.event.price} PLN</div>
                    </div>
                  </div>

                  {ticket.status === "ACTIVE" && (
                    <div className='flex gap-4'>
                      <button
                        onClick={() => setSelectedTicket(ticket)}
                        className='text-xs tracking-[0.2em] text-white/60 hover:text-white transition-colors border-b border-white/20 hover:border-white pb-1'
                      >
                        POKAŻ KOD QR
                      </button>
                      <button
                        onClick={() => downloadTicketPDF(ticket)}
                        className='text-xs tracking-[0.2em] text-white/60 hover:text-white transition-colors border-b border-white/20 hover:border-white pb-1'
                      >
                        POBIERZ PDF
                      </button>
                    </div>
                  )}
                </div>

                {/* QR Preview */}
                {ticket.status === "ACTIVE" && (
                  <div className='hidden md:flex items-center justify-center border-l border-white/10 pl-8'>
                    <div className='bg-white p-4'>
                      <QRCode value={ticket.qrCode} size={120} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* QR Modal */}
      {selectedTicket && (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-sm'
          onClick={() => setSelectedTicket(null)}
        >
          <div
            className='border border-white/20 p-12 max-w-md w-full'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='text-center space-y-8'>
              <div>
                <div className='text-white/30 text-xs tracking-[0.2em] mb-4'>
                  BILET WSTĘPU
                </div>
                <h3 className='text-2xl font-light tracking-wide mb-2'>
                  {selectedTicket.event.title}
                </h3>
                <div className='text-white/40 text-sm font-mono'>
                  #{selectedTicket.id.slice(0, 8).toUpperCase()}
                </div>
              </div>

              <div className='bg-white p-6 inline-block'>
                <QRCode value={selectedTicket.qrCode} size={200} />
              </div>

              <p className='text-white/40 text-sm font-light'>
                Pokaż ten kod przy wejściu na wydarzenie
              </p>

              <button
                onClick={() => setSelectedTicket(null)}
                className='w-full py-4 border border-white/20 hover:border-white/40 transition-all text-sm tracking-[0.2em]'
              >
                ZAMKNIJ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
