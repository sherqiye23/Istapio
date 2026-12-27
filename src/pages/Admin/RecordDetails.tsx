import { timeoutMessage } from "../../apiTimeout";
import { useEffect, useRef, useState } from "react";
import { useResource, type Item } from "../../catalog";
import { jobStatus, resources, type Resource } from "./resources";

export function LogoInput() {
  const [file, setFile] = useState<File>();
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (!file || !image.current) return;
    const src = URL.createObjectURL(file);
    image.current.src = src;
    return () => URL.revokeObjectURL(src);
  }, [file]);
  return (
    <div className="grid gap-2 min-w-0">
      <label htmlFor="logo">Logo</label>
      <input
        id="logo"
        className="field w-full"
        type="file"
        accept="image/*"
        name="Logo"
        onChange={(e) => setFile(e.target.files?.[0])}
      />
      {file && (
        <img
          ref={image}
          className="size-24 rounded-xl border object-contain bg-white"
          alt="Logo preview"
        />
      )}
    </div>
  );
}

export default function RecordDetails({
  kind,
  row,
  close,
}: {
  kind: Resource;
  row: Item;
  close: () => void;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const { data, error, retry } = useResource<Item>(
    kind + "/" + encodeURIComponent(row.id),
  );
  useEffect(() => {
    modal.current?.showModal();
  }, []);
  const fields = data
    ? [
        ["Company", data.companyName],
        ["Owner", data.userName],
        ["Category", data.categoryName],
        ["Job type", data.vacationTypeName],
        ["Status", kind === "jobposts" ? jobStatus(data) : undefined],
        ["Views", data.viewCount],
        [
          "Deadline",
          data.lastDate ? new Date(data.lastDate).toLocaleString() : undefined,
        ],
        ["Description", data.description],
        ["Requirements", data.requirements],
        ["Value", data.value],
      ]
    : [];
  const groups: [string, Item[] | undefined][] = [
    ["Subcategories", data?.subCategories],
    ["Required skills", data?.requiredSkills],
    ["Related jobs", data?.jobPosts],
    ["Users", data?.users],
  ];
  return (
    <dialog
      ref={modal}
      onClose={close}
      aria-labelledby="details-heading"
      className="m-auto w-[min(92vw,36rem)] max-h-[85vh] overflow-y-auto rounded-2xl p-6 space-y-4 shadow-xl backdrop:bg-slate-950/50 break-words"
    >
      <div className="flex justify-between items-center gap-3">
        <span className="text-sm text-slate-500">{resources[kind]}</span>
        <button className="link" onClick={() => modal.current?.close()}>
          Close
        </button>
      </div>
      <h2 className="font-bold text-xl" id="details-heading">
        {row.name || row.title || row.key}
      </h2>
      {error ? (
        <p role="alert">
          {error === timeoutMessage
            ? timeoutMessage
            : "Could not load details."}{" "}
          <button className="link" onClick={retry}>
            Retry
          </button>
        </p>
      ) : !data ? (
        <p role="status">Loading...</p>
      ) : (
        <>
          <dl className="space-y-3">
            {fields.map(([title, value]) =>
              value != null && value !== "" ? (
                <div key={title}>
                  <dt className="text-sm text-slate-500">{title}</dt>
                  <dd className="whitespace-pre-line">{value}</dd>
                </div>
              ) : null,
            )}
          </dl>
          {groups.map(
            ([title, items]) =>
              items && (
                <section key={title}>
                  <h3 className="font-semibold mb-2">
                    {title} ({items.length})
                  </h3>
                  <ul className="space-y-1 list-disc pl-5">
                    {items.map((item) => (
                      <li key={item.id}>
                        {item.jobPostTitle ||
                          item.title ||
                          item.name ||
                          item.userName ||
                          item.id}
                      </li>
                    ))}
                  </ul>
                </section>
              ),
          )}
          <p className="text-sm text-slate-500">ID: {row.id}</p>
        </>
      )}
    </dialog>
  );
}
