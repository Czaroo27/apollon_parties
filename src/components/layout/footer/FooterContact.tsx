const contactInfo = [
  { label: "ul. Ekskluzywna 15" },
  { label: "00-001 Warszawa" },
  { label: "+48 123 456 789" },
  { label: "info@Apollon Parties.club" },
];

export const FooterContact = () => {
  return (
    <div className='space-y-4'>
      <h3 className='text-white font-semibold uppercase tracking-wider text-sm'>
        Kontakt
      </h3>
      <ul className='space-y-2'>
        {contactInfo.map((info, index) => (
          <li key={index} className='text-white/60 text-sm'>
            {info.label}
          </li>
        ))}
      </ul>
    </div>
  );
};
