import { neighborhoods } from "@/lib/mock-data";
import { useAppStore } from "@/hooks/use-app-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
const PRICE_OPTIONS = [
  { level: null as 1 | 2 | 3 | 4 | null, label: "Any price" },
  { level: 1, label: "$ Budget" },
  { level: 2, label: "$$ Moderate" },
  { level: 3, label: "$$$ Upscale" },
  { level: 4, label: "$$$$ Premium" },
];

export function WebFiltersPanel({ resultCount }: { resultCount: number }) {
  const { discover, setDiscover } = useAppStore();

  return (
    <Card className="sticky top-[5.5rem]">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Filters</CardTitle>
        <p className="text-xs text-muted-foreground">{resultCount} results</p>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <Label className="text-xs uppercase tracking-wide text-muted-foreground">Neighborhood</Label>
          <div className="mt-2 flex max-h-48 flex-col gap-1 overflow-y-auto pr-1">
            <Button
              type="button"
              variant={!discover.neighborhood ? "secondary" : "ghost"}
              size="sm"
              className="justify-start font-normal"
              onClick={() => setDiscover({ neighborhood: null })}
            >
              All areas
            </Button>
            {neighborhoods.map((n) => (
              <Button
                key={n.name}
                type="button"
                variant={discover.neighborhood === n.name ? "secondary" : "ghost"}
                size="sm"
                className="justify-start font-normal"
                onClick={() => setDiscover({ neighborhood: n.name })}
              >
                {n.name}
                <span className="ml-auto text-muted-foreground">({n.count})</span>
              </Button>
            ))}
          </div>
        </div>

        <Separator />

        <div>
          <Label className="text-xs uppercase tracking-wide text-muted-foreground">Price</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRICE_OPTIONS.map(({ level, label }) => (
              <Button
                key={label}
                type="button"
                variant={discover.priceLevel === level ? "default" : "outline"}
                size="sm"
                onClick={() => setDiscover({ priceLevel: level })}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>

        <Separator />

        <div className="space-y-3">
          <Label className="text-xs uppercase tracking-wide text-muted-foreground">Quick filters</Label>
          {[
            { id: "openNow", label: "Open now", checked: discover.openNow },
            { id: "verified", label: "Scout verified", checked: discover.recentlyVerified },
            { id: "cash", label: "Cash-friendly", checked: discover.cashOnly },
          ].map(({ id, label, checked }) => (
            <div key={id} className="flex items-center gap-2">
              <Checkbox
                id={id}
                checked={checked}
                onCheckedChange={(v) =>
                  setDiscover({
                    [id === "openNow"
                      ? "openNow"
                      : id === "verified"
                        ? "recentlyVerified"
                        : "cashOnly"]: Boolean(v),
                  })
                }
              />
              <Label htmlFor={id} className="cursor-pointer text-sm font-normal">
                {label}
              </Label>
            </div>
          ))}
        </div>

        <Button
          type="button"
          variant="ghost"
          className="w-full"
          onClick={() =>
            setDiscover({
              neighborhood: null,
              priceLevel: null,
              openNow: false,
              recentlyVerified: false,
              cashOnly: false,
              quickCategory: null,
              query: "",
            })
          }
        >
          Clear all filters
        </Button>
      </CardContent>
    </Card>
  );
}
