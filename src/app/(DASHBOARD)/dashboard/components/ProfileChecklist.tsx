import Link from "next/link";
import { CheckIcon } from "../../../../../public/svgs/svg";

export type ProfileStep = {
  title: string;
  text: string;
  done: boolean;
  action?: string;
  href?: string;
};

const defaultSteps: ProfileStep[] = [
  {
    title: "Complete your profile",
    text: "Personalize your account with details",
    done: true,
  },
  {
    title: "Verify your identity",
    text: "Submit your BVN for verification",
    done: true,
  },
  {
    title: "Make your first investment",
    text: "Great opportunity with awesome returns",
    done: true,
  },
  {
    title: "Buy your first course or Mentorship",
    text: "Become familiar with the world of investment",
    done: false,
    action: "Browse courses",
    href: "/academy",
  },
];

export default function ProfileChecklist({ steps = defaultSteps }: { steps?: ProfileStep[] }) {
  return (
    <div className="space-y-3">
      {steps.map((step, index) => (
        <article
          key={step.title}
          className="flex items-center gap-3.5 rounded-2xl border border-[#EAECF0] bg-white px-4 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
        >
          {step.done ? (
            <CheckIcon size={28} className="shrink-0" />
          ) : (
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2A446B] text-[12px] font-semibold text-white">
              {index + 1}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-semibold text-[#101828]">{step.title}</p>
            <p className="mt-0.5 text-[12px] leading-5 text-[#667085]">{step.text}</p>
          </div>
          {step.href ? (
            <Link
              href={step.href}
              className="inline-flex h-9 shrink-0 items-center rounded-xl border border-[#E7EAF0] bg-white px-3.5 text-[13px] font-semibold text-[#101828] hover:bg-[#F9FAFB]"
            >
              {step.action}
            </Link>
          ) : null}
        </article>
      ))}
    </div>
  );
}
