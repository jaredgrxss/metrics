import requireSession from "@/features/auth/require-session";
import SettingsAction from "@/features/settings/components/SettingsAction";

const settingActions = [
  {
    title: "Add bank or credit account",
    description: "Connect checking, savings, or credit card transactions",
    href: "/connect-account?type=transactions",
  },
  {
    title: "Add investment account",
    description: "Connect brokerage and retirement account data",
    href: "/connect-account?type=investments",
  },
  {
    title: "Connected accounts",
    description: "Review linked institutions and account sync status",
    href: "",
  },
  {
    title: "Budgets",
    description: "Set spending targets for your dashboard metrics",
    href: "",
  },
  {
    title: "Categories",
    description: "Manage transaction rules and category preferences",
    href: "",
  },
  {
    title: "Export data",
    description: "Download transactions and account activity",
    href: "",
  },
];

export default async function SettingsPage() {
  const session = await requireSession();
  const userInitial =
    session.user.name?.charAt(0) ?? session.user.email.charAt(0);

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col px-4 py-5">
      <div className="mb-6 rounded-2xl border border-black/10 bg-white p-4 shadow-sm shadow-black/[0.03]">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-full bg-black text-sm font-semibold uppercase text-white">
            {userInitial}
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-tight text-black">
              Settings
            </h1>
            <p className="truncate text-sm text-black/45">
              {session.user.email}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3">
        {settingActions.map((setting) => (
          <SettingsAction
            key={setting.title}
            title={setting.title}
            description={setting.description}
            href={setting.href}
          />
        ))}
      </div>
    </section>
  );
}
