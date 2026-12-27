import { timeoutMessage } from "../../apiTimeout";
import { Copy, CalendarDays, BriefcaseBusiness, Check } from "lucide-react";
import { useBookmarks, toggleBookmark } from "../../bookmarks";
import TopicIcon from "../../components/TopicIcon";
import Flight from "../../components/User/Flight";
import { request } from "../../session";
import { useEffect, useState } from "react";
import {
  Form,
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router";
import { useResource, type Item } from "../../catalog";
import { Bookmark, ArrowUpRight, Search } from "lucide-react";

const paths = {
  jobs: "jobposts",
  companies: "companies",
  categories: "categories",
};
type Kind = keyof typeof paths;
function open(job: Item) {
  return (
    job.isActive && (!job.lastDate || Date.parse(job.lastDate) >= Date.now())
  );
}
function Status({ error, retry }: { error?: string; retry: () => void }) {
  return error ? (
    <div role="alert" className="panel">
      {error === timeoutMessage
        ? timeoutMessage
        : "Could not load this information."}{" "}
      <button className="link" onClick={retry}>
        Try again
      </button>
    </div>
  ) : (
    <div
      role="status"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      <span className="sr-only">Loading...</span>
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          aria-hidden="true"
          className="panel motion-safe:animate-pulse flex gap-4"
        >
          <span className="size-12 rounded-xl bg-blue-100" />
          <div className="flex-1 space-y-2">
            <div className="h-5 w-2/3 rounded bg-slate-200" />
            <div className="h-4 w-1/2 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
function JobViews({ job }: { job: Item }) {
  const [recorded, setRecorded] = useState(false);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      request("jobposts/" + encodeURIComponent(job.id) + "/view", "POST")
        .then(() => {
          if (active) setRecorded(true);
        })
        .catch(() => {
          /* Keep the last known count if tracking is unavailable. */
        });
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [job.id]);
  if (typeof job.viewCount !== "number") return null;
  const count = job.viewCount + Number(recorded);
  return (
    <p className="text-sm text-slate-500">
      {count} {count === 1 ? "view" : "views"}
    </p>
  );
}

function Save({ id, title }: { id: string; title?: string }) {
  const saved = useBookmarks().has(id);
  const label = saved ? "Remove from saved jobs" : "Save on this device";
  return (
    <button
      className={
        title
          ? "rounded-xl text-blue-700 p-2 hover:bg-blue-50"
          : "link flex items-center gap-2"
      }
      aria-pressed={saved}
      aria-label={title ? label + ": " + title : label}
      title={label}
      onClick={() => toggleBookmark(id)}
    >
      <Bookmark
        aria-hidden="true"
        size={20}
        fill={saved ? "currentColor" : "none"}
      />
      {!title && (saved ? "Saved on this device" : label)}
    </button>
  );
}
function Cards({ items, kind }: { items: Item[]; kind: Kind }) {
  const location = useLocation();
  if (!items.length)
    return (
      <p className="panel text-center bg-blue-50/60 text-slate-600">
        No {kind} found.
      </p>
    );
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, index) => (
        <article
          className="panel flex gap-2 items-center hover:border-blue-400 hover:shadow-md motion-safe:hover:-translate-y-1 transition group"
          key={item.id}
        >
          <Link
            className="flex items-center flex-1 min-w-0 gap-3"
            state={
              location.pathname === "/" + kind ? { fromList: kind } : undefined
            }
            to={"/" + kind + "/" + encodeURIComponent(item.id)}
          >
            <TopicIcon
              name={kind === "categories" ? item.name || "" : kind}
              index={index}
            />
            <div className="flex-1 min-w-0">
              {item.companyName && (
                <p className="text-sm text-blue-700 mb-2">{item.companyName}</p>
              )}
              <h3 className="font-semibold text-lg">
                {item.title || item.name}
              </h3>
              <p className="text-sm text-slate-500 mt-1 empty:hidden">
                {[
                  item.categoryName,
                  item.vacationTypeName,
                  item.subCategories?.length
                    ? item.subCategories.length + " subcategories"
                    : "",
                ]
                  .filter(Boolean)
                  .join(" / ")}
              </p>
            </div>
            {kind !== "jobs" && (
              <ArrowUpRight
                aria-hidden="true"
                className="shrink-0 text-slate-400 group-hover:text-blue-600"
                size={19}
              />
            )}
          </Link>
          {kind === "jobs" && <Save id={item.id} title={item.title || "Job"} />}
        </article>
      ))}
    </div>
  );
}
export default function Directory({
  kind,
  preview = false,
}: {
  kind: Kind;
  preview?: boolean;
}) {
  const { data, error, retry } = useResource<Item[]>(paths[kind]);
  const [params, setParams] = useSearchParams();
  const query = preview ? "" : params.get("q") || "";
  const filter = (key: string) =>
    !preview && kind === "jobs" ? params.get(key) || "" : "";
  const type = filter("type"),
    category = filter("category"),
    company = filter("company");
  const byDeadline = filter("sort") === "deadline";
  const choices = [
    ["category", "Category", "categoryName", "All categories"],
    ["company", "Employer", "companyName", "All employers"],
    ["type", "Job type", "vacationTypeName", "All job types"],
  ] as const;
  const saved = !preview && kind === "jobs" && params.has("saved");
  const ids = useBookmarks();
  const limit = preview
    ? 6
    : Math.max(24, Math.floor(Number(params.get("limit"))) || 24);
  const rows = (data || []).filter(
    (row) =>
      (kind !== "jobs" || open(row)) &&
      (!saved || ids.has(row.id)) &&
      (!category || row.categoryName === category) &&
      (!company || row.companyName === company) &&
      (!type || row.vacationTypeName === type) &&
      (!preview || !row.parentId) &&
      [
        row.name,
        row.title,
        row.companyName,
        row.categoryName,
        row.vacationTypeName,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (byDeadline) {
    const deadline = (row: Item) =>
      row.lastDate ? Date.parse(row.lastDate) : Infinity;
    rows.sort((a, b) => deadline(a) - deadline(b));
  }
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "limit") next.delete("limit");
    setParams(next, { replace: true, preventScrollReset: true });
  }
  return (
    <section className="shell">
      <div className="flex justify-between items-center gap-3">
        {preview ? (
          <h2 className="text-2xl font-bold capitalize">{kind}</h2>
        ) : (
          <h1 className="text-3xl font-bold capitalize">{kind}</h1>
        )}
        {preview && (
          <Link className="link" to={"/" + kind}>
            All {kind} &rarr;
          </Link>
        )}
      </div>
      {!preview && (
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 bg-white border border-blue-100 rounded-2xl p-3">
          <input
            className="field col-span-2 w-full md:flex-1 md:min-w-52"
            type="search"
            aria-label={"Search " + kind}
            placeholder={"Search " + kind}
            value={query}
            onChange={(e) => update("q", e.target.value)}
          />
          {kind === "jobs" && (
            <>
              {choices.map(([key, label, field, placeholder]) => {
                const values = new Set(
                  data
                    ?.filter(open)
                    .map((j) => j[field])
                    .filter((v): v is string => !!v),
                );
                if (filter(key)) values.add(filter(key));
                return (
                  <select
                    key={key}
                    className="field w-full sm:w-auto sm:max-w-52 text-sm"
                    aria-label={label}
                    value={filter(key)}
                    onChange={(e) => update(key, e.target.value)}
                  >
                    <option value="">{placeholder}</option>
                    {[...values]
                      .sort((a, b) => a.localeCompare(b))
                      .map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                  </select>
                );
              })}
              <select
                className="field w-full sm:w-auto text-sm"
                aria-label="Sort jobs"
                value={byDeadline ? "deadline" : ""}
                onChange={(e) => update("sort", e.target.value)}
              >
                <option value="">Default order</option>
                <option value="deadline">Closing soonest</option>
              </select>
              {(category || company || type || query || byDeadline) && (
                <button
                  className="link text-sm min-h-10 px-2"
                  onClick={() => {
                    setParams(saved ? { saved: "1" } : {}, {
                      replace: true,
                      preventScrollReset: true,
                    });
                  }}
                >
                  Clear filters
                </button>
              )}
              <button
                className="link inline-flex justify-center gap-1 items-center min-h-10 text-sm px-2 rounded-xl aria-pressed:bg-blue-100"
                aria-pressed={saved}
                onClick={() => update("saved", saved ? "" : "1")}
              >
                <Bookmark
                  size={16}
                  aria-hidden="true"
                  fill={saved ? "currentColor" : "none"}
                />
                {saved ? "Show all jobs" : "Saved jobs"}
              </button>
            </>
          )}
        </div>
      )}
      {!preview && data && (
        <p role="status" className="text-sm text-slate-600">
          {rows.length} {rows.length === 1 ? "result" : "results"}
        </p>
      )}
      {saved && data && !ids.size ? (
        <p className="panel">
          No saved jobs yet. Use the bookmark on a job to save it here.
        </p>
      ) : data ? (
        <Cards items={rows.slice(0, preview ? 6 : limit)} kind={kind} />
      ) : (
        <Status error={error} retry={retry} />
      )}
      {!preview && rows.length > limit && (
        <button
          className="link"
          onClick={() => update("limit", String(limit + 24))}
        >
          Show more ({rows.length - limit})
        </button>
      )}
    </section>
  );
}
function CopyLink() {
  const [result, setResult] = useState<"idle" | "copied" | "manual">("idle");
  return (
    <div className="space-y-2">
      <button
        className="link flex items-center gap-2"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(window.location.href);
            setResult("copied");
          } catch {
            setResult("manual");
          }
        }}
      >
        {result === "copied" ? <Check size={18} /> : <Copy size={18} />}
        <span aria-live="polite">
          {result === "copied" ? "Link copied" : "Copy link"}
        </span>
      </button>
      {result === "manual" && (
        <input
          aria-label="Listing link"
          className="field w-full text-sm"
          readOnly
          value={window.location.href}
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
    </div>
  );
}
export function Detail({ kind }: { kind: Kind }) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const {
    data: item,
    error,
    retry,
  } = useResource<Item>(paths[kind] + "/" + encodeURIComponent(id || ""));
  return (
    <section className="shell">
      {location.state?.fromList === kind ? (
        <button className="link" onClick={() => navigate(-1)}>
          &larr; Back to results
        </button>
      ) : (
        <Link className="link" to={"/" + kind}>
          &larr; All {kind}
        </Link>
      )}
      {!item ? (
        <Status error={error} retry={retry} />
      ) : (
        <>
          <title>{(item.title || item.name || kind) + " | Istapio"}</title>
          <div
            className={
              kind === "jobs"
                ? "grid lg:grid-cols-[minmax(0,1fr)_20rem] gap-5 items-start"
                : ""
            }
          >
            <article className="panel space-y-5">
              <TopicIcon name={kind} index={0} />
              <h1 className="font-bold text-3xl">{item.title || item.name}</h1>
              {item.companyId && (
                <Link
                  className="link block"
                  to={"/companies/" + item.companyId}
                >
                  {item.companyName}
                </Link>
              )}
              {item.categoryId && (
                <Link
                  className="link block"
                  to={"/categories/" + item.categoryId}
                >
                  {item.categoryName}
                </Link>
              )}
              {item.companyName && !item.companyId && (
                <p className="text-blue-700">{item.companyName}</p>
              )}
              {item.description && (
                <h2 className="font-semibold border-t pt-5">Description</h2>
              )}
              <p className="whitespace-pre-line">{item.description}</p>
              {item.requirements && (
                <>
                  <h2 className="font-semibold">Requirements</h2>
                  <p className="whitespace-pre-line">{item.requirements}</p>
                </>
              )}
              {!!item.requiredSkills?.length && (
                <h2 className="font-semibold">Required skills</h2>
              )}
              {item.requiredSkills?.map((s) => (
                <span
                  className="inline-block rounded-full bg-blue-50 p-2 mr-2"
                  key={s.id}
                >
                  {s.name}
                </span>
              ))}
            </article>
            {kind === "jobs" && (
              <aside className="panel space-y-4 border-blue-100">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-bold text-lg">Job overview</h2>
                  <span
                    className={
                      "text-sm rounded-full px-3 py-1 " +
                      (open(item)
                        ? "bg-teal-100 text-teal-800"
                        : "bg-slate-100 text-slate-600")
                    }
                  >
                    {open(item) ? "Open" : "Closed"}
                  </span>
                </div>
                {item.vacationTypeName && (
                  <p className="flex items-center gap-2">
                    <BriefcaseBusiness size={18} />
                    {item.vacationTypeName}
                  </p>
                )}
                {item.lastDate && (
                  <p className="flex items-center gap-2">
                    <CalendarDays size={18} />
                    Deadline:{" "}
                    <time dateTime={item.lastDate}>
                      {new Date(item.lastDate).toLocaleDateString("en-GB", {
                        dateStyle: "medium",
                        timeZone: "UTC",
                      })}
                    </time>
                  </p>
                )}
                <JobViews key={"views-" + item.id} job={item} />
                <div className="border-t pt-4 space-y-4">
                  <Save key={item.id} id={item.id} />
                  <CopyLink key={"copy-" + item.id} />
                </div>
                <p className="text-sm text-slate-600">
                  Check the listing for the employer's application instructions.
                </p>
              </aside>
            )}
          </div>
          {!!item.subCategories?.length && (
            <Cards kind="categories" items={item.subCategories} />
          )}
          {kind !== "jobs" && (
            <>
              <h2 className="text-xl font-bold">Open jobs</h2>
              <Cards kind="jobs" items={item.jobPosts?.filter(open) || []} />
            </>
          )}
        </>
      )}
    </section>
  );
}
export function Home() {
  return (
    <>
      <section className="shell relative overflow-hidden rounded-3xl hero px-5 py-10 sm:p-12 lg:p-16">
        <h1 className="relative text-white text-4xl md:text-5xl lg:text-[3.5rem] lg:leading-[1.1] font-bold tracking-tight max-w-[640px]">
          Find the career that{" "}
          <span className="text-teal-200">accelerates</span> your growth.
        </h1>
        <Form
          action="/jobs"
          className="relative flex gap-2 max-w-xl bg-white shadow-lg rounded-2xl p-2 items-center"
        >
          <Search className="ml-2 text-slate-500" size={20} />
          <input
            name="q"
            aria-label="Search jobs"
            placeholder="Job or company"
            className="min-w-0 flex-1 placeholder:text-slate-500"
          />
          <button className="primary">Search</button>
        </Form>
        <Flight />
      </section>
      <Directory kind="categories" preview />
      <Directory kind="jobs" preview />
    </>
  );
}
