const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  // Wszystkie bilety z userami
  const tickets = await prisma.ticket.findMany({
    take: 10,
    orderBy: { createdAt: 'desc' },
    include: {
      user: {
        select: {
          email: true,
          name: true,
        },
      },
    },
  });

  console.log('\n=== OSTATNIE 10 BILETÓW ===');
  tickets.forEach((t) => {
    const lastName = t.attendeeLastName || '';
    const email = t.user?.email || 'NO USER';
    const name = t.user?.name || 'NO USER';
    console.log(
      `Bilet: ${t.attendeeFirstName} ${lastName.padEnd(20)} | User: ${email.padEnd(30)} | ${name}`,
    );
  });

  // Statystyki
  const stats = await prisma.ticket.groupBy({
    by: ['userId'],
    _count: true,
  });

  console.log('\n=== BILETY PER USER ===');
  for (const stat of stats) {
    const user = await prisma.user.findUnique({
      where: { id: stat.userId },
      select: { email: true, name: true },
    });
    console.log(`${stat._count} biletów | ${user?.email} | ${user?.name}`);
  }

  // Obecny user
  const currentUser = await prisma.user.findUnique({
    where: { email: 'gopish313@gmail.com' },
    select: { id: true, email: true, name: true },
  });

  console.log('\n=== OBECNY USER ===');
  console.log(`ID: ${currentUser?.id}`);
  console.log(`Email: ${currentUser?.email}`);
  console.log(`Name: ${currentUser?.name}`);

  const currentUserTickets = await prisma.ticket.count({
    where: { userId: currentUser?.id },
  });
  console.log(`Bilety: ${currentUserTickets}`);
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
