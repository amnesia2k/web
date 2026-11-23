import {CommentIcon} from '@sanity/icons/Comment'
import {HomeIcon} from '@sanity/icons/Home'
import {ProjectsIcon} from '@sanity/icons/Projects'
import {TagIcon} from '@sanity/icons/Tag'
import type {ComponentType} from 'react'
import type {StructureBuilder, StructureResolver} from 'sanity/structure'
import {SINGLETONS} from './schemaTypes/constants'

const singletonItem = (
  S: StructureBuilder,
  {id, type, title}: {id: string; type: string; title: string},
  icon: ComponentType,
) =>
  S.listItem()
    .title(title)
    .id(id)
    .icon(icon)
    .child(S.document().schemaType(type).documentId(id).title(title))

const orderedList = (S: StructureBuilder, type: string, title: string, icon: ComponentType) =>
  S.listItem()
    .title(title)
    .icon(icon)
    .child(
      S.documentTypeList(type)
        .title(title)
        .defaultOrdering([{field: 'order', direction: 'asc'}]),
    )

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      singletonItem(S, SINGLETONS.intro, HomeIcon),
      S.divider(),
      orderedList(S, 'project', 'Projects', ProjectsIcon),
      orderedList(S, 'domain', 'Work filters', TagIcon),
      S.divider(),
      orderedList(S, 'testimonial', 'Testimonials', CommentIcon),
    ])
