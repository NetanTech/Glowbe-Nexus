"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  USER_UPDATED_EVENT,
  clearSession,
  fetchCurrentUser,
  getCachedUser,
  removeAvatar,
  uploadAvatar,
  type CurrentUser,
} from "@/src/lib/auth-api";
import {
  DISPLAY_CURRENCY_EVENT,
  getDisplayCurrency,
  setDisplayCurrency,
  type DisplayCurrency,
} from "@/src/lib/display-currency";
import { exportMyData, fetchDeletionCheck, requestAccountDeletion, type DeletionBlocker } from "@/src/lib/settings-api";
import { downloadFile, Flag } from "../../wallet/components/wallet-utils";
import { SetIcon } from "./icons";
import { Section, btnPrimary, btnSecondary, btnSmall } from "./ui";
import VerifyPhoneModal from "./VerifyPhoneModal";
import DeleteAccountModal from "./DeleteAccountModal";

type Profile = { firstName: string; lastName: string; email: string; phone: string; currency: DisplayCurrency };

const EMPTY_PROFILE: Profile = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  currency: "NGN",
};

function profileFromUser(user: CurrentUser): Profile {
  const [firstName = "", ...rest] = user.name.trim().split(/\s+/);
  return {
    firstName,
    lastName: rest.join(" "),
    email: user.email,
    phone: user.phone_number || "",
    currency: user.display_currency === "USD" || user.display_currency === "NGN" ? user.display_currency : getDisplayCurrency(),
  };
}

const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

const input =
  "mt-1.5 w-full rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2.5 text-[13px] text-[#1B2430] outline-none focus:border-[#23406A]";

const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function ProfileTab() {
  const router = useRouter();
  const [saved, setSaved] = useState<Profile>(EMPTY_PROFILE);
  const [form, setForm] = useState<Profile>(EMPTY_PROFILE);
  const [profileReady, setProfileReady] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState<"uploading" | "removing" | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [status, setStatus] = useState("");
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [exportBusy, setExportBusy] = useState(false);
  const [exportNote, setExportNote] = useState("");
  const [deletionBusy, setDeletionBusy] = useState(false);
  const [deletionError, setDeletionError] = useState("");
  const [blockers, setBlockers] = useState<DeletionBlocker[]>([]);
  const [blockersLoading, setBlockersLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  const initials = `${form.firstName.slice(0, 1)}${form.lastName.slice(0, 1)}`.toUpperCase() || "IA";
  const dirty = (Object.keys(form) as (keyof Profile)[]).some((k) => form[k] !== saved[k]);

  useClientLayoutEffect(() => {
    const applyUser = (user: CurrentUser | null) => {
      if (!user) return;
      const next = profileFromUser(user);
      setPhoto(user.profile_picture);
      setSaved(next);
      setForm((current) => {
        const untouched =
          current.firstName === EMPTY_PROFILE.firstName &&
          current.lastName === EMPTY_PROFILE.lastName &&
          current.email === EMPTY_PROFILE.email;
        return untouched ? next : { ...current, currency: next.currency };
      });
      setProfileReady(true);
    };

    applyUser(getCachedUser());
    const currency = getDisplayCurrency();
    setSaved((current) => ({ ...current, currency }));
    setForm((current) => ({ ...current, currency }));

    let active = true;
    if (!getCachedUser()) {
      fetchCurrentUser().then((user) => {
        if (active) applyUser(user);
      });
    }

    const onUpdated = (event: Event) => applyUser((event as CustomEvent<CurrentUser>).detail);
    const onCurrency = (event: Event) => {
      const next = (event as CustomEvent<DisplayCurrency>).detail;
      if (next !== "USD" && next !== "NGN") return;
      setSaved((current) => ({ ...current, currency: next }));
      setForm((current) => ({ ...current, currency: next }));
    };
    window.addEventListener(USER_UPDATED_EVENT, onUpdated);
    window.addEventListener(DISPLAY_CURRENCY_EVENT, onCurrency);
    return () => {
      active = false;
      window.removeEventListener(USER_UPDATED_EVENT, onUpdated);
      window.removeEventListener(DISPLAY_CURRENCY_EVENT, onCurrency);
    };
  }, []);

  async function changePhoto(file: File) {
    setPhotoError("");
    if (!AVATAR_TYPES.includes(file.type)) return setPhotoError("Use a JPG, PNG or WebP image.");
    if (file.size > MAX_AVATAR_BYTES) return setPhotoError("Photo must be 5 MB or smaller.");

    const previous = photo;
    const preview = URL.createObjectURL(file);
    setPhoto(preview);
    setPhotoBusy("uploading");
    try {
      const user = await uploadAvatar(file);
      setPhoto(user?.profile_picture ?? previous);
    } catch (err) {
      setPhoto(previous);
      setPhotoError(err instanceof Error ? err.message : "Could not upload your photo.");
    } finally {
      URL.revokeObjectURL(preview);
      setPhotoBusy(null);
    }
  }

  async function deletePhoto() {
    setPhotoError("");
    setPhotoBusy("removing");
    try {
      await removeAvatar();
      setPhoto(null);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : "Could not remove your photo.");
    } finally {
      setPhotoBusy(null);
    }
  }

  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => setForm((f) => ({ ...f, [key]: value }));

  function commit() {
    setSaved(form);
    setDisplayCurrency(form.currency);
    setStatus("Changes saved");
    setTimeout(() => setStatus(""), 2000);
  }

  function save() {
    if (!form.firstName.trim() || !form.lastName.trim()) return setStatus("First and last name are required");
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setStatus("Enter a valid email address");
    if (form.phone.replace(/\s/g, "") !== saved.phone.replace(/\s/g, "")) return setVerifyOpen(true);
    commit();
  }

  if (!profileReady) {
    return <div className="mt-6 h-64 animate-pulse rounded-xl bg-[#F8F9FB]" />;
  }

  return (
    <>
      <div className="divide-y divide-[#ECEEF2]">
        <Section title="Profile photo" description="Shown on your account and support conversations.">
          <div className="flex flex-wrap items-center gap-4">
            <span className="relative h-14 w-14 shrink-0">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt="Profile" className="h-14 w-14 rounded-full object-cover" />
              ) : (
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#23406A] text-[16px] font-semibold text-white">
                  {initials}
                </span>
              )}
              {photoBusy && (
                <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40">
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                </span>
              )}
            </span>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) changePhoto(f);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={!!photoBusy}
              onClick={() => fileRef.current?.click()}
              className={`flex items-center gap-2 ${btnSmall} disabled:opacity-60`}
            >
              <SetIcon name="image" size={15} />
              {photoBusy === "uploading" ? "Uploading..." : "Upload new photo"}
            </button>
            {photo && (
              <button
                type="button"
                disabled={!!photoBusy}
                onClick={deletePhoto}
                className="text-[12px] font-medium text-[#DC2626] hover:underline disabled:opacity-60"
              >
                {photoBusy === "removing" ? "Removing..." : "Remove"}
              </button>
            )}
            <p className={`w-full text-[11px] ${photoError ? "text-[#DC2626]" : "text-[#8B93A1]"}`}>
              {photoError || "JPG, PNG or WebP, up to 5 MB. We crop it to a square."}
            </p>
          </div>
        </Section>

        <Section title="Personal information" description="Keep these details accurate. They must match your verified identity.">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[12px] font-medium text-[#344054]">First name</span>
              <input value={form.firstName} onChange={(e) => set("firstName", e.target.value)} className={input} />
            </label>
            <label className="block">
              <span className="text-[12px] font-medium text-[#344054]">Last name</span>
              <input value={form.lastName} onChange={(e) => set("lastName", e.target.value)} className={input} />
            </label>
            <label className="block">
              <span className="flex items-center gap-2 text-[12px] font-medium text-[#344054]">
                Email address
                <span className="rounded-full bg-[#E7F6EC] px-2 py-0.5 text-[10px] font-medium text-[#16A34A]">Verified</span>
              </span>
              <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={input} />
            </label>
            <label className="block">
              <span className="text-[12px] font-medium text-[#344054]">Phone number</span>
              <span className="mt-1.5 flex items-center gap-2 rounded-lg border border-[#E7EAF0] bg-white px-3.5 py-2.5 focus-within:border-[#23406A]">
                <Flag currency="NGN" />
                <input
                  ref={phoneRef}
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value.replace(/[^\d+ ]/g, ""))}
                  inputMode="tel"
                  className="w-full bg-transparent text-[13px] text-[#1B2430] outline-none"
                />
              </span>
            </label>
            <div className="sm:col-span-2">
              <span className="text-[12px] font-medium text-[#344054]">Country</span>
              <div className="mt-1.5 flex items-center justify-between rounded-lg border border-[#E7EAF0] bg-[#F8F9FB] px-3.5 py-2.5 text-[13px] text-[#667085]">
                <span className="flex items-center gap-2">
                  <Flag currency="NGN" /> Nigeria
                </span>
                <SetIcon name="lock" size={15} />
              </div>
              <p className="mt-1.5 text-[11px] text-[#8B93A1]">
                Your country is set at sign-up and linked to your verification. Contact support to change it.
              </p>
            </div>
          </div>
        </Section>

        <Section title="Identity verification" description="Required before your first investment and any withdrawal.">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D1FADF] bg-[#ECFDF3] px-4 py-3.5">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#16A34A]">
                <SetIcon name="shield" size={16} />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-[#166534]">You&apos;re verified</p>
                <p className="text-[11px] text-[#15803D]">
                  Name matched: {form.firstName} {form.lastName}
                </p>
              </div>
            </div>
            <span className="text-[12px] font-medium text-[#16A34A]">Approved</span>
          </div>
        </Section>

        <Section title="Display currency" description="How prices and totals are shown across Glowbe Nexus.">
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                { id: "NGN", title: "Nigerian Naira (NGN)", sub: "Detected from your location" },
                { id: "USD", title: "US Dollar (USD)", sub: "Approximate conversions shown with ≈" },
              ] as const
            ).map((option) => {
              const selected = form.currency === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                  set("currency", option.id);
                  setSaved((current) => ({ ...current, currency: option.id }));
                  setDisplayCurrency(option.id);
                }}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors ${
                    selected ? "border-[#23406A] bg-[#F4F7FB]" : "border-[#E7EAF0] bg-white hover:bg-[#FAFBFD]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Flag currency={option.id} />
                    <span>
                      <span className="block text-[13px] font-medium text-[#1B2430]">{option.title}</span>
                      <span className="block text-[11px] text-[#8B93A1]">{option.sub}</span>
                    </span>
                  </span>
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      selected ? "border-[#23406A]" : "border-[#CBD5E1]"
                    }`}
                  >
                    {selected && <span className="h-2 w-2 rounded-full bg-[#23406A]" />}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 flex items-start gap-1.5 text-[11px] text-[#8B93A1]">
            <SetIcon name="info" size={13} className="mt-px shrink-0" />
            This only changes how amounts are displayed. Your NGN and USD wallets and investments always stay in their own currency.
          </p>
        </Section>

        <Section title="Your data" description="Download a copy of your data or ask us to delete your account.">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#ECEEF2] bg-white px-4 py-3.5">
              <div className="flex items-center gap-3">
                <SetIcon name="export" size={16} className="shrink-0 text-[#475467]" />
                <div>
                  <p className="text-[13px] font-medium text-[#1B2430]">Export my data</p>
                  <p className="text-[11px] text-[#8B93A1]">
                    {exportNote || "Download a copy of your Glowbe Nexus data"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={exportBusy}
                onClick={async () => {
                  setExportBusy(true);
                  setExportNote("");
                  try {
                    const data = await exportMyData();
                    downloadFile(`glowbe-nexus-export-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2), "application/json");
                    setExportNote("Downloaded. We also emailed a confirmation.");
                  } catch (err) {
                    setExportNote(err instanceof Error ? err.message : "Could not export your data.");
                  } finally {
                    setExportBusy(false);
                  }
                }}
                className={`${btnSmall} disabled:opacity-50`}
              >
                {exportBusy ? "Preparing..." : "Export"}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#FECACA] bg-[#FFF5F5] px-4 py-3.5">
              <div className="flex items-center gap-3">
                <SetIcon name="trash" size={16} className="shrink-0 text-[#DC2626]" />
                <div>
                  <p className="text-[13px] font-medium text-[#DC2626]">Delete account</p>
                  <p className="text-[11px] text-[#8B93A1]">Includes your verification data at Dojah</p>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  setDeleteOpen(true);
                  setDeletionError("");
                  setBlockersLoading(true);
                  try {
                    const check = await fetchDeletionCheck();
                    setBlockers(check.blockers);
                  } catch (err) {
                    setBlockers([]);
                    setDeletionError(err instanceof Error ? err.message : "Could not check your account.");
                  } finally {
                    setBlockersLoading(false);
                  }
                }}
                className="px-2 py-1 text-[12px] font-medium text-[#DC2626] hover:underline"
              >
                Delete
              </button>
            </div>
          </div>
        </Section>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#ECEEF2] pt-6">
        {status && (
          <span className={`mr-auto text-[12px] font-medium ${status === "Changes saved" ? "text-[#16A34A]" : "text-[#DC2626]"}`}>
            {status}
          </span>
        )}
        <button type="button" onClick={() => setForm(saved)} disabled={!dirty} className={`${btnSecondary} disabled:opacity-50`}>
          Discard
        </button>
        <button type="button" onClick={save} disabled={!dirty} className={btnPrimary}>
          Save changes
        </button>
      </div>

      {verifyOpen && (
        <VerifyPhoneModal
          phone={form.phone}
          onClose={() => setVerifyOpen(false)}
          onChangeNumber={() => {
            setVerifyOpen(false);
            setTimeout(() => phoneRef.current?.focus(), 0);
          }}
          onVerified={() => {
            setVerifyOpen(false);
            commit();
          }}
        />
      )}

      {deleteOpen && (
        <DeleteAccountModal
          blockers={blockers}
          loading={blockersLoading}
          error={deletionError}
          pending={deletionBusy}
          onClose={() => setDeleteOpen(false)}
          onRequest={async () => {
            setDeletionBusy(true);
            setDeletionError("");
            try {
              await requestAccountDeletion();
              clearSession();
              router.push("/login");
            } catch (err) {
              setDeletionError(err instanceof Error ? err.message : "Could not delete your account.");
              setDeletionBusy(false);
            }
          }}
        />
      )}
    </>
  );
}
