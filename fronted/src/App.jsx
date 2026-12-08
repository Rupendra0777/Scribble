//rafce
import { Route, Routes } from "react-router";
import HomePage from "./pages/HomePage";
import CreatePage from "./pages/CreatePage";
import NoteDetailsPage from "./pages/NoteDetailsPage";
import AuthPage from "./pages/AuthPage";
import { AuthProvider } from "./lib/AuthContext";

const App = () => {
  return (
    <AuthProvider>
      <div data-theme="coffee">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/create" element={<CreatePage />} />
          <Route path="/note/:id" element={<NoteDetailsPage />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
        </Routes>
      </div>
    </AuthProvider>
  );
};

export default App;
