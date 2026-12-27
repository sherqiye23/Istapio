import { useEffect, useState } from "react";
import { request } from "./session";

export interface Item {
  id: string;
  name?: string;
  title?: string;
  key?: string;
  value?: string;
  description?: string;
  requirements?: string;
  isActive?: boolean;
  lastDate?: string;
  companyId?: string;
  companyName?: string;
  categoryId?: string;
  categoryName?: string;
  vacationTypeId?: string;
  vacationTypeName?: string;
  parentId?: string;
  logoUrl?: string;
  viewCount?: number;
  subCategories?: Item[];
  requiredSkills?: Item[];
  jobPosts?: Item[];
  users?: Item[];
  jobPostTitle?: string;
  userName?: string;
}
export function useResource<T>(path: string) {
  const [version, reload] = useState(0);
  const key = path + ":" + version;
  const [result, setResult] = useState<{
    key: string;
    data?: T;
    error?: string;
  }>();
  useEffect(() => {
    let active = true;
    if (path)
      request<T>(path)
        .then((data) => {
          if (data == null) throw Error("No data returned");
          if (active) setResult({ key, data });
        })
        .catch((error) => {
          if (active)
            setResult({
              key,
              error: error instanceof Error ? error.message : String(error),
            });
        });
    return () => {
      active = false;
    };
  }, [path, key]);
  return {
    ...(result?.key === key ? result : {}),
    retry: () => reload((v) => v + 1),
  };
}
