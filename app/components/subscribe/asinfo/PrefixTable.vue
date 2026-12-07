<script setup lang="ts">
import { InfoFilled, Search } from "@element-plus/icons-vue";
import { getPrefixList, getRoaValidate, getWhoisValidate } from "~/api/asinfo";
import {
  ipToBinary,
  lengthOptions,
  omitPrefixes,
  prefixBundle,
  prefixMatches,
  rowsOfThree,
  stringList,
  type PrefixOption,
} from "~/utils/asinfo";
import PrefixMark from "~/components/subscribe/asinfo/PrefixMark.vue";

const props = defineProps<{
  inputAsn?: string;
  selector: string[][];
}>();

const emit = defineEmits<{
  "update:selector": [value: string[][]];
}>();

const loading = ref(false);
const search = ref("");
const page = ref(1);
const groups = reactive({
  v4: {} as Record<string, string[]>,
  v6: {} as Record<string, string[]>,
  suspV4: {} as Record<string, string[]>,
  suspV6: {} as Record<string, string[]>,
});
const suspects = ref(new Set<string>());
const allPrefixes = ref<string[]>([]);
const roaMiss = ref<string[]>([]);
const whoisMiss = ref<string[]>([]);
const options = ref<PrefixOption[]>([]);

const filtered = computed(() => {
  const selected = props.selector.length ? picked() : [...allPrefixes.value];
  return [...new Set(selected)].filter((prefix) =>
    prefixMatches(prefix, search.value.trim()),
  );
});
const pageRows = computed(() =>
  rowsOfThree(filtered.value.slice((page.value - 1) * 30, page.value * 30)),
);

async function load(asn: string) {
  loading.value = true;
  try {
    const bundle = prefixBundle(await getPrefixList(asn));
    groups.v4 = bundle.ipv4;
    groups.v6 = bundle.ipv6;
    groups.suspV4 = bundle.suspIpv4;
    groups.suspV6 = bundle.suspIpv6;
    suspects.value = bundle.suspPrefixSet;
    allPrefixes.value = bundle.prefixList;
    // 无前缀时校验接口返回 {}，v4/v6 可能缺失；请求失败时也保留已拿到的前缀列表。
    let roaBody: unknown = {};
    let whoisBody: unknown = {};
    try {
      roaBody = await getRoaValidate(asn, bundle.prefixList);
      whoisBody = await getWhoisValidate(asn, bundle.prefixList);
    } catch (error) {
      console.error("Error fetching ROA/Whois prefix status:", error);
    }
    roaMiss.value = [
      ...stringList(record(record(roaBody).v4).no_match_prefix),
      ...stringList(record(record(roaBody).v6).no_match_prefix),
    ];
    whoisMiss.value = [
      ...stringList(record(record(whoisBody).v4).no_match_prefix),
      ...stringList(record(record(whoisBody).v6).no_match_prefix),
    ];
    prune(roaBody, whoisBody);
    options.value = [
      { value: "v4", label: "IPv4", children: lengthOptions(groups.v4) },
      { value: "v6", label: "IPv6", children: lengthOptions(groups.v6) },
      {
        value: "susp_v4",
        label: "Susp IPv4",
        children: lengthOptions(groups.suspV4),
      },
      {
        value: "susp_v6",
        label: "Susp IPv6",
        children: lengthOptions(groups.suspV6),
      },
      { value: "ROA No match", label: "ROA No match" },
      { value: "Whois No match", label: "Whois No match" },
    ];
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
}

function prune(roaBody: unknown, whoisBody: unknown) {
  const roaIndex = indexOf(matchPrefixes(roaBody));
  const whoisIndex = indexOf(matchPrefixes(whoisBody));
  const remove = new Set<string>();
  for (const prefix of suspects.value) {
    if (hits(prefix, roaIndex) && hits(prefix, whoisIndex)) remove.add(prefix);
  }
  if (!remove.size) return;
  const next = new Set(suspects.value);
  for (const prefix of remove) next.delete(prefix);
  suspects.value = next;
  groups.suspV4 = omitPrefixes(groups.suspV4, remove);
  groups.suspV6 = omitPrefixes(groups.suspV6, remove);
}

function picked() {
  const output: string[] = [];
  for (const item of props.selector) {
    const [version = "", prefix = ""] = item;
    if (version === "v4") output.push(...(groups.v4[prefix] || []));
    else if (version === "v6") output.push(...(groups.v6[prefix] || []));
    else if (version === "susp_v4")
      output.push(...(groups.suspV4[prefix] || []));
    else if (version === "susp_v6")
      output.push(...(groups.suspV6[prefix] || []));
    else if (version === "ROA No match") output.push(...roaMiss.value);
    else if (version === "Whois No match") output.push(...whoisMiss.value);
  }
  return output;
}

function matchPrefixes(body: unknown) {
  return [
    ...stringList(record(record(body).v4).match_prefix),
    ...stringList(record(body).v6 ? record(record(body).v6).match_prefix : []),
  ];
}

function indexOf(list: string[]) {
  const exact = new Set<string>();
  const v4: Cidr[] = [];
  const v6: Cidr[] = [];
  for (const prefix of list) {
    exact.add(prefix);
    const parsed = parseCidr(prefix);
    if (parsed) (parsed.ipv6 ? v6 : v4).push(parsed);
  }
  return { exact, v4, v6 };
}

function hits(prefix: string, index: ReturnType<typeof indexOf>) {
  if (index.exact.has(prefix)) return true;
  const target = parseCidr(prefix);
  if (!target) return false;
  return (target.ipv6 ? index.v6 : index.v4).some(
    (parent) =>
      parent.ipv6 === target.ipv6 &&
      parent.len < target.len &&
      parent.binary.slice(0, parent.len) === target.binary.slice(0, parent.len),
  );
}

function parseCidr(prefix: string) {
  const slash = prefix.lastIndexOf("/");
  if (slash <= 0) return null;
  const ip = prefix.slice(0, slash);
  const len = Number(prefix.slice(slash + 1));
  const ipv6 = ip.includes(":");
  const max = ipv6 ? 128 : 32;
  if (!Number.isInteger(len) || len < 0 || len > max) return null;
  const binary = ipToBinary(ip);
  if (!binary || binary.includes("NaN") || binary.length < len) return null;
  return { len, ipv6, binary };
}

function record(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

interface Cidr {
  len: number;
  ipv6: boolean;
  binary: string;
}

watch(
  () => props.inputAsn,
  (asn) => {
    if (asn) load(asn);
  },
);

watch(
  () => [props.selector, search.value],
  () => {
    page.value = 1;
  },
);

onMounted(() => {
  if (props.inputAsn) load(props.inputAsn);
});
</script>

<template>
  <div v-loading="loading" class="as-info-table">
    <el-table :data="pageRows" stripe border class="as-info-prefix-table">
      <el-table-column>
        <template #header>
          <el-cascader
            class="as-info-cascader"
            :model-value="selector"
            :options="options"
            :props="{ multiple: true }"
            filterable
            clearable
            collapse-tags
            separator=" "
            placeholder="Select prefix"
            @change="emit('update:selector', ($event || []) as string[][])"
          />
        </template>
        <template #default="{ row }">
          <PrefixMark
            :prefix="row[0]"
            :asn="inputAsn"
            :suspicious="suspects.has(row[0] || '')"
          />
        </template>
      </el-table-column>
      <el-table-column label="Prefix">
        <template #header>
          <span class="as-info-prefix-title">
            Prefix
            <el-tooltip placement="top" popper-class="as-info-prefix-tip">
              <template #content>
                The Whois and ROA status data in the table are fetched in real
                time.<br />
                If the number of valid records observed for a prefix in the
                global routing table is ≤ 5,<br />
                the system will automatically mark it as a suspicious prefix and
                label it with a yellow exclamation mark.<br />
                You can use the filter box on the left to filter the data by
                prefix category and prefix length.
              </template>
              <el-icon class="as-info-table-tip"><InfoFilled /></el-icon>
            </el-tooltip>
          </span>
        </template>
        <template #default="{ row }">
          <PrefixMark
            :prefix="row[1]"
            :asn="inputAsn"
            :suspicious="suspects.has(row[1] || '')"
          />
        </template>
      </el-table-column>
      <el-table-column>
        <template #header>
          <el-input
            v-model="search"
            class="as-info-search"
            placeholder="Search prefix"
          >
            <template #suffix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </template>
        <template #default="{ row }">
          <PrefixMark
            :prefix="row[2]"
            :asn="inputAsn"
            :suspicious="suspects.has(row[2] || '')"
          />
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      v-model:current-page="page"
      class="as-info-pager"
      background
      layout="prev, pager, next, ->, total"
      :page-size="30"
      :total="filtered.length"
    />
  </div>
</template>
