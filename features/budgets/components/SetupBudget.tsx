"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Car, Plane, ShoppingBag, Utensils } from "lucide-react";
import { useState } from "react";
import CreateBudgetForm from "./CreateBudgetForm";
import {
  Sheet,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
  SheetContent,
  SheetClose,
} from "@/components/ui/sheet";

export default function SetupBudget() {
  const [createBudgetFormOpen, setCreateBudgetFormOpen] = useState(false);

  const steps = [
    {
      name: "Pick your categories",
      description: "Start broad and add more whenever you need them.",
    },
    {
      name: "Set monthly limits",
      description: "Choose amounts that reflect how you spend.",
    },
    {
      name: "Track automatically",
      description: "New transactions count toward the right categories.",
    },
  ];

  const cards = [
    { label: "Food", icon: Utensils },
    { label: "Transport", icon: Car },
    { label: "Travel", icon: Plane },
    { label: "Shopping", icon: ShoppingBag },
  ];
  return (
    <>
      <section className="flex flex-col mx-5 gap-y-5 my-10">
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
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <Card
                key={card.label}
                size="sm"
                className="flex-row items-center justify-center gap-2 text-center font-semibold text-gray-600"
              >
                <Icon className="size-4 text-muted-foreground" />
                {card.label}
              </Card>
            );
          })}
        </div>

        <Button
          size="lg"
          className="cursor-pointer"
          onClick={() => setCreateBudgetFormOpen(true)}
        >
          Get Started Now
        </Button>
      </section>
      <Sheet open={createBudgetFormOpen} onOpenChange={setCreateBudgetFormOpen}>
        <SheetContent side="bottom" className="h-[90svh] rounded-t-2xl">
          <SheetHeader className="border-b">
            <SheetTitle className="font-semibold text-xl">
              Setup monthly limits
            </SheetTitle>
            <SheetDescription>
              Adjust your categories while keeping your total in view
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <CreateBudgetForm />
          </div>
          <SheetFooter className="border-t">
            <Button>Create Budget</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
