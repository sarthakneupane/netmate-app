import { File } from 'expo-file-system';

/** The recording as an upload. The server works out the format from the file itself. */
export async function audioForm(uri: string): Promise<FormData> {
  const form = new FormData();
  form.append('audio', new File(uri) as unknown as Blob);
  return form;
}
