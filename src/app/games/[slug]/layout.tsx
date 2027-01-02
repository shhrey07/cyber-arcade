import { ArcadeNav } from "@/components/arcade/nav";
import "./missions.css";

export default function Layout({children}:{children:React.ReactNode}) {
  return <div className="ca missions"><ArcadeNav/>{children}</div>;
}
