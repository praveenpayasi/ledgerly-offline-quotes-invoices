import { router } from 'expo-router';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Screen } from '../components/Screen';

export default function NotFoundRoute() {
  return (
    <Screen testID="screen-not-found">
      <EmptyState
        icon="compass"
        testID="not-found"
        title="That page does not exist"
        message="The link you followed does not match any screen in Ledgerly."
      />
      <Button label="Go to the overview" testID="not-found-home" onPress={() => router.replace('/')} />
    </Screen>
  );
}
