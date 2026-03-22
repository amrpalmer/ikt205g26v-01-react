import { useAuth } from '@/context/AuthContext';
import { Redirect } from 'expo-router';

export default function Index() {
  const { session, loading } = useAuth();

  if (loading) return null;

  return session ? <Redirect href="/(tabs)" /> : <Redirect href="/login" />;
}