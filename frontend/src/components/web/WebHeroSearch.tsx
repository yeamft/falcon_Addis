import { Link } from "@tanstack/react-router";
import { Calendar, MapPin, Search, Shield, Sparkles, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

const QUICK_SEARCHES = [
  "Bole",
  "Jazz & live music",
  "Coffee",
  "Merkato",
  "Rooftop",
  "Ethiopian food",
] as const;

export function WebHeroSearch({
  query,
  onQueryChange,
  onSearch,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
}) {
  return (
    <Card className="border-white/40 bg-card/95 shadow-2xl backdrop-blur-md">
      <CardHeader className="pb-4">
        {/* <CardTitle className="font-display text-xl tracking-tight">Find places & events</CardTitle> */}
        <CardDescription>
          Search by neighborhood, cuisine, vibe, or venue name across Addis Ababa.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <form
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
          onSubmit={(e) => {
            e.preventDefault();
            onSearch();
          }}
        >
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              id="hero-search"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="e.g. Bole brunch, jazz bar, Tomoca…"
              className="h-11 pl-9"
              autoComplete="off"
              aria-label="Search places and events"
            />
          </div>
          <Button type="submit" size="lg" className="h-11 shrink-0 px-6 sm:min-w-[8.5rem]">
            <Search className="h-4 w-4" aria-hidden />
            Search
          </Button>
        </form>

        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            Popular searches
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_SEARCHES.map((term) => (
              <Badge
                key={term}
                variant="secondary"
                className="cursor-pointer px-3 py-1 text-xs font-medium transition-colors hover:bg-primary/10 hover:text-primary"
                onClick={() => {
                  onQueryChange(term);
                  onSearch();
                }}
              >
                {term}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center gap-2 border-t pt-4 text-sm">
        <Button variant="link" className="h-auto p-0" asChild>
          <Link to="/places">Browse all places</Link>
        </Button>
        <Separator orientation="vertical" className="hidden h-4 sm:block" />
        <Button variant="link" className="h-auto p-0" asChild>
          <Link to="/events">Events tonight</Link>
        </Button>
        <Separator orientation="vertical" className="hidden h-4 sm:block" />
        <Button variant="link" className="h-auto gap-1 p-0" asChild>
          <Link to="/map">
            <MapPin className="h-3.5 w-3.5" />
            Map view
          </Link>
        </Button>
        <Separator orientation="vertical" className="hidden h-4 sm:block" />
        <Button variant="link" className="h-auto gap-1 p-0" asChild>
          <Link to="/business-register">
            <Store className="h-3.5 w-3.5" />
            Register business
          </Link>
        </Button>
        <Separator orientation="vertical" className="hidden h-4 sm:block" />
        <Button variant="link" className="h-auto gap-1 p-0" asChild>
          <Link to="/organizer-register">
            <Calendar className="h-3.5 w-3.5" />
            Register organizer
          </Link>
        </Button>
        <Separator orientation="vertical" className="hidden h-4 sm:block" />
        <Button variant="link" className="h-auto gap-1 p-0" asChild>
          <Link to="/admin-login">
            <Shield className="h-3.5 w-3.5" />
            Admin login
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
