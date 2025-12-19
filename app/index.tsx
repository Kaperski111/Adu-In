import { Redirect } from "expo-router";

export default function Index() {
  return <Redirect href="/(auth)/(login)/page" />;
}

// export default function Index() {
//   return <Redirect href="/(main)/map/page" />;
// }