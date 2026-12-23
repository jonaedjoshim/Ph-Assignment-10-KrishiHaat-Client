"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { districts } from "@/lib/districts";
import { useLanguage } from "@/lib/i18n";

type Props = {
  search: string;
  district: string;
  category: string;
  sort: string;
  order: string;
};

const categories = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
];

const sortOptions = [
  { value: "harvestDate:desc", label: "Harvest: newest" },
  { value: "harvestDate:asc", label: "Harvest: earliest" },
  { value: "pricePerKg:asc", label: "Price: low to high" },
  { value: "pricePerKg:desc", label: "Price: high to low" },
  { value: "createdAt:desc", label: "Recently added" },
];

export function BatchFilters({ search, district, category, sort, order }: Props) {
  const { copy: t } = useLanguage();
  const router = useRouter();
  const [q, setQ] = useState(search);
  const [area, setArea] = useState(district);
  const [cat, setCat] = useState(category);
  const [sortValue, setSortValue] = useState(`${sort}:${order}`);

  const apply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    const nextSearch = q.trim();
    const nextDistrict = area.trim();
    const [nextSort, nextOrder] = sortValue.split(":");

    if (nextSearch) params.set("search", nextSearch);
    if (nextDistrict) params.set("district", nextDistrict);
    if (cat) params.set("category", cat);
    if (nextSort && nextSort !== "harvestDate") params.set("sort", nextSort);
    if (nextOrder && nextOrder !== "desc") params.set("order", nextOrder);

    const query = params.toString();
    router.push(query ? `/batches?${query}` : "/batches");
  };

  const clear = () => {
    setQ("");
    setArea("");
    setCat("");
    setSortValue("harvestDate:desc");
    router.push("/batches");
  };

  const hasFilters = Boolean(search || district || category || sort !== "harvestDate" || order !== "desc");

  return (
    <form
      onSubmit={apply}
      className="mt-10 grid gap-5 border-y border-border py-6 md:grid-cols-12 md:items-end"
    >
      <div className="space-y-2 md:col-span-3">
        <Label htmlFor="batch-search">{t.filterSearch}</Label>
        <Input
          id="batch-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.filterPlaceholder}
          className="h-11 rounded-sm bg-card"
          maxLength={80}
        />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="batch-category">{t.filterCategory}</Label>
        <select
          id="batch-category"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="h-11 w-full rounded-sm border border-input bg-card px-3 text-sm text-foreground"
        >
          <option value="">{t.filterAllCategories}</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="batch-district">{t.filterDistrict}</Label>
        <select
          id="batch-district"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          className="h-11 w-full rounded-sm border border-input bg-card px-3 text-sm text-foreground"
        >
          <option value="">{t.allDistricts}</option>
          {districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2 md:col-span-3">
        <Label htmlFor="batch-sort">{t.filterSort}</Label>
        <select
          id="batch-sort"
          value={sortValue}
          onChange={(e) => setSortValue(e.target.value)}
          className="h-11 w-full rounded-sm border border-input bg-card px-3 text-sm text-foreground"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex gap-3 md:col-span-2">
        <Button type="submit" size="sm" className="h-11 flex-1 rounded-sm">
          {t.filterApply}
        </Button>
        {hasFilters ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-11 rounded-sm"
            onClick={clear}
          >
            {t.filterClear}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
