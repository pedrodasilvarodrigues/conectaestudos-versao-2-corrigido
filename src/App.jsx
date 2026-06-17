import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout.jsx";
import ProtectedRoute from "./components/layout/ProtectedRoute.jsx";
import Communities from "./pages/Communities.jsx";
import CommunityDetail from "./pages/CommunityDetail.jsx";
import Explore from "./pages/Explore.jsx";
import Flashcards from "./pages/Flashcards.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import Home from "./pages/Home.jsx";
import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import MaterialDetail from "./pages/MaterialDetail.jsx";
import Materials from "./pages/Materials.jsx";
import Messages from "./pages/Messages.jsx";
import NotFound from "./pages/NotFound.jsx";
import Notifications from "./pages/Notifications.jsx";
import Planner from "./pages/Planner.jsx";
import Profile from "./pages/Profile.jsx";
import Ranking from "./pages/Ranking.jsx";
import Register from "./pages/Register.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import Settings from "./pages/Settings.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Register />} />
      <Route path="/esqueci-minha-senha" element={<ForgotPassword />} />
      <Route path="/redefinir-senha" element={<ResetPassword />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/perfil/:id" element={<Profile />} />
          <Route path="/explorar" element={<Explore />} />
          <Route path="/materiais" element={<Materials />} />
          <Route path="/material/:id" element={<MaterialDetail />} />
          <Route path="/comunidades" element={<Communities />} />
          <Route path="/comunidade/:id" element={<CommunityDetail />} />
          <Route path="/planner" element={<Planner />} />
          <Route path="/flashcards" element={<Flashcards />} />
          <Route path="/ranking" element={<Ranking />} />
          <Route path="/configuracoes" element={<Settings />} />
          <Route path="/mensagens" element={<Messages />} />
          <Route path="/notificacoes" element={<Notifications />} />
        </Route>
      </Route>

      <Route path="/inicio" element={<Navigate to="/home" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
