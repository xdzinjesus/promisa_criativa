import * as blob from '@vercel/blob';
import { isBlobError } from './blob-utils.js';
import { homepageFields } from './homepage-fields.js';

const homepageKey = section => 'promisa/v1/homepage-' + section + '.json';

export function cleanHomepage(section, values) {
  if (!Object.hasOwn(homepageFields, section) || !values || typeof values !== 'object') {
    throw Object.assign(new Error('Seção inválida.'), { status: 400 });
  }
  return Object.fromEntries(Object.entries(homepageFields[section]).map(([name, [label, , limit, kind]]) => {
    const value = typeof values[name] === 'string' ? values[name].trim() : '';
    const validLink = kind !== 'link' || /^(?:#[\w-]+|\/(?![\/\\])[^\\\s]*|https?:\/\/[^\/\\\s]+[^\\\s]*)$/i.test(value);
    if ((!value && name !== 'titleEnd') || value.length > limit || !validLink) {
      throw Object.assign(new Error('Revise o campo “' + label + '”.'), { status: 400 });
    }
    return [name, value];
  }));
}

export async function readHomepage(section) {
  let item;
  try {
    item = await blob.get(homepageKey(section), { access: 'private', useCache: false });
  } catch (error) {
    if (isBlobError(error, 'BlobNotFoundError')) return null;
    throw error;
  }
  return item?.stream ? new Response(item.stream).json() : null;
}

export async function saveHomepage(section, values) {
  const content = cleanHomepage(section, values);
  await blob.put(homepageKey(section), JSON.stringify(content), {
    access: 'private', addRandomSuffix: false, allowOverwrite: true,
    contentType: 'application/json', cacheControlMaxAge: 60
  });
  return content;
}
