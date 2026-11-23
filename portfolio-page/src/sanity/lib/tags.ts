/**
 * Cache tag for every fetch that reads a document type. The revalidate
 * webhook expires these by `_type`; <SanityLive /> uses its own
 * per-document tags.
 */
export const typeTag = (type: string) => `sanity:type:${type}`;
