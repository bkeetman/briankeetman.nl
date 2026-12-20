import { cache } from 'react';
import defaults from '../template-defaults.json';
import { sanityFetch } from './live';

export type TemplateId = keyof typeof defaults;
export type TemplateDocument = { copy?: Record<string, string | null> };

/** Only missing values fall back. Empty strings are an intentional editor value. */
export function mapTemplateCopy<T extends Record<string, string>>(fallback: T, document?: TemplateDocument | null): T {
  return Object.fromEntries(Object.entries(fallback).map(([key, value]) => [key, document?.copy?.[key] ?? value])) as T;
}

export const getTemplateCopy = cache(async <T extends TemplateId>(id: T): Promise<(typeof defaults)[T]['copy']> => {
  const document = await sanityFetch<TemplateDocument | null>({
    query: '*[_id == $id && _type == $id][0]{copy}',
    params: { id },
    stega: false,
    tags: [id],
  });
  return mapTemplateCopy(defaults[id].copy, document) as (typeof defaults)[T]['copy'];
});

export type TemplateImage = { src: string; width: number; height: number };
export const getTemplateImages = cache(async (id: TemplateId): Promise<Record<string, TemplateImage>> => {
  const data = await sanityFetch<Record<string, {asset?: {url?: string; metadata?: {dimensions?: {width: number; height: number}}}}> | null>({
    query: '*[_id == $id && _type == $id][0].images{...}', params: {id}, stega: false, tags: [id],
  });
  // Assets are resolved separately because image slots are fixed, named object fields.
  const refs = Object.values(data ?? {}).flatMap((image) => {
    const ref = (image.asset as { _ref?: string } | undefined)?._ref;
    return ref ? [ref] : [];
  });
  if (!refs.length) return {};
  const assets = await sanityFetch<Array<{_id: string; url: string; metadata?: {dimensions?: {width: number; height: number}}}>>({
    query: '*[_type == "sanity.imageAsset" && _id in $refs]{_id,url,metadata{dimensions}}', params: {refs}, stega: false, tags: [id],
  });
  return Object.fromEntries(Object.entries(data ?? {}).flatMap(([key,image]) => {
    const asset = assets.find((asset) => asset._id === (image.asset as {_ref?: string})?._ref);
    const dimensions = asset?.metadata?.dimensions;
    return asset?.url && dimensions ? [[key, {src: asset.url, ...dimensions}]] : [];
  }));
});
