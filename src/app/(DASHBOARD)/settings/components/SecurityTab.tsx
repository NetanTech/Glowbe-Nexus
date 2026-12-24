"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  fetchSessions,
  fetchTwoFaStatus,
  revokeOtherSessions,
  revokeSession,
  type AuthSession,
} from "@/src/lib/auth-api";
import { fetchSecurityProfile } from "@/src/lib/settings-api";
import { SetIcon, type SetIconName } from "./icons";
import { IconBadge, Section, btnSmall } from "./ui";
import ChangePasswordModal from "./ChangePasswordModal";
import BackupCodesModal from "./BackupCodesModal";
import Setup2faModal from "./Setup2faModal";
import Disable2faModal from "./Disable2faModal";

function Row({
  icon,
  title,
  tag,
  detail,
  action,
}: {
  icon: SetIconName;
  title: string;
  tag?: ReactNode;
  detail: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3.5">
      <div className="flex min-w-0 items-center gap-3">
        <IconBadge name={icon} />
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-[13px] font-medium text-[#1B2430]">
            {title}
            {tag}
          </p>
          <p className="mt-0.5 text-[11px] text-[#8B93A1]">{detail}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

const tag = (label: string, tone: "blue" | "grey" | "green") => {
  const tones = {
    blue: "bg-[#EAF1FB] text-[#23406A]",
    grey: "bg-[#F2F4F7] text-[#475467]",
    green: "bg-[#E7F6EC] text-[#16A34A]",
  };
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${tones[tone]}`}>{label}</span>;
};

function formatEnabledAt(value: string | null) {
  if (!value) return null;
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return null;
  }
}

export default function SecurityTab() {
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [codesOpen, setCodesOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [disableOpen, setDisableOpen] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState("Not changed yet");
  const [hasPassword, setHasPassword] = useState(true);
  const [sessions, setSessions] = useState<AuthSession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [enabledAt, setEnabledAt] = useState<string | null>(null);
  const [backupRemaining, setBackupRemaining] = useState(0);
  const [freshCodes, setFreshCodes] = useState<string[] | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchTwoFaStatus()
      .then((status) => {
        if (cancelled) return;
        setEnabled(status.enabled);
        setEnabledAt(status.enabledAt);
        setBackupRemaining(status.backupCodesRemaining);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setStatusLoading(false);
      });
    fetchSecurityProfile()
      .then((profile) => {
        if (cancelled) return;
        setHasPassword(profile.hasPassword);
        if (profile.passwordChangedAt) {
          setPasswordChanged(
            new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(
              new Date(profile.passwordChangedAt),
            ),
          );
        } else {
          setPasswordChanged(profile.hasPassword ? "Not changed yet" : "No password on this account");
        }
      })
      .catch(() => undefined);
    fetchSessions()
      .then((rows) => {
        if (!cancelled) setSessions(rows);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setSessionsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function flash(message: string) {
    setNotice(message);
    setTimeout(() => setNotice(""), 3500);
  }

  const enabledLabel = formatEnabledAt(enabledAt);

  return (
    <>
      {notice && (
        <p className="mt-6 flex items-center gap-2 rounded-xl bg-[#E7F6EC] px-4 py-3 text-[12px] font-medium text-[#166534]">
          <SetIcon name="checkCircle" size={15} />
          {notice}
        </p>
      )}

      <div className="divide-y divide-[#ECEEF2]">
        <Section title="Password" description="Use at least 8 characters with upper and lower case, a number and a symbol.">
          <div className="rounded-xl border border-[#ECEEF2]">
            <Row
              icon="key"
              title="Password"
              detail={hasPassword ? `Last changed ${passwordChanged}` : passwordChanged}
              action={
                <button type="button" onClick={() => setPasswordOpen(true)} className={btnSmall}>
                  {hasPassword ? "Change password" : "Password help"}
                </button>
              }
            />
          </div>
        </Section>

        <Section title="Two-factor authentication" description="Adds a second step at sign-in. It's required for every withdrawal.">
          {statusLoading ? (
            <div className="h-24 animate-pulse rounded-xl bg-[#F8F9FB]" />
          ) : enabled ? (
            <>
              <p className="flex items-center gap-2 rounded-xl bg-[#E7F6EC] px-4 py-3 text-[12px] font-medium text-[#166534]">
                <SetIcon name="checkCircle" size={15} />
                Two-factor authentication is on
              </p>
              <div className="mt-3 divide-y divide-[#F2F4F7] rounded-xl border border-[#ECEEF2]">
                <Row
                  icon="device"
                  title="Authenticator app"
                  tag={tag("Primary", "blue")}
                  detail={enabledLabel ? `Google Authenticator · added ${enabledLabel}` : "Google Authenticator or Authy"}
                  action={
                    <button type="button" onClick={() => setDisableOpen(true)} className={btnSmall}>
                      Turn off
                    </button>
                  }
                />
                <Row
                  icon="key"
                  title="Backup codes"
                  detail={`${backupRemaining} of 10 single-use codes remaining`}
                  action={
                    <button
                      type="button"
                      onClick={() => {
                        setFreshCodes(null);
                        setCodesOpen(true);
                      }}
                      className={btnSmall}
                    >
                      Manage
                    </button>
                  }
                />
              </div>
            </>
          ) : (
            <>
              <p className="rounded-xl bg-[#FEF4E2] px-4 py-3 text-[12px] font-medium text-[#B54708]">
                Two-factor authentication is off. Turn it on to protect withdrawals and sign-in.
              </p>
              <div className="mt-3 rounded-xl border border-[#ECEEF2]">
                <Row
                  icon="device"
                  title="Authenticator app"
                  tag={tag("Recommended", "blue")}
                  detail="Google Authenticator, Authy, or similar. Works offline."
                  action={
                    <button type="button" onClick={() => setSetupOpen(true)} className={btnSmall}>
                      Set up
                    </button>
                  }
                />
              </div>
            </>
          )}
        </Section>

        <Section
          title="Active sessions"
          description="Devices currently signed in. Signing one out blocks that browser on its next request."
        >
          {sessionsLoading ? (
            <div className="h-24 animate-pulse rounded-xl bg-[#F8F9FB]" />
          ) : sessions.length === 0 ? (
            <p className="rounded-xl bg-[#F8F9FB] px-4 py-3 text-[12px] text-[#667085]">
              No tracked sessions yet. Sign out and sign in again so this device is recorded.
            </p>
          ) : (
            <div className="divide-y divide-[#F2F4F7] rounded-xl border border-[#ECEEF2]">
              {sessions.map((s) => (
                <Row
                  key={s.id}
                  icon={s.phone ? "device" : "monitor"}
                  title={s.device}
                  tag={s.current ? tag("This device", "green") : undefined}
                  detail={`${s.ip} · ${s.seen}`}
                  action={
                    s.current ? undefined : (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await revokeSession(s.id);
                            setSessions((list) => list.filter((x) => x.id !== s.id));
                            flash("Signed out that device.");
                          } catch (err) {
                            flash(err instanceof Error ? err.message : "Could not sign out that session");
                          }
                        }}
                        className="shrink-0 text-[12px] font-medium text-[#DC2626] hover:underline"
                      >
                        Sign out
                      </button>
                    )
                  }
                />
              ))}
            </div>
          )}
          {sessions.length > 1 && (
            <button
              type="button"
              onClick={async () => {
                try {
                  await revokeOtherSessions();
                  setSessions((list) => list.filter((x) => x.current));
                  flash("Signed out of other sessions.");
                } catch (err) {
                  flash(err instanceof Error ? err.message : "Could not sign out other sessions");
                }
              }}
              className={`mt-3 inline-flex items-center gap-2 ${btnSmall}`}
            >
              <SetIcon name="logout" size={15} />
              Sign out of all other sessions
            </button>
          )}
        </Section>

        <Section title="Sign-in alerts" description="We always email you when your account is accessed from a new device.">
          <p className="flex items-center gap-2.5 rounded-xl bg-[#F8F9FB] px-4 py-3 text-[11px] text-[#667085]">
            <SetIcon name="lock" size={14} className="shrink-0" />
            Security alerts can&apos;t be turned off. They help you spot activity you don&apos;t recognise.
          </p>
        </Section>
      </div>

      {passwordOpen && (
        <ChangePasswordModal
          onClose={() => setPasswordOpen(false)}
          onChanged={() => {
            setPasswordOpen(false);
            setPasswordChanged("just now");
            void fetchSessions().then(setSessions).catch(() => undefined);
            flash("Password updated. You've been signed out on your other devices.");
          }}
        />
      )}

      {setupOpen && (
        <Setup2faModal
          onClose={() => setSetupOpen(false)}
          onEnabled={(backupCodes) => {
            setSetupOpen(false);
            setEnabled(true);
            setEnabledAt(new Date().toISOString());
            setBackupRemaining(backupCodes.length);
            setFreshCodes(backupCodes);
            setCodesOpen(true);
            flash("Two-factor authentication is on.");
          }}
        />
      )}

      {disableOpen && (
        <Disable2faModal
          onClose={() => setDisableOpen(false)}
          onDisabled={() => {
            setDisableOpen(false);
            setEnabled(false);
            setEnabledAt(null);
            setBackupRemaining(0);
            setFreshCodes(null);
            flash("Two-factor authentication has been turned off.");
          }}
        />
      )}

      {codesOpen && (
        <BackupCodesModal
          onClose={() => {
            setCodesOpen(false);
            setFreshCodes(null);
          }}
          remaining={backupRemaining}
          freshCodes={freshCodes}
          onRegenerated={(codes, remaining) => {
            setFreshCodes(codes);
            setBackupRemaining(remaining);
            flash("New backup codes generated.");
          }}
        />
      )}
    </>
  );
}
