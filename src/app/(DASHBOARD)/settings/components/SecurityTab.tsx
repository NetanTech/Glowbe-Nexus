"use client";

import { useState, type ReactNode } from "react";
import { SetIcon, type SetIconName } from "./icons";
import { IconBadge, Section, btnSmall } from "./ui";
import ChangePasswordModal from "./ChangePasswordModal";
import BackupCodesModal from "./BackupCodesModal";

type Session = { id: string; device: string; icon: SetIconName; place: string; ip: string; seen: string; current?: boolean };

const INITIAL_SESSIONS: Session[] = [
  { id: "s1", device: "Chrome on Windows", icon: "monitor", place: "Lagos, Nigeria", ip: "102.89.34.17", seen: "Active now", current: true },
  { id: "s2", device: "Safari on iPhone 15", icon: "device", place: "Lagos, Nigeria", ip: "105.112.8.204", seen: "2 hours ago" },
  { id: "s3", device: "Chrome on macOS", icon: "monitor", place: "Abuja, Nigeria", ip: "197.210.54.9", seen: "3 days ago" },
];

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

export default function SecurityTab() {
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [codesOpen, setCodesOpen] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState("14 Aug 2026");
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [notice, setNotice] = useState("");

  function flash(message: string) {
    setNotice(message);
    setTimeout(() => setNotice(""), 3000);
  }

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
              detail={`Last changed ${passwordChanged}`}
              action={
                <button type="button" onClick={() => setPasswordOpen(true)} className={btnSmall}>
                  Change password
                </button>
              }
            />
          </div>
        </Section>

        <Section title="Two-factor authentication" description="Adds a second step at sign-in. It's required for every withdrawal.">
          <p className="flex items-center gap-2 rounded-xl bg-[#E7F6EC] px-4 py-3 text-[12px] font-medium text-[#166534]">
            <SetIcon name="checkCircle" size={15} />
            Two-factor authentication is on
          </p>
          <div className="mt-3 divide-y divide-[#F2F4F7] rounded-xl border border-[#ECEEF2]">
            <Row
              icon="device"
              title="Authenticator app"
              tag={tag("Primary", "blue")}
              detail="Google Authenticator · added 12 Mar 2026"
              action={
                <button type="button" onClick={() => flash("We've emailed you a secure link to set up a new authenticator app.")} className={btnSmall}>
                  Reset
                </button>
              }
            />
            <Row
              icon="sms"
              title="SMS code"
              tag={tag("Backup", "grey")}
              detail="+234 803 ••• 4471 · 6-digit code, expires in 5 min"
              action={
                <button type="button" onClick={() => flash("Update your phone number on the Profile tab to change where SMS codes go.")} className={btnSmall}>
                  Change
                </button>
              }
            />
            <Row
              icon="key"
              title="Backup codes"
              detail="8 of 10 single-use codes remaining"
              action={
                <button type="button" onClick={() => setCodesOpen(true)} className={btnSmall}>
                  View codes
                </button>
              }
            />
          </div>
        </Section>

        <Section
          title="Active sessions"
          description="Devices currently signed in. You're signed out automatically after 30 minutes of inactivity."
        >
          <div className="divide-y divide-[#F2F4F7] rounded-xl border border-[#ECEEF2]">
            {sessions.map((s) => (
              <Row
                key={s.id}
                icon={s.icon}
                title={s.device}
                tag={s.current ? tag("This device", "green") : undefined}
                detail={`${s.place} · ${s.ip} · ${s.seen}`}
                action={
                  s.current ? undefined : (
                    <button
                      type="button"
                      onClick={() => setSessions((list) => list.filter((x) => x.id !== s.id))}
                      className="shrink-0 text-[12px] font-medium text-[#DC2626] hover:underline"
                    >
                      Sign out
                    </button>
                  )
                }
              />
            ))}
          </div>
          {sessions.length > 1 && (
            <button
              type="button"
              onClick={() => setSessions((list) => list.filter((x) => x.current))}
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
            setSessions((list) => list.filter((x) => x.current));
            flash("Password updated. You've been signed out on your other devices.");
          }}
        />
      )}

      {codesOpen && <BackupCodesModal onClose={() => setCodesOpen(false)} />}
    </>
  );
}
