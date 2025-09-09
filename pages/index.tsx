import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-100 p-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-6">
        🚀 QueryWright Demo
      </h1>
      <p className="text-lg text-gray-600 mb-8">
        Natural Language Interface for Placement Management
      </p>

      <div className="flex flex-col space-y-4">
        <Link
          href="/api/students"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700"
        >
          View Students API
        </Link>
        <Link
          href="/api/jobs"
          className="px-6 py-3 bg-green-600 text-white rounded-lg shadow hover:bg-green-700"
        >
          View Jobs API
        </Link>
        <Link
          href="/api/companies"
          className="px-6 py-3 bg-purple-600 text-white rounded-lg shadow hover:bg-purple-700"
        >
          View Companies API
        </Link>
        <Link
          href="/api/applications"
          className="px-6 py-3 bg-orange-600 text-white rounded-lg shadow hover:bg-orange-700"
        >
          View Applications API
        </Link>
        <Link
          href="/analytics"
          className="px-6 py-3 bg-pink-600 text-white rounded-lg shadow hover:bg-pink-700"
        >
          📊 View Analytics
        </Link>
      </div>
    </main>
  );
}
