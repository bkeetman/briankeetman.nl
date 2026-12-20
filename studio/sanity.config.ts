import { codeInput } from '@sanity/code-input';
import { visionTool } from '@sanity/vision';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';

import { BrandLayout, BrandLogo, BrandNavbar, BrandToolMenu } from './branding';
import { dataset, projectId } from './sanity.env';
import templateDefinitions from './schemaTypes/documents/template-fields.json';
import { schemaTypes } from './schemaTypes';

const title = 'briankeetman.nl';

export default defineConfig({
  name: 'default',
  title,
  basePath: '/',
  projectId,
  dataset,
  studio: {
    components: {
      logo: BrandLogo,
      navbar: BrandNavbar,
      layout: BrandLayout,
      toolMenu: BrandToolMenu,
    },
  },
  plugins: [
    codeInput(),
    structureTool({structure: (S) => S.list().title('Content').items([
      ...['homePage', 'siteSettings', 'servicesPage'].map((id) => S.listItem().id(id).title(templateDefinitions[id as keyof typeof templateDefinitions].title).child(S.document().schemaType(id).documentId(id))),
      ...S.documentTypeListItems().filter((item) => !['homePage', 'siteSettings', 'servicesPage'].includes(item.getId() ?? '')),
    ])}),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter((template) => !['homePage', 'siteSettings', 'servicesPage'].includes(template.schemaType)),
  },
});
