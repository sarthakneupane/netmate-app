/** In a browser the recorder gives a blob: address. */
export async function audioForm(uri: string): Promise<FormData> {
  const form = new FormData();
  form.append('audio', await (await fetch(uri)).blob(), 'speech.webm');
  return form;
}
