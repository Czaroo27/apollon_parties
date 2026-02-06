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
  attendeeFirstName?: string | null;
  attendeeLastName?: string | null;
  purchaseId?: string | null;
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
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    reason: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [statusFilter, setStatusFilter] = useState<
    "ACTIVE" | "USED" | "CANCELLED" | "ALL"
  >("ACTIVE");
  const [sortBy, setSortBy] = useState<"date" | "status">("date");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const qrRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(groupId)) {
        newSet.delete(groupId);
      } else {
        newSet.add(groupId);
      }
      return newSet;
    });
  };

  const openEditModal = (ticket: Ticket) => {
    setEditingTicket(ticket);
    setEditForm({
      firstName: ticket.attendeeFirstName || "",
      lastName: ticket.attendeeLastName || "",
      reason: "",
    });
  };

  const closeEditModal = () => {
    setEditingTicket(null);
    setEditForm({ firstName: "", lastName: "", reason: "" });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTicket) return;

    if (!editForm.firstName.trim() || !editForm.lastName.trim()) {
      showToast("Wypełnij imię i nazwisko", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/tickets/${editingTicket.id}/edit-request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newFirstName: editForm.firstName.trim(),
          newLastName: editForm.lastName.trim(),
          reason: editForm.reason.trim() || undefined,
        }),
      });

      if (res.ok) {
        showToast(
          "Żądanie edycji zostało wysłane do administratora",
          "success",
        );
        closeEditModal();
      } else {
        const error = await res.json();
        showToast(`Błąd: ${error.error}`, "error");
      }
    } catch (error) {
      console.error("Error submitting edit request:", error);
      showToast("Wystąpił błąd podczas wysyłania żądania", "error");
    } finally {
      setSubmitting(false);
    }
  };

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
      console.log("🎫 Starting PDF generation for ticket:", ticket.id);
      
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

      // KROK 1: Wygeneruj QR kod jako data URL PRZED stworzeniem kontenera
      console.log("📱 Generating QR code...");
      const QRCodeLib = (await import("qrcode")).default;
      const qrDataUrl = await QRCodeLib.toDataURL(ticket.qrCode, {
        width: 300,
        margin: 1,
        color: {
          dark: "#000000FF",
          light: "#FFFFFFFF",
        },
        errorCorrectionLevel: "H",
      });
      console.log("✅ QR code generated, length:", qrDataUrl.length);

      // KROK 2: Stwórz kontener HTML z gotowym QR jako img
      const ticketContainer = document.createElement("div");
      ticketContainer.style.cssText = `
        position: absolute;
        left: -9999px;
        width: 800px;
        height: 1131px;
        background: #000000;
        color: #ffffff;
        font-family: Arial, sans-serif;
        padding: 60px;
        box-sizing: border-box;
      `;

      ticketContainer.innerHTML = `
        <div style="text-align: center;">
          <div style="font-size: 32px; font-weight: 300; letter-spacing: 8px; margin-bottom: 20px; margin-top: 40px; color: #ffffff;">
            BILET WSTĘPU
          </div>
          
          <div style="font-size: 24px; font-weight: 400; margin-bottom: ${ticket.logeType ? "8px" : "30px"}; color: #ffffff;">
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
          
          <div style="background: #ffffff; padding: 20px; display: inline-block; margin: 30px auto;">
            <img src="${qrDataUrl}" style="width: 280px; height: 280px; display: block;" crossorigin="anonymous" />
          </div>
          
          <div style="text-align: left; margin-top: 50px; font-size: 16px; line-height: 2; color: #ffffff;">
            ${ticket.attendeeFirstName && ticket.attendeeLastName ? `<div style="color: #999999; margin-bottom: 8px;">Należy do: <span style="color: #ffffff;">${ticket.attendeeFirstName} ${ticket.attendeeLastName}</span></div>` : ""}
            <div style="color: #999999; margin-bottom: 8px;">Data: <span style="color: #ffffff;">${formattedDate}</span></div>
            <div style="color: #999999; margin-bottom: 8px;">Godzina: <span style="color: #ffffff;">${formattedTime}</span></div>
            <div style="color: #999999; margin-bottom: 8px;">Miejsce: <span style="color: #ffffff;">${ticket.event.location}</span></div>
            <div style="color: #999999; margin-bottom: 8px;">Numer biletu: <span style="color: #ffffff; font-family: monospace;">#${ticket.id.slice(0, 8).toUpperCase()}</span></div>
            ${
              !ticket.logeType
                ? `<div style="color: #999999;">Cena: <span style="color: #ffffff;">${ticket.event.price} PLN</span></div>`
                : ""
            }
          </div>
          
          <div style="margin-top: 80px; font-size: 12px; color: #666666;">
            Pokaż ten bilet przy wejściu na wydarzenie
          </div>
        </div>
      `;

      document.body.appendChild(ticketContainer);
      console.log("📄 Ticket container added to DOM");

      // KROK 3: Czekaj na załadowanie obrazka
      await new Promise((resolve) => setTimeout(resolve, 1000));
      console.log("⏳ Waited for image loading");

      // KROK 4: Generuj canvas z całego kontenera
      console.log("🖼️ Generating canvas...");
      const canvas = await html2canvas(ticketContainer, {
        backgroundColor: "#000000",
        scale: 2,
        logging: true,
        useCORS: true,
        allowTaint: true,
      });
      console.log("✅ Canvas generated");

      // KROK 5: Stwórz PDF
      console.log("📄 Creating PDF...");
      const pdf = new jsPDF("portrait", "mm", "a4");
      const imgData = canvas.toDataURL("image/png");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Bilet_${ticket.event.title}_${ticket.id.slice(0, 8)}.pdf`);
      console.log("✅ PDF saved");

      // Cleanup
      document.body.removeChild(ticketContainer);
      
      showToast("Bilet pobrany pomyślnie", "success");
    } catch (error) {
      console.error("❌ Error generating PDF:", error);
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

  // Filtruj bilety według statusu
  let filteredTickets = tickets;
  if (statusFilter !== "ALL") {
    filteredTickets = tickets.filter((t) => t.status === statusFilter);
  }

  // Sortuj bilety
  const sortedTickets = [...filteredTickets].sort((a, b) => {
    if (sortBy === "date") {
      return (
        new Date(b.event.date).getTime() - new Date(a.event.date).getTime()
      );
    } else {
      const statusOrder = { ACTIVE: 0, USED: 1, CANCELLED: 2 };
      return statusOrder[a.status] - statusOrder[b.status];
    }
  });

  // Grupuj bilety według purchaseId
  const groupedTickets: { [key: string]: Ticket[] } = {};
  sortedTickets.forEach((ticket) => {
    const key = ticket.purchaseId || ticket.id;
    if (!groupedTickets[key]) {
      groupedTickets[key] = [];
    }
    groupedTickets[key].push(ticket);
  });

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

      {/* Filtry i sortowanie */}
      <div className='border-y border-white/10 py-6 flex flex-col md:flex-row gap-6 md:items-end md:justify-between'>
        {/* Filtry statusu - SELECT */}
        <div className='flex-1 max-w-xs space-y-3'>
          <label className='text-white/40 text-xs tracking-[0.2em]'>
            FILTRUJ PO STATUSIE
          </label>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as "ACTIVE" | "USED" | "CANCELLED" | "ALL",
              )
            }
            className='w-full bg-black border border-white/20 px-4 py-3 text-white text-sm tracking-wide focus:outline-none focus:border-white/40 cursor-pointer'
          >
            <option value='ALL'>Wszystkie bilety</option>
            <option value='ACTIVE'>Aktywne bilety</option>
            <option value='USED'>Wykorzystane bilety</option>
            <option value='CANCELLED'>Anulowane bilety</option>
          </select>
        </div>

        {/* Sortowanie - SELECT */}
        <div className='flex-1 max-w-xs space-y-3'>
          <label className='text-white/40 text-xs tracking-[0.2em]'>
            SORTUJ WEDŁUG
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "date" | "status")}
            className='w-full bg-black border border-white/20 px-4 py-3 text-white text-sm tracking-wide focus:outline-none focus:border-white/40 cursor-pointer'
          >
            <option value='date'>Według daty wydarzenia</option>
            <option value='status'>Według statusu biletu</option>
          </select>
        </div>
      </div>

      {/* Tickets List */}
      <div className='space-y-8'>
        {filteredTickets.length === 0 && (
          <div className='py-24 text-center'>
            <div className='w-px h-16 bg-gradient-to-b from-white/50 to-transparent mx-auto mb-8' />
            <p className='text-white/30 font-light tracking-wide'>
              Brak biletów o wybranym statusie
            </p>
          </div>
        )}

        {Object.values(groupedTickets).map((ticketGroup) => {
          const firstTicket = ticketGroup[0];
          const isMultiTicket = ticketGroup.length > 1;
          const groupId = firstTicket.purchaseId || firstTicket.id;
          const isExpanded = expandedGroups.has(groupId);
          const eventDate = new Date(firstTicket.event.date);
          const formattedDate = eventDate.toLocaleDateString("pl-PL", {
            day: "numeric",
            month: "long",
            year: "numeric",
          });
          const formattedTime = eventDate.toLocaleTimeString("pl-PL", {
            hour: "2-digit",
            minute: "2-digit",
          });

          // Dla grupowego zakupu, pokaż tylko pierwszy bilet lub wszystkie
          const ticketsToShow =
            isMultiTicket && !isExpanded ? [firstTicket] : ticketGroup;

          return (
            <div
              key={groupId}
              className='border border-white/10 overflow-hidden transition-all duration-500'
            >
              {/* Header dla grupowego zakupu */}
              {isMultiTicket && (
                <button
                  onClick={() => toggleGroup(groupId)}
                  className='w-full px-6 py-4 bg-white/5 hover:bg-white/10 transition-all flex items-center justify-between border-b border-white/10'
                >
                  <div className='flex items-center gap-4'>
                    <div className='text-white text-sm tracking-[0.2em] font-medium'>
                      ZAKUP GRUPOWY
                    </div>
                    <div className='text-white/60 text-xs tracking-wider'>
                      {ticketGroup.length} BILETY
                    </div>
                  </div>
                  <div className='flex items-center gap-3'>
                    <div className='text-white/40 text-xs'>
                      {isExpanded ? "ZWIŃ" : "ROZWIŃ"}
                    </div>
                    <svg
                      className={`w-4 h-4 text-white/60 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M19 9l-7 7-7-7'
                      />
                    </svg>
                  </div>
                </button>
              )}

              {/* Bilety */}
              <div className='transition-all duration-500 ease-in-out overflow-hidden'>
                {ticketsToShow.map((ticket, index) => {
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
                      className='overflow-hidden transition-all duration-500 ease-in-out'
                      style={{
                        maxHeight:
                          isExpanded || !isMultiTicket || index === 0
                            ? "2000px"
                            : "0px",
                        opacity:
                          isExpanded || !isMultiTicket || index === 0 ? 1 : 0,
                        transform:
                          isExpanded || !isMultiTicket || index === 0
                            ? "translateY(0)"
                            : "translateY(-20px)",
                        transitionDelay: isExpanded ? `${index * 0.1}s` : "0s",
                      }}
                    >
                      <div
                        className={`p-6 md:p-8 ${isMultiTicket && index > 0 ? "border-t border-white/10" : ""}`}
                      >
                        {/* Header z menu */}
                        <div className='mb-4'>
                          <div className='flex items-start justify-between'>
                            {/* Numer biletu w grupie */}
                            <div>
                              {isMultiTicket && isExpanded && (
                                <div className='pb-3 border-b border-white/5'>
                                  <div className='text-white/60 text-xs tracking-[0.2em]'>
                                    BILET {index + 1} Z {ticketGroup.length}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Menu 3 kropki - prawy górny róg */}
                            {ticket.status === "ACTIVE" && (
                              <div className='relative ml-auto'>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenMenuId(
                                      openMenuId === ticket.id
                                        ? null
                                        : ticket.id,
                                    );
                                  }}
                                  className='text-white hover:text-white/80 transition-colors'
                                >
                                  <svg
                                    className='w-5 h-5'
                                    fill='currentColor'
                                    viewBox='0 0 24 24'
                                  >
                                    <path d='M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z' />
                                  </svg>
                                </button>

                                {openMenuId === ticket.id && (
                                  <>
                                    <div
                                      className='fixed inset-0 z-10'
                                      onClick={() => setOpenMenuId(null)}
                                    />
                                    <div className='absolute right-0 top-full mt-2 bg-black border border-white/20 z-20 min-w-[220px] shadow-xl'>
                                      <button
                                        onClick={() => {
                                          openEditModal(ticket);
                                          setOpenMenuId(null);
                                        }}
                                        className='w-full px-4 py-3 text-left text-xs tracking-wider text-white/80 hover:bg-white/10 transition-colors flex items-center gap-3'
                                      >
                                        <svg
                                          className='w-4 h-4'
                                          fill='none'
                                          stroke='currentColor'
                                          viewBox='0 0 24 24'
                                        >
                                          <path
                                            strokeLinecap='round'
                                            strokeLinejoin='round'
                                            strokeWidth={2}
                                            d='M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z'
                                          />
                                        </svg>
                                        PROŚBA O ZMIANĘ DANYCH
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className='grid md:grid-cols-[1fr,auto] gap-6 md:gap-8'>
                          {/* Info */}
                          <div className='space-y-4 md:space-y-6'>
                            <div>
                              {(index === 0 ||
                                !isMultiTicket ||
                                isExpanded) && (
                                <>
                                  <div className='text-white/30 text-xs tracking-[0.2em] mb-3'>
                                    {formattedDate} • {formattedTime}
                                  </div>
                                  <h3 className='text-xl md:text-2xl font-light tracking-wide mb-2'>
                                    {ticket.event.title}
                                  </h3>
                                  <div className='text-white/40 text-sm'>
                                    {ticket.event.location}
                                  </div>
                                </>
                              )}
                            </div>

                            <div className='grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-sm'>
                              {ticket.attendeeFirstName &&
                                ticket.attendeeLastName && (
                                  <div className='col-span-full'>
                                    <div className='text-white/40 mb-2 text-xs tracking-wider'>
                                      Należy do
                                    </div>
                                    <div className='text-white text-base md:text-lg font-medium'>
                                      {ticket.attendeeFirstName}{" "}
                                      {ticket.attendeeLastName}
                                    </div>
                                  </div>
                                )}
                              <div>
                                <div className='text-white/30 mb-1 text-xs'>
                                  Numer
                                </div>
                                <div className='font-mono'>
                                  #{ticket.id.slice(0, 8).toUpperCase()}
                                </div>
                              </div>
                              <div>
                                <div className='text-white/30 mb-1 text-xs'>
                                  Status
                                </div>
                                <div className={statusColor}>{statusText}</div>
                              </div>
                              {ticket.logeType && (
                                <div>
                                  <div className='text-white/30 mb-1 text-xs'>
                                    Loża
                                  </div>
                                  <div
                                    className={
                                      ticket.logeType === "GOLD"
                                        ? "text-yellow-400"
                                        : "text-purple-400"
                                    }
                                  >
                                    {ticket.logeType}
                                  </div>
                                </div>
                              )}
                              <div>
                                <div className='text-white/30 mb-1 text-xs'>
                                  Cena
                                </div>
                                <div>{ticket.event.price} PLN</div>
                              </div>
                            </div>

                            {ticket.status === "ACTIVE" && (
                              <div className='flex gap-4 mt-4'>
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

                          {/* QR Preview - ukryty na mobile */}
                          {ticket.status === "ACTIVE" && (
                            <div className='hidden lg:flex items-start justify-center border-l border-white/10 pl-6'>
                              <div className='bg-white p-3'>
                                <QRCode value={ticket.qrCode} size={100} />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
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

      {/* Edit Modal */}
      {editingTicket && (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-sm'
          onClick={closeEditModal}
        >
          <div
            className='border border-white/20 p-8 max-w-md w-full'
            onClick={(e) => e.stopPropagation()}
          >
            <form onSubmit={handleEditSubmit} className='space-y-6'>
              <div>
                <div className='text-white/30 text-xs tracking-[0.2em] mb-4'>
                  EDYCJA DANYCH BILETU
                </div>
                <h3 className='text-xl font-light tracking-wide mb-2'>
                  {editingTicket.event.title}
                </h3>
                <div className='text-white/40 text-sm'>
                  Bilet #{editingTicket.id.slice(0, 8).toUpperCase()}
                </div>
              </div>

              <div className='space-y-4'>
                <div>
                  <label className='text-white/60 text-xs tracking-wider block mb-2'>
                    IMIĘ
                  </label>
                  <input
                    type='text'
                    value={editForm.firstName}
                    onChange={(e) =>
                      setEditForm({ ...editForm, firstName: e.target.value })
                    }
                    className='w-full bg-black border border-white/20 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40'
                    placeholder='Imię'
                    required
                  />
                </div>

                <div>
                  <label className='text-white/60 text-xs tracking-wider block mb-2'>
                    NAZWISKO
                  </label>
                  <input
                    type='text'
                    value={editForm.lastName}
                    onChange={(e) =>
                      setEditForm({ ...editForm, lastName: e.target.value })
                    }
                    className='w-full bg-black border border-white/20 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40'
                    placeholder='Nazwisko'
                    required
                  />
                </div>

                <div>
                  <label className='text-white/60 text-xs tracking-wider block mb-2'>
                    POWÓD ZMIANY (opcjonalnie)
                  </label>
                  <textarea
                    value={editForm.reason}
                    onChange={(e) =>
                      setEditForm({ ...editForm, reason: e.target.value })
                    }
                    className='w-full bg-black border border-white/20 px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-white/40 resize-none'
                    placeholder='Np. pomyłka przy wprowadzaniu danych'
                    rows={3}
                  />
                </div>
              </div>

              <div className='pt-4 border-t border-white/10 text-xs text-white/40'>
                Twoje żądanie zostanie wysłane do administratora i będzie
                wymagać zatwierdzenia.
              </div>

              <div className='flex gap-3'>
                <button
                  type='button'
                  onClick={closeEditModal}
                  disabled={submitting}
                  className='flex-1 py-3 border border-white/20 hover:border-white/40 hover:bg-white/5 transition-all disabled:opacity-50 text-sm tracking-[0.2em]'
                >
                  ANULUJ
                </button>
                <button
                  type='submit'
                  disabled={submitting}
                  className='flex-1 py-3 bg-white text-black hover:bg-white/90 transition-all disabled:opacity-50 text-sm tracking-[0.2em]'
                >
                  {submitting ? "WYSYŁANIE..." : "WYŚLIJ ŻĄDANIE"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
