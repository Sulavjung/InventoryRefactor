import {
  FileText,
  Upload,
  Search,
  Tag,
  AlertCircle,
  Barcode,
  Settings,
} from "lucide-react";

interface SidebarItem {
  title: string;
  url: string;
  icon: React.ElementType;
}

interface SidebarGroup {
  name: string;
  items: SidebarItem[];
}

export const sidebarConfig: SidebarGroup[] = [
  {
    name: "Configuration",
    items: [
      {
        title: "Settings",
        url: "/settings",
        icon: Settings,
      },
    ],
  },
];
