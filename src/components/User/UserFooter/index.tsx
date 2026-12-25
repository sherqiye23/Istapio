import { Link } from "react-router";
export default function UserFooter() {
  return (
    <footer className="bg-[#12214a] text-blue-100">
      <div className="max-w-6xl mx-auto px-4 py-6 flex flex-wrap items-center gap-5 text-sm">
        <Link to="/" className="font-bold text-white mr-auto">
          © 2026 Istapio
        </Link>
        <Link to="/jobs">Jobs</Link>
        <Link to="/categories">Categories</Link>
        <Link to="/about">About</Link>
      </div>
    </footer>
  );
}
