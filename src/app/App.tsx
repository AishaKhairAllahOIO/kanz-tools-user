import { AppProviders } from "./providers/AppProviders";
import { RouterProvider } from "react-router";
import { appRouter } from "./router";

function App() {
  return (
    <AppProviders>
      <RouterProvider router={appRouter} />
    </AppProviders>
  );
}

export default App;