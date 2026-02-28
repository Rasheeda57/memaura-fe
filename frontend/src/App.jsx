import { useState } from "react";
import MemAuraApp from "./pages/MemAuraApp";

// TEMPORARY: bypass backend auth for UI testing
function App() {
  const [user, setUser] = useState({ email: "demo@memaura.app" });

  return <MemAuraApp user={user} onUserChange={setUser} />;
}

export default App;

