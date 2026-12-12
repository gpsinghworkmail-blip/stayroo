import { ListingForm } from "@/components/ListingForm";
export const metadata = { title: "Edit listing" };
export default async function Edit({ params }: { params: Promise<{ id: string }> }) { return <ListingForm id={(await params).id} />; }
