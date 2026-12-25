import { Copy, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAppStore } from "@/hooks/use-app-store";
import { shareWhatsApp } from "@/lib/share";
import { cn } from "@/lib/utils";
import type { Trip } from "@/types/app";

/** Share, duplicate and delete a saved trip: the same on the Trips page and the dashboard. */
export function TripActions({
  trip,
  buttonClassName,
  deleteClassName,
}: {
  trip: Trip;
  buttonClassName: string;
  deleteClassName: string;
}) {
  const { createTrip, deleteTrip } = useAppStore();

  const share = () => {
    shareWhatsApp(trip.title, `${window.location.origin}/trips/${trip.id}`);
    toast.success("Opening WhatsApp");
  };

  const duplicate = async () => {
    try {
      await createTrip({
        title: `${trip.title} (copy)`.slice(0, 120),
        templateId: trip.templateId,
        budget: trip.budget,
        costSettings: trip.costSettings,
        stops: trip.stops,
      });
      toast.success("Trip duplicated");
    } catch (error) {
      toast.error(
        `Couldn't duplicate the trip: ${error instanceof Error ? error.message : "Please try again"}`,
      );
    }
  };

  return (
    <>
      <button type="button" onClick={share} className={buttonClassName}>
        <Share2 className="h-3.5 w-3.5" /> Share
      </button>
      <button type="button" onClick={() => void duplicate()} className={buttonClassName}>
        <Copy className="h-3.5 w-3.5" /> Duplicate
      </button>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <button
            type="button"
            aria-label={`Delete ${trip.title}`}
            className={cn("ml-auto", deleteClassName)}
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{trip.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This trip and its stops will be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTrip(trip.id)}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Delete trip
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
