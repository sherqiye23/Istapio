import { Link } from "react-router";
export default function AboutPage() {
  return (
    <section className="shell">
      <h1 className="text-3xl font-bold">About Istapio</h1>
      <p>
        Explore employers, browse openings by category and save jobs on this
        device. Each listing includes the employer’s requirements and any
        application instructions they provide.
      </p>
      <Link className="link" to="/jobs">
        Explore jobs &rarr;
      </Link>
    </section>
  );
}
