// src/features/panel/components/panels/OrderPanel.tsx

import { Button } from "@/design-system/components/button/button/button";
import { Field } from "@/design-system/components/input/field/field";
import { Input } from "@/design-system/components/input/input/input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { toast } from "@/design-system/components/toast";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { usePanelStore } from "@/features/panel/panel.store";
import type {
  OrderPanelDetail,
  OrderPanelFormValues,
  PanelContentProps,
} from "@/features/panel/types/panel.type";
import { t } from "@/shared/libs/i18n";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Fragment, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const orderFormSchema = z.object({
  note: z.string().max(200),
});

const STATUS_BADGE_COLOR: Record<OrderPanelDetail["status"], string> = {
  open: "blue",
  preparing: "orange",
  served: "green",
};

async function fetchOrderDetail(id: string): Promise<OrderPanelDetail> {
  // Stub query for demo purposes; replace with real API client call when ready.
  await new Promise((resolve) => setTimeout(resolve, 120));
  return {
    id,
    status: "preparing",
    tableName: "Meja #12",
    items: [
      { id: "item-1", name: "Kopi Susu Gula Aren", qty: 2, price: 22000 },
      { id: "item-2", name: "Croissant Butter", qty: 1, price: 28000 },
    ],
    note: "",
  };
}

export const OrderPanel = (props: PanelContentProps) => {
  // Props
  const { id } = props;

  // Stores
  const setDirty = usePanelStore((s) => s.setDirty);

  // Queries
  const { data, isLoading } = useQuery({
    queryKey: ["panel", "order", id],
    queryFn: () => fetchOrderDetail(id),
  });

  // Forms
  const form = useForm<OrderPanelFormValues>({
    resolver: zodResolver(orderFormSchema),
    values: { note: data?.note ?? "" },
  });

  const { isDirty } = form.formState;

  // Effects
  useEffect(() => {
    setDirty(isDirty);
    return () => {
      setDirty(false);
    };
  }, [isDirty, setDirty]);

  // Handlers
  const handleSubmit = form.handleSubmit((values) => {
    toast.success(t["panel.order.saved_toast"]({ id }));
    form.reset(values);
  });

  if (isLoading || !data) {
    return (
      <P fontSize={"sm"} color={"fg.subtle"}>
        {t["panel.order.loading"]()}
      </P>
    );
  }

  const totalAmount = data.items.reduce(
    (sum, item) => sum + item.qty * item.price,
    0,
  );

  return (
    <VStack as={"form"} gap={4} w={"full"} onSubmit={handleSubmit}>
      <HStack justify={"space-between"} align={"center"} w={"full"}>
        <P fontSize={"sm"} color={"fg.muted"}>
          {t["panel.order.status_label"]()}
        </P>
        <Badge colorPalette={STATUS_BADGE_COLOR[data.status]} variant={"subtle"}>
          {data.status}
        </Badge>
      </HStack>

      <Separator borderColor={"border.subtle"} />

      <HStack justify={"space-between"} align={"center"} w={"full"}>
        <P fontSize={"sm"} color={"fg.muted"}>
          {t["panel.order.table_label"]()}
        </P>
        <P fontSize={"sm"} fontWeight={"medium"}>
          {data.tableName}
        </P>
      </HStack>

      <Separator borderColor={"border.subtle"} />

      <VStack gap={2} w={"full"}>
        <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.muted"}>
          {t["panel.order.items_label"]()}
        </P>

        {data.items.map((item, idx) => (
          <Fragment key={item.id}>
            {idx > 0 && <Separator borderColor={"border.subtle"} />}
            <HStack justify={"space-between"} align={"center"} w={"full"}>
              <P fontSize={"sm"}>{`${item.qty}× ${item.name}`}</P>
              <P fontSize={"sm"} color={"fg.muted"}>
                {`Rp ${(item.qty * item.price).toLocaleString("id-ID")}`}
              </P>
            </HStack>
          </Fragment>
        ))}

        <Separator borderColor={"border.subtle"} />

        <HStack justify={"space-between"} align={"center"} w={"full"}>
          <P fontSize={"sm"} fontWeight={"semibold"}>
            {t["panel.order.total_label"]()}
          </P>
          <P fontSize={"sm"} fontWeight={"semibold"}>
            {`Rp ${totalAmount.toLocaleString("id-ID")}`}
          </P>
        </HStack>
      </VStack>

      <Separator borderColor={"border.subtle"} />

      <Field
        label={t["panel.order.note_label"]()}
        invalid={Boolean(form.formState.errors.note)}
        errorText={form.formState.errors.note?.message}
      >
        <Input
          w={"full"}
          placeholder={t["panel.order.note_placeholder"]()}
          {...form.register("note")}
        />
      </Field>

      <Button type={"submit"} primary={true} w={"full"} disabled={!isDirty}>
        {t["panel.order.save_button"]()}
      </Button>
    </VStack>
  );
};

