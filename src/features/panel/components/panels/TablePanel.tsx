// src/features/panel/components/panels/TablePanel.tsx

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
  PanelContentProps,
  TablePanelDetail,
  TablePanelFormValues,
} from "@/features/panel/types/panel.type";
import { t } from "@/shared/libs/i18n";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const tableFormSchema = z.object({
  note: z.string().max(200),
});

const STATUS_BADGE_COLOR: Record<TablePanelDetail["status"], string> = {
  available: "green",
  occupied: "orange",
  reserved: "blue",
};

async function fetchTableDetail(id: string): Promise<TablePanelDetail> {
  // Stub query for demo purposes; replace with real API client call when ready.
  await new Promise((resolve) => setTimeout(resolve, 120));
  return {
    id,
    name: `Meja #${id}`,
    status: "occupied",
    capacity: 4,
    note: "",
  };
}

export const TablePanel = (props: PanelContentProps) => {
  // Props
  const { id } = props;

  // Stores
  const setDirty = usePanelStore((s) => s.setDirty);

  // Queries
  const { data, isLoading } = useQuery({
    queryKey: ["panel", "table", id],
    queryFn: () => fetchTableDetail(id),
  });

  // Forms
  const form = useForm<TablePanelFormValues>({
    resolver: zodResolver(tableFormSchema),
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
    toast.success(t["panel.table.saved_toast"]({ id }));
    form.reset(values);
  });

  if (isLoading || !data) {
    return (
      <P fontSize={"sm"} color={"fg.subtle"}>
        {t["panel.table.loading"]()}
      </P>
    );
  }

  return (
    <VStack as={"form"} gap={4} w={"full"} onSubmit={handleSubmit}>
      <HStack justify={"space-between"} align={"center"} w={"full"}>
        <P fontSize={"sm"} color={"fg.muted"}>
          {t["panel.table.status_label"]()}
        </P>
        <Badge colorPalette={STATUS_BADGE_COLOR[data.status]} variant={"subtle"}>
          {data.status}
        </Badge>
      </HStack>

      <Separator borderColor={"border.subtle"} />

      <HStack justify={"space-between"} align={"center"} w={"full"}>
        <P fontSize={"sm"} color={"fg.muted"}>
          {t["panel.table.capacity_label"]()}
        </P>
        <P fontSize={"sm"} fontWeight={"medium"}>
          {t["panel.table.guests_suffix"]({ count: String(data.capacity) })}
        </P>
      </HStack>

      <Separator borderColor={"border.subtle"} />

      <Field
        label={t["panel.table.note_label"]()}
        invalid={Boolean(form.formState.errors.note)}
        errorText={form.formState.errors.note?.message}
      >
        <Input
          w={"full"}
          placeholder={t["panel.table.note_placeholder"]()}
          {...form.register("note")}
        />
      </Field>

      <Button type={"submit"} primary={true} w={"full"} disabled={!isDirty}>
        {t["panel.table.save_button"]()}
      </Button>
    </VStack>
  );
};

