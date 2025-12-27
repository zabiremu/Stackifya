import { useEffect, useState } from "react";
import { fetchMe, Me } from "../api/me";

export function useMe() {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await fetchMe();
        if (mounted) setMe(data);
      } catch (e: any) {
        if (mounted)
          setError(typeof e === "string" ? e : "Failed to load user");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return { me, loading, error, setMe };
}
