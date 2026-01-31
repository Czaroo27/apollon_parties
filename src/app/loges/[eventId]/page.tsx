import LogeBookingView from "@/components/views/LogeBookingView";

interface Props {
  params: Promise<{ eventId: string }>;
}

export default async function LogeBookingPage({ params }: Props) {
  const { eventId } = await params;
  return <LogeBookingView eventId={eventId} />;
}
