'use client';

import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2 } from 'lucide-react';
import { apiRequest, ApiClientError, formatDateShort, formatInrFromPaise } from '@/lib/apiClient';
import type { OwnerSubscription, SubscriptionPlan } from '@/types/api';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge, statusBadgeVariant } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';

export default function OwnerSubscriptionsPage() {
  const qc = useQueryClient();
  const { pushToast } = useToast();
  const [durationMonths, setDurationMonths] = React.useState(1);
  const [pendingOrder, setPendingOrder] = React.useState<{
    orderId: string;
    isDemoMode?: boolean;
  } | null>(null);

  const { data: meData, isLoading: meLoading } = useQuery({
    queryKey: ['owner', 'subscription-me'],
    queryFn: () =>
      apiRequest<{
        subscription: OwnerSubscription | null;
        usage?: { activePropertiesCount: number; activeUnitsCount: number };
      }>('/subscriptions/me'),
  });

  const { data: plansData, isLoading: plansLoading } = useQuery({
    queryKey: ['owner', 'subscription-plans'],
    queryFn: () => apiRequest<{ plans: SubscriptionPlan[] }>('/subscriptions/plans'),
  });

  const checkoutMutation = useMutation({
    mutationFn: (planId: string) =>
      apiRequest<{ orderId: string; isDemoMode?: boolean }>('/subscriptions/checkout', {
        method: 'POST',
        body: { planId, durationMonths },
      }),
    onSuccess: (res) => {
      setPendingOrder({ orderId: res.orderId, isDemoMode: res.isDemoMode });
      pushToast('Subscription order created (PENDING webhook verification).', 'info');
    },
    onError: (err) => pushToast(err instanceof ApiClientError ? err.message : 'Checkout failed', 'error'),
  });

  const simulateWebhookMutation = useMutation({
    mutationFn: (orderId: string) =>
      apiRequest('/subscriptions/demo-simulate-webhook', {
        method: 'POST',
        body: { orderId, outcome: 'PAID' },
      }),
    onSuccess: () => {
      setPendingOrder(null);
      qc.invalidateQueries({ queryKey: ['owner', 'subscription-me'] });
      pushToast('Subscription activated via signed demo webhook!', 'success');
    },
    onError: (err) => pushToast(err instanceof ApiClientError ? err.message : 'Webhook simulation failed', 'error'),
  });

  const cancelMutation = useMutation({
    mutationFn: () => apiRequest('/subscriptions/cancel', { method: 'POST', body: {} }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['owner', 'subscription-me'] });
      pushToast('Subscription cancelled. Customer history remains preserved.', 'info');
    },
  });

  const current = meData?.subscription;
  const plans = plansData?.plans || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#111827]">Aashrya Hub Subscription (Flow A)</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Manage your platform plan, duration, and active unit usage. Pending orders never activate until backend webhook confirmation.
        </p>
      </div>

      {meLoading ? (
        <Skeleton className="h-40" />
      ) : current ? (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Current Plan: {current.planName}</CardTitle>
                <CardDescription>
                  Valid until {formatDateShort(current.currentPeriodEnd ?? current.endAt)} ({current.durationMonths} month cycle)
                </CardDescription>
              </div>
              <Badge variant={statusBadgeVariant(current.status)}>{current.status}</Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-6 text-sm">
              <div>
                <p className="text-xs text-[#475569]">Units Used</p>
                <p className="font-semibold text-[#111827]">
                  {meData?.usage?.activeUnitsCount ?? current.usage?.unitsUsed ?? 0} /{' '}
                  {current.maxUnits ?? current.usage?.maxUnits ?? 0}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#475569]">Properties Used</p>
                <p className="font-semibold text-[#111827]">
                  {meData?.usage?.activePropertiesCount ?? current.usage?.propertiesUsed ?? 0} /{' '}
                  {current.maxProperties ?? current.usage?.maxProperties ?? 0}
                </p>
              </div>
            </div>
            {current.status === 'ACTIVE' && (
              <Button variant="outline" onClick={() => cancelMutation.mutate()} loading={cancelMutation.isPending}>
                Cancel Subscription
              </Button>
            )}
          </CardContent>
        </Card>
      ) : null}

      {pendingOrder && (
        <Card className="border-[#FDE68A] bg-[#FFFBEB] p-5">
          <p className="text-sm font-semibold text-[#B45309]">
            Subscription Checkout Pending Verification ({pendingOrder.orderId})
          </p>
          <p className="mt-1 text-xs text-[#92400E]">
            In Demo Mode, trigger the backend signed webhook handler below to verify payment and activate your plan.
          </p>
          <div className="mt-3">
            <Button
              size="sm"
              loading={simulateWebhookMutation.isPending}
              onClick={() => simulateWebhookMutation.mutate(pendingOrder.orderId)}
            >
              Simulate Verified Webhook Success (Demo)
            </Button>
          </div>
        </Card>
      )}

      <div className="max-w-xs">
        <Label htmlFor="sub-duration">Billing Duration</Label>
        <Select
          id="sub-duration"
          value={durationMonths}
          onChange={(e) => setDurationMonths(Number(e.target.value))}
        >
          <option value={1}>1 Month</option>
          <option value={3}>3 Months</option>
          <option value={6}>6 Months</option>
          <option value={12}>12 Months</option>
        </Select>
      </div>

      {plansLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <div className="grid gap-5 md:grid-cols-3">
          {plans.map((plan) => {
            const feats: string[] = plan.features
              ? Object.entries(plan.features)
                  .filter(([, enabled]) => Boolean(enabled))
                  .map(([key]) => key.replace(/([A-Z])/g, ' $1').replace(/_/g, ' '))
              : (() => {
                  try {
                    const parsed = JSON.parse(plan.featuresJson || '[]');
                    return Array.isArray(parsed) ? parsed : [];
                  } catch {
                    return [];
                  }
                })();
            return (
              <Card key={plan.id} className="flex flex-col justify-between p-6">
                <div>
                  <h2 className="text-lg font-semibold text-[#111827]">{plan.name}</h2>
                  <p className="mt-1 text-sm text-[#475569]">{plan.description}</p>
                  <p className="mt-4 text-3xl font-semibold tabular-nums text-[#111827]">
                    {formatInrFromPaise(plan.monthlyPricePaise)}
                    <span className="text-sm font-normal text-[#475569]"> / mo</span>
                  </p>
                  <p className="mt-1 text-xs text-[#0D9488]">
                    Up to {plan.maxUnits} units · {plan.maxProperties} properties
                  </p>
                  <ul className="mt-4 space-y-2 text-sm text-[#475569]">
                    {feats.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Button
                  className="mt-6 w-full"
                  loading={checkoutMutation.isPending}
                  onClick={() => checkoutMutation.mutate(plan.id)}
                >
                  Checkout {durationMonths} mo Plan
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
