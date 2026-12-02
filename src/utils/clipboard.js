import { Share } from 'react-native';

// "Copy Link" needs expo-clipboard, which is NOT installed yet. Until it is,
// this opens the system share sheet (which also has a "Copy" action).
// To switch: `npx expo install expo-clipboard`, then replace the body with
//   import * as Clipboard from 'expo-clipboard';  await Clipboard.setStringAsync(text);
// No screen has to change.
export async function copyText(text) {
  try {
    await Share.share({ message: text });
  } catch (e) {
    // user dismissed the sheet - nothing to do
  }
}
