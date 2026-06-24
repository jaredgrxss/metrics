export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Dasboard Navigation
    <section>{children}</section>
  );
}
