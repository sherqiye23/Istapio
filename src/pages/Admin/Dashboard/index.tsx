import { timeoutMessage } from "../../../apiTimeout";
import TopicIcon from "../../../components/TopicIcon";
import { Link } from "react-router";
import { keys, resources, route, type Resource, jobStatus } from "../resources";
import { useResource, type Item } from "../../../catalog";

function Count({
  kind,
  jobs,
}: {
  kind: Resource;
  jobs: ReturnType<typeof useResource<Item[]>>;
}) {
  const result = useResource<Item[]>(kind === "jobposts" ? "" : kind);
  const { data, error } = kind === "jobposts" ? jobs : result;
  return (
    <Link
      className="panel flex flex-wrap gap-3 items-center hover:border-blue-500"
      to={route(kind)}
    >
      <TopicIcon name={resources[kind]} index={keys.indexOf(kind)} />
      <span>{resources[kind]}</span>
      <strong
        className={"ml-auto " + (error ? "text-sm text-slate-500" : "text-2xl")}
      >
        {error ? "Unavailable" : (data?.length ?? "...")}
      </strong>
    </Link>
  );
}
const colors = {
  Open: "bg-teal-500",
  Expired: "bg-amber-500",
  Inactive: "bg-slate-400",
};
function Summary({ jobs }: { jobs: Item[] }) {
  const stats = { Open: 0, Expired: 0, Inactive: 0 };
  const upcoming = jobs
    .filter((job) => {
      const status = jobStatus(job);
      stats[status]++;
      return status === "Open" && job.lastDate;
    })
    .sort((a, b) => Date.parse(a.lastDate!) - Date.parse(b.lastDate!))
    .slice(0, 5);
  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <article className="panel space-y-5">
        <h2 className="text-lg font-semibold">Job status</h2>
        {Object.entries(stats).map(([key, count]) => (
          <div key={key}>
            <div className="flex justify-between mb-2 text-sm">
              <span>{key}</span>
              <strong>{count}</strong>
            </div>
            <div
              aria-hidden="true"
              className="h-2.5 bg-slate-400/20 rounded-full overflow-hidden"
            >
              <div
                className={
                  "h-full rounded-full " + colors[key as keyof typeof colors]
                }
                style={{ width: (100 * count) / (jobs.length || 1) + "%" }}
              />
            </div>
          </div>
        ))}
      </article>
      <article className="panel space-y-3">
        <h2 className="text-lg font-semibold">Upcoming deadlines</h2>
        {upcoming.length === 0 && (
          <p className="text-slate-500">No upcoming deadlines.</p>
        )}
        {upcoming.map((job) => (
          <div
            key={job.id}
            className="flex flex-wrap justify-between gap-2 items-center"
          >
            <div>
              <p className="font-medium">{job.title}</p>
              <p className="text-sm text-slate-500">{job.companyName}</p>
            </div>
            <time dateTime={job.lastDate} className="text-sm">
              {new Date(job.lastDate!).toLocaleDateString("en-GB", {
                dateStyle: "medium",
                timeZone: "UTC",
              })}
            </time>
          </div>
        ))}
        <Link to="jobs" className="link inline-block">
          Manage jobs &rarr;
        </Link>
      </article>
    </div>
  );
}
export default function Dashboard() {
  const jobs = useResource<Item[]>("jobposts");
  return (
    <section className="space-y-5">
      <h1 className="font-bold text-3xl">Overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {keys.map((k) => (
          <Count key={k} kind={k} jobs={jobs} />
        ))}
      </div>
      {jobs.data ? (
        <Summary jobs={jobs.data} />
      ) : jobs.error ? (
        <div className="panel" role="alert">
          {jobs.error === timeoutMessage
            ? timeoutMessage
            : "Job statistics unavailable."}{" "}
          <button className="link" onClick={jobs.retry}>
            Try again
          </button>
        </div>
      ) : (
        <p role="status">Loading statistics...</p>
      )}
    </section>
  );
}
