import { useState } from "react";
import { toast } from "react-toastify";
import { useResource, type Item } from "../../catalog";
import { request } from "../../session";
import { resources, type Resource } from "./resources";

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
      {data
        ?.filter((r) => r.id !== exclude)
        .map((r) => (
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
        if (id) form.set(company ? "Id" : "id", id);
        const fields: Record<string, unknown> = Object.fromEntries(form);
        if (kind === "categories" && !fields.parentId) fields.parentId = null;
        if (jobs) {
          fields.isActive = form.has("isActive");
          fields.lastDate = fields.lastDate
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
      {company && (
        <label>
          Logo
          <input className="field" name="Logo" type="file" accept="image/*" />
        </label>
      )}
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
  const [edit, setEdit] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const rows = (data || []).filter((r) =>
    label(r).toLowerCase().includes(search.trim().toLowerCase()),
  );
  const index = Math.min(page, Math.max(0, Math.ceil(rows.length / 12) - 1));
  async function remove(row: Item) {
    if (!confirm("Delete " + label(row) + "? This cannot be undone.")) return;
    setBusy(true);
    try {
      await request(kind + "/" + row.id, "DELETE");
      toast.success("Deleted");
      retry();
    } catch (e) {
      toast.error(String(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="space-y-5">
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
          <input
            className="field w-full"
            type="search"
            aria-label="Search records"
            placeholder="Search records"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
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
                {rows.slice(index * 12, index * 12 + 12).map((row) => (
                  <div
                    className="flex flex-wrap gap-4 items-center py-3"
                    key={row.id}
                  >
                    <div className="flex-1 min-w-0">
                      {label(row)}
                      {kind === "jobposts" && (
                        <p className="text-sm text-slate-500">
                          {row.companyName} /{" "}
                          {row.isActive ? "Active" : "Inactive"}
                        </p>
                      )}
                    </div>
                    <button
                      className="link"
                      disabled={busy}
                      onClick={() => setEdit(row.id)}
                    >
                      Edit
                    </button>
                    <button
                      className="text-red-700"
                      disabled={busy}
                      onClick={() => remove(row)}
                    >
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
                  {index + 1} / {Math.max(1, Math.ceil(rows.length / 12))}
                </span>
                <button
                  disabled={(index + 1) * 12 >= rows.length}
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
