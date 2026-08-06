import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import requireSession from "@/features/auth/require-session";
import { getActiveUserBudget } from "@/features/budgets/queries";

export default async function BudgetsPage() {
  const session = await requireSession();

  const budget = getActiveUserBudget(session.user.id);

  if (!budget) return <SetupBudget />;

  return (
    <section className="flex flex-col my-5 mx-2 gap-y-5">
      <div>
        <h1 className="font-bold text-xl">Budgets</h1>
        <p className="text-black/30 text-xs">Manage your money smarter</p>
      </div>
    </section>
  );
}

function SetupBudget() {
  const steps = [
    {
      name: "Pick your categories",
      description: "Start broad and add more whenever you need them.",
    },
    {
      name: "Set monthly limits",
      description: "Choose amounts that reflect how you actually spend.",
    },
    {
      name: "Track automatically",
      description: "New transactions count toward the right categories.",
    },
  ];

  const cards = [
    { label: "Food" },
    { label: "Transport" },
    { label: "Travel" },
    { label: "Shopping" },
  ];
  return (
    <section className="flex flex-col mx-5 gap-y-5">
      <div>
        <h1 className="font-bold text-2xl text-center">
          Start what matters most
        </h1>
        <p className="text-black/70 text-sm text-center">
          Your connected transactions already provide the categories. You only
          need to choose limits.
        </p>
      </div>
      <Separator />
      {steps.map((step, index) => (
        <div className="flex flex-col gap-y-5" key={index}>
          <div className="flex gap-x-5" key={index}>
            <Badge variant="secondary" className="size-8 text-sm">
              {index + 1}
            </Badge>
            <div className="flex flex-col">
              <p className="font-semibold text-sm">{step.name}</p>
              <p className="text-sm text-black/50 text-xs">
                {step.description}
              </p>
            </div>
          </div>
          <Separator />
        </div>
      ))}
      <p className="uppercase font-bold text-gray-600 text-sm">
        Popular Starting Points
      </p>
      <div className="grid grid-cols-2 grid-rows-2 gap-5">
        {cards.map((card, index) => (
          <Card
            key={index}
            size="sm"
            className="text-center font-semibold text-gray-600"
          >
            {card.label}
          </Card>
        ))}
      </div>

      <Button size="lg" className="cursor-pointer">
        Get Started Now
      </Button>
    </section>
  );
}
