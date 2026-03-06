import Link from "next/link";

export default function LandlordDashboardPage() {
  return (
    <div className="container-custom py-12">
      <h1 className="text-2xl font-bold mb-6">Landlord Dashboard</h1>
      <div className="space-x-3">
        <Link className="btn-primary" href="/landlord/create">
          Create New Listing
        </Link>
        <Link className="btn-outline" href="/search">
          View My Area
        </Link>
      </div>
      <p className="mt-6 text-neutral-600">More dashboard features coming soon.</p>
    </div>
  );
}

