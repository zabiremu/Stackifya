import { useEffect, useState } from "react";
import type React from "react";
import api from "../../api/apiService";

export default function UserMetaCard() {
  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");
  // const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [avatarFile] = useState<File | null>(null);

  const [avatarUrl, setAvatarUrl] = useState<string>("/images/user/owner.jpg");

  useEffect(() => {
    api
      .get("/get-user-data")
      .then((res) => {
        const envelope = (res?.data as Record<string, unknown>) ?? {};
        const d = (envelope?.data as Record<string, unknown>) ?? envelope;
        const name = String(d?.name ?? "");
        const parts = name.trim().split(" ");
        setFirstName(parts[0] ?? "");
        setLastName(parts.slice(1).join(" ") ?? "");
        // setEmail(String(d?.email ?? ""));
        setPhone(String(d?.phone ?? ""));
        const raw = String(d?.avatar ?? "");
        const base = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
        const url = raw ? `${base ? base + "/storage/" : "/storage/"}${raw}` : "/images/user/owner.jpg";
        setAvatarUrl(url);
      })
      .catch((e) => { void e; });
  }, []);
  // @ts-ignore
  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData();
    const name = [firstName, lastName].filter((s) => s && s.trim().length).join(" ");
    if (name) form.append("name", name);
    form.append("phone", phone ?? "");
    if (avatarFile) form.append("avatar", avatarFile);

    try {
      const res = await api.put("/me", form);
      const envelope = (res?.data as Record<string, unknown>) ?? {};
      const d = (envelope?.data as Record<string, unknown>) ?? envelope;
      const updatedName = String(d?.name ?? name);
      const parts = updatedName.trim().split(" ");
      setFirstName(parts[0] ?? firstName);
      setLastName(parts.slice(1).join(" ") ?? lastName);
      setPhone(String(d?.phone ?? phone));
      const raw = String(d?.avatar ?? "");
      const base = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
      const url = raw ? `${base ? base + "/storage/" : "/storage/"}${raw}` : "/images/user/owner.jpg";
      setAvatarUrl(url);
    } catch (e) { void e; }
  };
  return (
    <>
      <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-col items-center w-full gap-6 xl:flex-row">
            <div className="w-20 h-20 overflow-hidden border border-gray-200 rounded-full dark:border-gray-800">
              <img src={avatarUrl} alt="user" />
            </div>
            <div className="order-3 xl:order-2">
              <h4 className="mb-2 text-lg font-semibold text-center text-gray-800 dark:text-white/90 xl:text-left">
                {[firstName, lastName].filter((s) => s && s.trim().length).join(" ")}
              </h4>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
