import { Link } from "react-router";
import { Search, Layers, Bookmark } from "lucide-react";
const options = [
  {
    to: "/jobs",
    Icon: Search,
    title: "Find a job",
    text: "Search by role or employer. Narrow your results by job type and sort by closing date.",
  },
  {
    to: "/categories",
    Icon: Layers,
    title: "Explore categories",
    text: "Browse industries and follow subcategories to discover related roles.",
  },
  {
    to: "/jobs?saved=1",
    Icon: Bookmark,
    title: "Revisit saved jobs",
    text: "Bookmarks stay in this browser on this device. Check the listing for application instructions.",
  },
];
export default function AboutPage() {
  return (
    <section className="shell">
      <header className="hero px-6 py-12 md:p-16 rounded-3xl text-white">
        <h1 className="text-4xl font-bold mb-4">About Istapio</h1>
        <p className="max-w-xl text-lg text-blue-50">
          Istapio brings job listings, employers and career fields together so
          you can compare openings and keep track of the ones that interest you.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-3">
        {options.map(({ to, Icon, title, text }) => (
          <Link
            key={to}
            to={to}
            className="panel space-y-3 hover:border-blue-500"
          >
            <Icon aria-hidden="true" className="text-blue-600" />
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="text-slate-600">{text}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
