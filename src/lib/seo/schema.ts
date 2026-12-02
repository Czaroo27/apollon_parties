export function generateOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "NightClub",
    name: "Apollon Parties",
    description:
      "Najbardziej ekskluzywny klub w Warszawie. Wydarzenia VIP, loże premium, niezapomniane imprezy.",
    url: process.env.NEXTAUTH_URL || "https://apollonparties.com",
    logo: `${process.env.NEXTAUTH_URL || "https://apollonparties.com"}/A_digital_vector_graphic_features_a_monogram_logo_.png`,
    image: `${process.env.NEXTAUTH_URL || "https://apollonparties.com"}/og-image.jpg`,
    telephone: "+48123456789",
    email: "info@apollonparties.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "ul. Ekskluzywna 1",
      addressLocality: "Warszawa",
      postalCode: "00-001",
      addressCountry: "PL",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: "52.2297",
      longitude: "21.0122",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Friday", "Saturday"],
        opens: "22:00",
        closes: "06:00",
      },
    ],
    priceRange: "$$$$",
    servesCuisine: "Cocktails",
    acceptsReservations: true,
    sameAs: [
      "https://facebook.com/apollonparties",
      "https://instagram.com/apollonparties",
      "https://twitter.com/apollonparties",
    ],
  };
}

export function generateEventSchema(event: {
  id: string;
  title: string;
  description: string;
  date: Date;
  location: string;
  image?: string;
  price: string;
}) {
  const baseUrl = process.env.NEXTAUTH_URL || "https://apollonparties.com";

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.description,
    startDate: event.date.toISOString(),
    endDate: new Date(
      new Date(event.date).getTime() + 6 * 60 * 60 * 1000,
    ).toISOString(), // +6 hours
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: "Apollon Parties",
      address: {
        "@type": "PostalAddress",
        streetAddress: "ul. Ekskluzywna 1",
        addressLocality: "Warszawa",
        postalCode: "00-001",
        addressCountry: "PL",
      },
    },
    image: event.image
      ? `${baseUrl}${event.image}`
      : `${baseUrl}/og-events.jpg`,
    organizer: {
      "@type": "Organization",
      name: "Apollon Parties",
      url: baseUrl,
    },
    offers: {
      "@type": "Offer",
      url: `${baseUrl}/events/${event.id}`,
      price: event.price,
      priceCurrency: "PLN",
      availability: "https://schema.org/InStock",
      validFrom: new Date().toISOString(),
    },
  };
}

export function generateBreadcrumbSchema(
  items: { name: string; url: string }[],
) {
  const baseUrl = process.env.NEXTAUTH_URL || "https://apollonparties.com";

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${baseUrl}${item.url}`,
    })),
  };
}
