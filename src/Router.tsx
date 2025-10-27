import { createBrowserRouter } from "react-router-dom";
import { Applayout } from "./components/layouts/AppLayout";
import NoMatch from "./pages/NoMatch";
import Empty from "./pages/Empty";
import ProductSearch from "./pages/newInventory";
import ApplicationSidebarLayout from "./components/layouts/ApplicationSidebarLayout";
import LoginPage from "./pages/LoginPage";
import SettingsPage from "./pages/setting";
import ListPage from "./pages/ListPage";

// Main router configuration
export const router = createBrowserRouter([
  {
    path: "/",
    element: <Applayout />,
    children: [
      {
        path: "",
        element: <ApplicationSidebarLayout />,
        children: [
          {
            path: "",
            element: <ProductSearch />,
          },
          {
            path: "settings",
            element: <SettingsPage />,
          },
          {
            path: "lists/:listName",
            element: <ListPage />,
          },
        ],
      },
      /*{
        path: ":listName",
        element: <CategoryListView />,
      }, */
      {
        path: "product",
        element: <ProductSearch />,
      },
      {
        path: "login",
        element: <LoginPage />,
      },
      {
        path: "empty",
        element: <Empty />,
      },
    ],
  },
  {
    path: "*",
    element: <NoMatch />,
  },
]);
