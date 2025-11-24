import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { supabase } from '../../lib/supabase';

type User = {
  id: string;
  username: string;
  password: string;
  email: string;
  access_rank: number;
  picture: string | null;
};

export default function App() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    const { data, error } = await supabase
      .from('user')
      .select('*');

    if (error) {
    console.error("❌ Error fetching users:", error);
  } else {
    console.log("✅ Successfully fetched users:", data);
    setUsers(data);
  }
  }

  return (
    <View style={{ padding: 20 }}>
      {users.map((u) => (
        <Text key={u.id}>{u.username}</Text>
      ))}
    </View>
  );
}
