"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  search: string;
  district: string;
  sort: string;
  order: string;
};

const sortOptions = [
  { value: "harvestDate:desc", label: "Harvest: newest" },
  { value: "harvestDate:asc", label: "Harvest: earliest" },
  { value: "pricePerKg:asc", label: "Price: low to high" },
  { value: "pricePerKg:desc", label: "Price: high to low" },
  { value: "createdAt:desc", label: "Recently added" },
];

export function BatchFilters({ search, district, sort, order }: Props) {
  const router = useRouter();
  const [q, setQ] = useState(search);
  const [area, setArea] = useState(district);
  const [sortValue, setSortValue] = useState(`${sort}:${order}`);

  const apply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    const nextSearch = q.trim();
    const nextDistrict = area.trim();
    const [nextSort, nextOrder] = sortValue.split(":");

    if (nextSearch) params.set("search", nextSearch);
    if (nextDistrict) params.set("district", nextDistrict);
    if (nextSort && nextSort !== "harvestDate") params.set("sort", nextSort);
    if (nextOrder && nextOrder !== "desc") params.set("order", nextOrder);

    const query = params.toString();
    router.push(query ? `/batches?${query}` : "/batches");
  };

  const clear = () => {
    setQ("");
    setArea("");
    setSortValue("harvestDate:desc");
    router.push("/batches");
  };

  const hasFilters = Boolean(search || district || sort !== "harvestDate" || order !== "desc");

  return (
    <form
      onSubmit={apply}
      className="mt-10 grid gap-5 border-y border-border py-6 md:grid-cols-12 md:items-end"
    >
      <div className="space-y-2 md:col-span-4">
        <Label htmlFor="batch-search">Search</Label>
        <Input
          id="batch-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Crop, code, area, farmer group"
          className="h-11 rounded-sm bg-white"
          maxLength={80}
        />
      </div>
      <div className="space-y-2 md:col-span-3">
        <Label htmlFor="batch-district">District</Label>
        <Input
          id="batch-district"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          placeholder="e.g. Bogura"
          className="h-11 rounded-sm bg-white"
          maxLength={60}
        />
      </div>
      <div className="space-y-2 md:col-span-3">
        <Label htmlFor="batch-sort">Sort</Label>
        <select
          id="batch-sort"
          value={sortValue}
          onChange={(e) => setSortValue(e.target.value)}
          className="h-11 w-full rounded-sm border border-input bg-white px-3 text-sm text-foreground"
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
          Apply
        </Button>
        {hasFilters ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-11 rounded-sm"
            onClick={clear}
          >
            Clear
          </Button>
        ) : null}
      </div>
    </form>
  );
}
