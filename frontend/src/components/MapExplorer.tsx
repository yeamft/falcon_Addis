import { useEffect, useState } from "react";

type InnerProps = React.ComponentProps<
  typeof import("./MapExplorerInner").MapExplorerInner
>;

export function MapExplorer(props: InnerProps) {
  const [Inner, setInner] = useState<React.ComponentType<InnerProps> | null>(null);

  useEffect(() => {
    import("./MapExplorerInner").then((m) => setInner(() => m.MapExplorerInner));
  }, []);

  if (!Inner) {
    return (
      <div className="flex h-full min-h-[320px] items-center justify-center rounded-2xl bg-secondary text-sm text-muted-foreground">
        Loading map…
      </div>
    );
  }

  return <Inner {...props} />;
}
