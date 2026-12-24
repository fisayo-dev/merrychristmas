import { Scene } from "@/components/scene";

export default function CardLayout({ children }: LayoutProps<"/">) {
  return <Scene>{children}</Scene>;
}
