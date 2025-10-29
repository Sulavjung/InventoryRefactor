import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { sidebarConfig } from "@/config/sidebar";
import CreateListModal from "./create-list";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { FileText } from "lucide-react";

export function AppSidebar() {
  const { lists } = useSelector((state: RootState) => state.lists);
  const isActive = (url: string) => {
    return encodeURI(url) === window.location.pathname;
  };

  return (
    <Sidebar className="mt-12">
      <SidebarContent>
        {sidebarConfig.length > 0 &&
          sidebarConfig.map((group) => (
            <SidebarGroup key={group.name}>
              <SidebarGroupLabel>{group.name}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild isActive={isActive(item.url)}>
                        <a href={item.url}>
                          <item.icon
                            color={isActive(item.url) ? "orange" : "red"}
                            className="mr-2 h-5 w-5"
                          />
                          <span>{item.title}</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        {lists.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Lists</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {lists.map((list) => (
                  <SidebarMenuItem key={list.name}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive(`/lists/${list.name}`)}
                    >
                      <a href={`/lists/${list.name}`}>
                        <div className="flex items-center w-full">
                          <>
                            <FileText
                              color={
                                isActive(`/lists/${list.name}`)
                                  ? "orange"
                                  : "red"
                              }
                              className="mr-2 h-5 w-5"
                            />
                            <span>{list.name}</span>
                          </>
                          <span className="ml-auto bg-gray-200 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                            {list.items.length}
                          </span>
                        </div>
                        {/* <FileText
                          color={
                            isActive(`/lists/${list.name}`) ? "orange" : "red"
                          }
                          className="mr-2 h-5 w-5"
                        />
                        <span>{list.name}</span>
                        <span>{list.items.length}</span> */}
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        <SidebarGroup>
          <SidebarMenuItem>
            <CreateListModal />
          </SidebarMenuItem>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
