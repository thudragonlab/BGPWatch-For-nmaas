<script setup lang="ts">
import { getPathLengthAvg, getRouteHistoryStats } from "~/api/asinfo";
import {
  firstRecord,
  formatDay,
  historySeries,
  trendModel,
  type TrendModel,
} from "~/utils/asinfo";
import CountTrend from "~/components/subscribe/asinfo/CountTrend.vue";

const props = defineProps<{
  inputAsn?: string;
  title: string;
  field?: "origin_ipv4_prefix_sum_24" | "origin_ipv6_prefix_sum_48";
  source?: "history" | "hops";
}>();

const model = ref<TrendModel>(trendModel(null, "#722ED1"));
const grid = {
  width: "90%",
  top: 40,
  bottom: 0,
  left: "5%",
  right: "5%",
  containLabel: true,
};

async function load(asn: string) {
  try {
    if (props.source === "hops") {
      const body = await getPathLengthAvg(asn);
      const rows = Array.isArray(body)
        ? body.flatMap((item) => {
            const record =
              item && typeof item === "object"
                ? (item as { date?: number; path_avg?: number })
                : null;
            if (!record?.date || record.path_avg == null) return [];
            return [
              `${formatDay(new Date(record.date * 1000))}|${Number(record.path_avg).toFixed(3)}`,
            ];
          })
        : [];
      model.value = trendModel(rows, "#722ED1");
      return;
    }
    const row = firstRecord(await getRouteHistoryStats(asn));
    model.value = trendModel(
      historySeries(row[props.field || "origin_ipv4_prefix_sum_24"]),
      "#722ED1",
    );
  } catch (error) {
    console.error(error);
  }
}

watch(
  () => props.inputAsn,
  (asn) => {
    if (asn) load(asn);
  },
);

onMounted(() => {
  if (props.inputAsn) load(props.inputAsn);
});
</script>

<template>
  <CountTrend
    :title="title"
    :model="model"
    :grid="source === 'hops' ? undefined : grid"
  />
</template>
