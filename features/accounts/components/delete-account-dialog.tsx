"use client";

import { useState, useTransition } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteFinancialAccount } from "@/features/accounts/actions";

type DeleteAccountDialogProps = {
  accountId: string;
  accountName: string;
};

export default function DeleteAccountDialog({
  accountId,
  accountName,
}: DeleteAccountDialogProps) {
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleOpenChange(nextOpen: boolean) {
    if (!isPending) {
      setOpen(nextOpen);
      if (nextOpen) {
        setErrorMessage(null);
      }
    }
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteFinancialAccount(accountId);

      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }

      setOpen(false);
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`Remove ${accountName}`}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <X />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <div className="space-y-2">
          <AlertDialogTitle>Remove {accountName}?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes the account and its synced transactions or
            investment holdings from Metrics.
          </AlertDialogDescription>
        </div>
        {errorMessage && (
          <p className="text-sm text-destructive" role="alert">
            {errorMessage}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <AlertDialogClose
            render={
              <Button type="button" variant="outline" disabled={isPending} />
            }
          >
            Cancel
          </AlertDialogClose>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isPending}
          >
            {isPending ? "Removing..." : "Remove account"}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
