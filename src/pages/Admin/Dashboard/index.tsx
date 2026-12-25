import { Link } from "react-router";
import { keys, resources, route, type Resource } from "../resources";
import { useResource, type Item } from "../../../catalog";

function Count({ kind }: { kind: Resource }) {
  const { data, error } = useResource<Item[]>(kind);
  return (
    <Link className="panel hover:border-blue-500" to={route(kind)}>
      {resources[kind]}
      <strong className="block mt-4 text-2xl">
        {error ? "Unavailable" : (data?.length ?? "...")}
      </strong>
    </Link>
  );
}
export default function Dashboard() {
  return (
    <section>
      <h1 className="font-bold text-3xl mb-6">Overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {keys.map((k) => (
          <Count key={k} kind={k} />
        ))}
      </div>
    </section>
  );
}
