import { Eye, Pencil, Trash2, RotateCcw } from "lucide-react";
import RecordDetails, { LogoInput } from "./RecordDetails";
import { jobStatus } from "./resources";
import { useState, useRef } from "react";
import { toast } from "react-toastify";
import { useResource, type Item } from "../../catalog";
import { request } from "../../session";
import { resources, type Resource } from "./resources";

function allowedParents(rows: Item[], exclude?: string) {
  if (!exclude) return rows;
  const children = new Map<string, string[]>();
  for (const row of rows) {
    if (row.parentId) {
      const list = children.get(row.parentId) ?? [];
      list.push(row.id);
      children.set(row.parentId, list);
    }
  }
  const blocked = new Set([exclude]);
  for (const key of blocked) {
    for (const child of children.get(key) ?? []) blocked.add(child);
  }
  return rows.filter((row) => !blocked.has(row.id));
}

function Lookup({
  kind,
  name,
  value,
  exclude,
}: {
  kind: Resource;
  name: string;
  value?: string;
  exclude?: string;
}) {
  const { data, error, retry } = useResource<Item[]>(kind);
  if (error)
    return (
      <div role="alert">
        {error}{" "}
        <button type="button" className="link" onClick={retry}>
          Retry
        </button>
        <select className="field" required aria-label={name}>
          <option value="">Options unavailable</option>
        </select>
      </div>
    );
  const choices = allowedParents(data ?? [], exclude);
  const missing = value && !choices.some((row) => row.id === value);
  return (
    <select
      key={data ? "ready" : "loading"}
      className="field"
      required={name !== "parentId" || !data}
      name={name}
      defaultValue={value || ""}
    >
      <option value="">
        {data
          ? name === "parentId"
            ? "No parent"
            : "Select an option"
          : "Loading..."}
      </option>
      {missing && (
        <option value={value}>Current selection (unavailable)</option>
      )}
      {choices.map((r) => (
        <option key={r.id} value={r.id}>
          {r.name}
        </option>
      ))}
    </select>
  );
}
const label = (item: Item) => item.title || item.name || item.key || item.id;

function Editor({
  kind,
  id,
  close,
  refresh,
}: {
  kind: Resource;
  id: string;
  close: () => void;
  refresh: () => void;
}) {
  const path = kind + (id ? "/" + id : "");
  const { data, error, retry } = useResource<Item>(id ? path : "");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  if (id && !data)
    return (
      <div className="panel">
        {error || "Loading record..."}{" "}
        {error && (
          <button className="link" onClick={retry}>
            Retry
          </button>
        )}{" "}
        <button onClick={close}>Cancel</button>
      </div>
    );
  const company = kind === "companies";
  const jobs = kind === "jobposts";
  return (
    <form
      className="panel grid gap-4 max-w-2xl"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        if (busy) return;
        for (const name of [
          "title",
          "name",
          "Name",
          "key",
          "description",
          "Description",
        ]) {
          const raw = form.get(name);
          if (typeof raw === "string") {
            if (!raw.trim()) {
              setFailure("Required fields cannot contain only spaces.");
              return;
            }
            form.set(name, raw.trim());
          }
        }
        if (id) form.set(company ? "Id" : "id", id);
        const fields: Record<string, unknown> = Object.fromEntries(form);
        if (kind === "categories" && !fields.parentId) fields.parentId = null;
        if (jobs) {
          fields.isActive = form.has("isActive");
          fields.lastDate =
            data?.lastDate && fields.lastDate === data.lastDate.slice(0, 10)
              ? data.lastDate
              : fields.lastDate
                ? fields.lastDate + "T23:59:59Z"
                : null;
        }
        if (company && !(form.get("Logo") as File)?.size) form.delete("Logo");
        setBusy(true);
        setFailure("");
        try {
          await request(path, id ? "PUT" : "POST", company ? form : fields);
          toast.success("Saved");
          refresh();
          close();
        } catch (e) {
          setFailure(String(e));
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2 className="font-bold text-xl">{id ? "Edit" : "New record"}</h2>
      {kind === "settings" ? (
        <>
          <label>
            Key
            <input
              className="field"
              required
              name="key"
              defaultValue={data?.key}
            />
          </label>
          <label>
            Value
            <textarea
              className="field"
              required
              name="value"
              defaultValue={data?.value}
            />
          </label>
        </>
      ) : (
        <label>
          {jobs ? "Title" : "Name"}
          <input
            className="field"
            required
            pattern=".*\S.*"
            name={jobs ? "title" : company ? "Name" : "name"}
            defaultValue={data?.title || data?.name}
          />
        </label>
      )}
      {kind === "categories" && (
        <label>
          Parent category
          <Lookup
            kind="categories"
            name="parentId"
            value={data?.parentId}
            exclude={id}
          />
        </label>
      )}
      {(company || jobs) && (
        <label>
          Description
          <textarea
            className="field"
            rows={5}
            required
            name={company ? "Description" : "description"}
            defaultValue={data?.description}
          />
        </label>
      )}
      {company && <LogoInput />}
      {jobs && (
        <>
          <label>
            Requirements
            <textarea
              className="field"
              rows={4}
              name="requirements"
              defaultValue={data?.requirements}
            />
          </label>
          {!id && (
            <label>
              Company
              <Lookup kind="companies" name="companyId" />
            </label>
          )}
          <label>
            Category
            <Lookup
              kind="categories"
              name="categoryId"
              value={data?.categoryId}
            />
          </label>
          <label>
            Job type
            <Lookup
              kind="vacationtypes"
              name="vacationTypeId"
              value={data?.vacationTypeId}
            />
          </label>
          <label>
            Deadline (UTC)
            <input
              type="date"
              className="field"
              name="lastDate"
              defaultValue={data?.lastDate?.slice(0, 10)}
            />
          </label>
          <label>
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={data?.isActive ?? true}
            />{" "}
            Active
          </label>
        </>
      )}
      {failure && (
        <p className="text-red-700" role="alert">
          {failure}
        </p>
      )}
      <div className="flex gap-5">
        <button disabled={busy} className="primary">
          Save
        </button>
        <button disabled={busy} type="button" onClick={close}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function Manager({ kind }: { kind: Resource }) {
  const { data, error, retry } = useResource<Item[]>(kind);
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState<Item | null>(null);
  const [failure, setFailure] = useState("");
  const [edit, setEdit] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [detail, setDetail] = useState<Item | null>(null);
  const [size, setSize] = useState(12);
  const [sort, setSort] = useState("");
  const [status, setStatus] = useState("");
  const [parent, setParent] = useState("");
  const categories = new Map(
    (kind === "categories" ? data : [])?.map((r) => [r.id, r]),
  );
  function ancestry(row: Item) {
    const names: string[] = [];
    const seen = new Set([row.id]);
    let id = row.parentId;
    while (id && !seen.has(id)) {
      seen.add(id);
      const ancestor = categories.get(id);
      if (!ancestor) break;
      names.unshift(label(ancestor));
      id = ancestor.parentId;
    }
    return names.join(" / ");
  }
  const rows = (data || []).filter(
    (row) =>
      (!status || jobStatus(row) === status) &&
      (!parent ||
        (parent === "root" ? !row.parentId : row.parentId === parent)) &&
      [
        label(row),
        row.companyName,
        row.categoryName,
        row.vacationTypeName,
        ancestry(row),
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  if (sort)
    rows.sort(
      (a, b) =>
        label(a).localeCompare(label(b), undefined, { numeric: true }) *
        (sort === "asc" ? 1 : -1),
    );
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const index = Math.min(page, pages - 1);
  async function remove(row: Item) {
    if (busy) return;
    setFailure("");
    setBusy(true);
    try {
      await request(kind + "/" + row.id, "DELETE");
      dialog.current?.close();
      toast.success("Deleted");
      retry();
    } catch (e) {
      setFailure(String(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="space-y-5">
      {detail && (
        <RecordDetails row={detail} kind={kind} close={() => setDetail(null)} />
      )}
      <dialog
        ref={dialog}
        aria-labelledby="delete-title"
        aria-describedby="delete-body"
        className="m-auto w-[min(92vw,26rem)] rounded-2xl p-6 shadow-xl backdrop:bg-slate-950/50"
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
        onClose={() => setPending(null)}
      >
        <h2 id="delete-title" className="text-xl font-bold">
          Delete record?
        </h2>
        <p id="delete-body" className="my-4 break-words">
          This will permanently delete{" "}
          <strong>{pending && label(pending)}</strong> from {resources[kind]}.
        </p>
        {failure && (
          <p role="alert" className="text-red-700 mb-3">
            {failure}
          </p>
        )}
        <div className="flex justify-end gap-3">
          <button
            className="field"
            disabled={busy}
            onClick={() => dialog.current?.close()}
          >
            Cancel
          </button>
          <button
            disabled={busy || !pending}
            className="bg-red-700 rounded-xl px-4 py-2 text-white"
            onClick={() => pending && remove(pending)}
          >
            {busy ? "Deleting..." : "Confirm deletion"}
          </button>
        </div>
      </dialog>
      <div className="flex flex-wrap justify-between items-center gap-3">
        <h1 className="font-bold text-2xl">{resources[kind]}</h1>
        {edit === null && (
          <button className="primary" onClick={() => setEdit("")}>
            + Add record
          </button>
        )}
      </div>
      {edit !== null ? (
        <Editor
          kind={kind}
          id={edit}
          close={() => setEdit(null)}
          refresh={retry}
        />
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <input
              className="field w-full sm:flex-1 sm:min-w-44"
              type="search"
              aria-label="Search records"
              placeholder="Search records"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
            />
            {kind === "jobposts" && (
              <select
                aria-label="Job status"
                className="field"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(0);
                }}
              >
                <option value="">All statuses</option>
                <option>Open</option>
                <option>Inactive</option>
                <option>Expired</option>
              </select>
            )}
            {kind === "categories" && (
              <select
                aria-label="Parent filter"
                className="field"
                value={parent}
                onChange={(e) => {
                  setParent(e.target.value);
                  setPage(0);
                }}
              >
                <option value="">All categories</option>
                <option value="root">Top level only</option>
                {data?.map((row) => (
                  <option key={row.id} value={row.id}>
                    Under {label(row)}
                  </option>
                ))}
              </select>
            )}
            <select
              className="field"
              aria-label="Sort records"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(0);
              }}
            >
              <option value="">Default order</option>
              <option value="asc">A to Z</option>
              <option value="desc">Z to A</option>
            </select>
            <select
              className="field"
              aria-label="Rows per page"
              value={size}
              onChange={(e) => {
                setSize(Number(e.target.value));
                setPage(0);
              }}
            >
              {[12, 24, 48].map((n) => (
                <option key={n} value={n}>
                  {n} per page
                </option>
              ))}
            </select>
            {(search || sort || status || parent) && (
              <button
                className="link flex items-center gap-2 px-2 py-2"
                onClick={() => {
                  setPage(0);
                  setSearch("");
                  setSort("");
                  setParent("");
                  setStatus("");
                }}
              >
                <RotateCcw size={16} aria-hidden="true" />
                Reset filters
              </button>
            )}
          </div>
          {error ? (
            <div role="alert">
              {error}{" "}
              <button className="link" onClick={retry}>
                Retry
              </button>
            </div>
          ) : !data ? (
            <p>Loading...</p>
          ) : (
            <>
              <div className="panel divide-y">
                {!rows.length && "No records found."}
                {rows.slice(index * size, (index + 1) * size).map((row) => (
                  <div
                    className="flex flex-wrap gap-2 items-center py-3"
                    key={row.id}
                  >
                    <div className="w-full sm:w-auto sm:flex-1 min-w-0">
                      {kind === "categories" && row.parentId && (
                        <p className="text-slate-500 text-sm">
                          {ancestry(row)}
                        </p>
                      )}
                      {label(row)}
                      {kind === "jobposts" && (
                        <p className="text-sm text-slate-500">
                          {row.companyName} / {jobStatus(row)}
                        </p>
                      )}
                    </div>
                    <button
                      className="link inline-flex items-center gap-1.5 min-h-10 px-1 sm:px-2 rounded-lg hover:bg-blue-400/10 text-sm"
                      disabled={busy}
                      onClick={() => setDetail(row)}
                    >
                      <Eye size={16} aria-hidden="true" />
                      Details
                    </button>
                    <button
                      className="link inline-flex items-center gap-1.5 min-h-10 px-1 sm:px-2 rounded-lg hover:bg-blue-400/10 text-sm"
                      disabled={busy}
                      onClick={() => setEdit(row.id)}
                    >
                      <Pencil size={16} aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      className="text-red-700 inline-flex items-center gap-1.5 min-h-10 px-1 sm:px-2 rounded-lg hover:bg-red-400/10 text-sm sm:ml-2"
                      disabled={busy}
                      onClick={() => {
                        setPending(row);
                        setFailure("");
                        dialog.current?.showModal();
                      }}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex justify-between">
                <button disabled={!index} onClick={() => setPage(index - 1)}>
                  Previous
                </button>
                <span>
                  {index + 1} / {pages} · {rows.length} total
                </span>
                <button
                  disabled={index + 1 >= pages}
                  onClick={() => setPage(index + 1)}
                >
                  Next
                </button>
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
