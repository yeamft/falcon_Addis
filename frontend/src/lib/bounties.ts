import type { BountyTask } from "@/types/app";

export const initialBounties: BountyTask[] = [
  {
    id: "b1",
    title: "Photograph entrance of The Garden",
    titleAm: "የገነን መግቢያ ፎቶ",
    type: "photos",
    neighborhood: "Kazanchis",
    placeId: "garden-cafe",
    reward: 50,
    urgency: "Needs photo",
    status: "open",
  },
  {
    id: "b2",
    title: "Verify Sky Lounge route still works",
    titleAm: "የስካይ ላውንጅ መንገድ አረጋግጥ",
    type: "route",
    neighborhood: "Kazanchis",
    placeId: "sky-lounge",
    reward: 30,
    urgency: "Last verified 2w ago",
    status: "open",
  },
  {
    id: "b3",
    title: "Add checkpoint photo near Edna Mall",
    titleAm: "አጠገብ ኢድና ሞል ፎቶ",
    type: "verification",
    neighborhood: "Bole",
    placeId: "yod-abyssinia",
    reward: 40,
    urgency: "Popular route",
    status: "open",
  },
  {
    id: "b4",
    title: "Update Kaldi's menu prices",
    titleAm: "የካልዲስ ዋጋ ዝመና",
    type: "menu",
    neighborhood: "Bole",
    placeId: "kaldis-bole",
    reward: 25,
    urgency: "Menu changed",
    status: "open",
  },
];

export const scoutLeaderboard = [
  { name: "Meron A.", points: 1240, accuracy: 98 },
  { name: "Yonas T.", points: 980, accuracy: 95 },
  { name: "Hanna B.", points: 870, accuracy: 92 },
];
