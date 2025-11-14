/**
 * Public Routes Layout
 * Routes in this group are accessible to everyone (unauthenticated users)
 * Includes: Home, Restaurants, Authentication
 */
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

