import { File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

/** Writes the file to the cache and opens the share sheet, from where it can be saved or sent. */
export async function saveCsv(name: string, text: string) {
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  file.write(text);
  await shareAsync(file.uri, { mimeType: 'text/csv', dialogTitle: name });
}
