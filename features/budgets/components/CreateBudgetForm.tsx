import { useState } from "react";
import { Card } from "@/components/ui/card";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export default function CreateBudgetForm() {
  const [budgetCategories, setBudgetCategories] = useState([]);
  const [totalBudgetAmount, setTotalBudgetAmount] = useState("");
  const numericBudgetAmount =
    Number(totalBudgetAmount.replaceAll(",", "")) || 0;
  const MAX_MONTHLY_BUDGET = 50_000;

  const [progress, setProgress] = useState(13);

  function handleBudgetChange(event: React.ChangeEvent<HTMLInputElement>) {
    const digits = event.currentTarget.value.replace(/\D/g, "");

    if (!digits) {
      setTotalBudgetAmount("");
      return;
    }

    const amount = Math.min(Number(digits), MAX_MONTHLY_BUDGET);
    setTotalBudgetAmount(amount.toLocaleString("en-US"));
  }

  return (
    <section className="flex flex-col gap-3">
      <h1 className="uppercase text-xs font-semibold text-gray-600">
        Monthly Budget
      </h1>
      <InputGroup className="py-5 px-2">
        <InputGroupInput
          type="text"
          inputMode="numeric"
          placeholder="2,500"
          value={totalBudgetAmount}
          onChange={handleBudgetChange}
          className="text-2xl text-black"
        />
        <InputGroupAddon>
          <InputGroupText className="text-2xl text-black">$</InputGroupText>
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <p>per month</p>
        </InputGroupAddon>
      </InputGroup>
      <div className="flex justify-between">
        <p className="text-gray-600">XYZ assigned</p>
        <p className="font-semibold text-green-800">ABC remaining</p>
      </div>
      <Progress value={progress} />

      <div className="flex justify-between items-center">
        <p className="font-semibold text-sm">Categories</p>
        <Button
          variant="ghost"
          className="text-primary font-semibold tracking-tight text-sm"
        >
          + Add Categories
        </Button>
      </div>
      <Card></Card>
    </section>
  );
}
