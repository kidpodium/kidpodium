import { useSuspenseQuery } from "@tanstack/react-query";
import { type ErrorComponentProps, createFileRoute, useRouter } from "@tanstack/react-router";
import { format } from "date-fns";
import { Coins } from "lucide-react";

import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { coinAwardsOptions } from "@/lib/coin-awards";
import { coinBalance, coinReasonLabel } from "@/lib/coins";

export const Route = createFileRoute("/_authenticated/coins")({
  loader: ({ context }) => context.queryClient.ensureQueryData(coinAwardsOptions(context.user.id)),
  head: () => ({
    meta: [
      { title: "My coins | KidPodium" },
      { name: "description", content: "See every bonus coin you have earned on KidPodium." },
      { property: "og:title", content: "My coins | KidPodium" },
      { property: "og:description", content: "See every bonus coin you have earned." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CoinsPage,
  errorComponent: LoadError,
  notFoundComponent: () => null,
});

function LoadError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <PageShell>
      <div className="mx-auto w-full max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold">We couldn't load your coins</h1>
        <p className="mt-2 text-muted-foreground">Please try again in a moment.</p>
        <Button
          variant="hero"
          size="lg"
          className="mt-4"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          Try again
        </Button>
      </div>
    </PageShell>
  );
}

function CoinsPage() {
  const { user } = Route.useRouteContext();
  const { data: awards } = useSuspenseQuery(coinAwardsOptions(user.id));
  const total = coinBalance(awards);

  return (
    <PageShell>
      <div className="flex-1 bg-soft-gradient px-4 py-10">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="flex items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-sun text-sun-foreground">
              <Coins className="size-6" aria-hidden />
            </span>
            <div className="min-w-0">
              <h1 className="text-3xl font-semibold">My coins</h1>
              <p className="text-sm text-muted-foreground">
                Every bonus you have earned, in date order.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border bg-card shadow-soft">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-36 px-4">Date</TableHead>
                  <TableHead className="px-4">Reason</TableHead>
                  <TableHead className="w-24 px-4 text-right">Coins</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {awards.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                      No coins yet. Finish your profile to get your joining bonus!
                    </TableCell>
                  </TableRow>
                ) : (
                  awards.map((award) => (
                    <TableRow key={award.id} data-testid="coin-row">
                      <TableCell className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                        {format(new Date(award.created_at), "d MMM yyyy")}
                      </TableCell>
                      <TableCell className="px-4 py-3 font-bold whitespace-normal">
                        {coinReasonLabel(award)}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-right font-extrabold">
                        +{award.amount}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={2} className="px-4 py-4 text-base font-extrabold">
                    Total coins left
                  </TableCell>
                  <TableCell
                    className="px-4 py-4 text-right text-xl font-extrabold"
                    data-testid="coin-total"
                  >
                    {total}
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
