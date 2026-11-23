import {domain} from './documents/domain'
import {intro} from './documents/intro'
import {project} from './documents/project'
import {testimonial} from './documents/testimonial'
import {cardColor} from './objects/card-color'
import {contentImage} from './objects/content-image'
import {projectLink} from './objects/project-link'

const documents = [intro, project, domain, testimonial]
const objects = [cardColor, contentImage, projectLink]

export const schemaTypes = [...documents, ...objects]
