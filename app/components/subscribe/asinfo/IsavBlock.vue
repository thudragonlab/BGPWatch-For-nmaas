<script setup lang="ts">
import { Warning } from "@element-plus/icons-vue";
import { getAddressDistribution } from "~/api/asinfo";
import {
  addCommas,
  isavPieOption,
  mergeNamed,
  namedValues,
  type ChartViewport,
} from "~/utils/asinfo";

const props = defineProps<{
  inputAsn?: string;
  title: string;
  version: "v4" | "v6" | "all";
}>();

const counts = reactive({ ISAV: 0, "No-ISAV": 0, Unknown: 0 });
const pie = ref<
  Array<{ name: string; value: number; itemStyle?: { color: string } }>
>([]);
const empty = computed(
  () => pie.value.every((item) => item.value === 0) || !pie.value.length,
);
const viewport = inject<Ref<ChartViewport>>(
  "asInfoViewport",
  ref({ height: 1080, width: 1920 }),
);
const option = computed(() => isavPieOption(pie.value, viewport.value));

async function load(asn: string) {
  try {
    const body = record(await getAddressDistribution(asn));
    const v4 = clean(namedValues(body.v4_distribution));
    const v6 = clean(namedValues(body.v6_distribution));
    const source =
      props.version === "v4"
        ? v4
        : props.version === "v6"
          ? v6
          : mergeNamed(v4, v6);
    apply(source);
  } catch (error) {
    console.error(error);
  }
}

function clean(items: { name: string; value: number }[]) {
  return items.map((item) =>
    item.name === "Unknown" && item.value < 0 ? { ...item, value: 0 } : item,
  );
}

function apply(items: { name: string; value: number }[]) {
  counts.ISAV = 0;
  counts["No-ISAV"] = 0;
  counts.Unknown = 0;
  const colored = items.map((item) => {
    if (item.name === "isISAV") {
      counts.ISAV = item.value;
      return {
        name: "ISAV",
        value: item.value,
        itemStyle: { color: "#52c41a" },
      };
    }
    if (item.name === "notISAV") {
      counts["No-ISAV"] = item.value;
      return {
        name: "No ISAV",
        value: item.value,
        itemStyle: { color: "#ff4d4f" },
      };
    }
    counts.Unknown = item.value;
    return {
      name: item.name,
      value: item.value,
      itemStyle: { color: "#faad14" },
    };
  });
  const first = colored.shift();
  if (first) colored.push(first);
  pie.value = colored;
}

function record(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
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
  <div v-if="empty" class="as-info-empty-block">
    <div class="as-info-block-title">{{ title }}</div>
    <div class="as-info-empty-text">No data</div>
  </div>
  <div v-else class="as-info-split is-isav">
    <div class="as-info-split-copy is-narrow">
      <div class="as-info-block-title">{{ title }}</div>
      <div class="as-info-mini-table">
        <div class="as-info-mini-head">
          <span>
            ISAV
            <span class="as-info-isav-situation">
              Situation
              <el-tooltip
                effect="dark"
                placement="top"
                popper-class="as-info-isav-tip"
              >
                <template #content
                  >If any IP under a given prefix is detected as ISAV, that
                  prefix is marked as ISAV.</template
                >
                <el-icon class="as-info-isav-mark"><Warning /></el-icon>
              </el-tooltip>
            </span>
          </span>
          <span>Count</span>
        </div>
        <div class="as-info-mini-row is-green">
          <span>ISAV</span><span>{{ addCommas(counts.ISAV) }}</span>
        </div>
        <div class="as-info-mini-row is-red">
          <span>No ISAV</span><span>{{ addCommas(counts["No-ISAV"]) }}</span>
        </div>
        <div class="as-info-mini-row is-amber">
          <span>Unknown</span><span>{{ addCommas(counts.Unknown) }}</span>
        </div>
      </div>
    </div>
    <div class="as-info-split-chart">
      <VChart :option="option" autoresize />
    </div>
  </div>
</template>
