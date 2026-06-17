import { Outlet } from "react-router-dom";
import MobileNav from "./MobileNav.jsx";
import TopNav from "./TopNav.jsx";
import AccessibilityButton from "../shared/AccessibilityButton.jsx";

export default function AppLayout() {
  return (
    <div className="min-h-screen pb-20 lg:pb-0">
      <TopNav />
      <Outlet />
      <MobileNav />
      <AccessibilityButton />
    </div>
  );
}
